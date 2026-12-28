/**
 * [ARK ADAPTER: research-dashboard/lib/firestoreAdapter.ts]
 * Zero-dependency multi-project Firestore reader supporting BOTH:
 *   - Topology 1 (`direct`): Reads directly from each project's own Firestore DB
 *     (`ark_meta/sync_state`, `ark_meta/skills_manifest`, `ark_runs/{runId}`).
 *   - Topology 3 (`hub`):    Reads from a central Hub Firestore DB under
 *     `projects/{projectTag}/ark_meta/*` and `projects/{projectTag}/ark_runs/*`.
 *
 * Uses Firestore REST API v1 by default (zero `firebase` SDK dependency so
 * `/research-dashboard` remains 100% drag-and-drop), with an optional
 * `registerFirestoreAuthProvider()` / `registerFirestoreDriver()` hook when
 * switching Topology 3 to private Google-Auth-protected reads.
 *
 * Spark Plan Quota Defense:
 * - Zero `onSnapshot` listeners and zero background polling.
 * - One-shot Refresh executes `1` metadata read per project (`ark_meta/sync_state`),
 *   skipping `ark_runs` completely when the local delta cursor is up to date.
 * - Bounded `:runQuery` pages (`limit: 250`) ordered by `updated_at ASC`.
 */

import { coerceRoutingRunRecord, type RoutingRunRecord, type SkillsManifest } from './schema';

export type FirestoreTopology = 'direct' | 'hub';

export interface FirestoreProjectProfile {
  /** Stable unique ID for caching and React keys */
  id: string;
  /** Friendly display name shown in UI badges and filter chips */
  displayName: string;
  /** Project tag stamped onto traces and used as doc ID under `projects/{projectTag}` in hub mode */
  projectTag: string;
  /** `direct` (Topology 1: own DB) or `hub` (Topology 3: central Hub DB) */
  topology: FirestoreTopology;
  /** Firebase Project ID (for `direct`, this project's ID; for `hub`, optional override of default hub) */
  projectId: string;
  /** Optional named Firestore Database ID (defaults to `(default)`) */
  databaseId?: string;
  /** Public Firebase Web API Key (optional when rules permit unauthenticated read) */
  apiKey?: string;
  /** Whether this project participates when Refresh is clicked */
  enabled: boolean;
}

export interface FirestoreHubDefaults {
  projectId: string;
  databaseId?: string;
  apiKey?: string;
}

export type ProjectSyncState =
  | 'idle'
  | 'syncing'
  | 'up_to_date'
  | 'synced'
  | 'rules_blocked'
  | 'quota_exceeded'
  | 'error'
  | 'disabled';

export interface ProjectSyncStatus {
  profileId: string;
  projectTag: string;
  displayName: string;
  topology: FirestoreTopology;
  state: ProjectSyncState;
  runCount: number;
  deltaCount: number;
  readsUsed: number;
  lastSyncedAt: string | null;
  message: string;
}

export interface FirestoreSyncResult {
  runs: RoutingRunRecord[];
  manifestsByProject: Record<string, SkillsManifest>;
  statuses: ProjectSyncStatus[];
  totalReadsUsed: number;
}

export enum FirestoreOperationType {
  GET = 'get',
  LIST = 'list',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: FirestoreOperationType;
  path: string;
  projectId: string;
  databaseId: string;
  topology: FirestoreTopology;
}

export interface FirestoreDriver {
  fetchDoc: (params: {
    projectId: string;
    databaseId: string;
    apiKey?: string;
    docPath: string;
  }) => Promise<Record<string, unknown> | null>;
  queryDeltaRuns: (params: {
    projectId: string;
    databaseId: string;
    apiKey?: string;
    parentPath: string;
    cursorIso: string | null;
    limitCount: number;
  }) => Promise<Array<Record<string, unknown>>>;
}

interface CachedProjectPayload {
  cursorIso: string | null;
  knownRunCount: number;
  latestRunTimestamp: string | null;
  runsSha256: string | null;
  runs: RoutingRunRecord[];
  manifest: SkillsManifest | null;
  lastSyncedAt: string;
}

interface SyncStateDoc {
  schema_version?: string;
  project_tag?: string;
  run_count?: number;
  latest_run_timestamp?: string;
  updated_at?: string;
  runs_sha256?: string;
}

type FirestoreRawValue =
  | { stringValue: string }
  | { integerValue: string }
  | { doubleValue: number }
  | { booleanValue: boolean }
  | { nullValue: null }
  | { timestampValue: string }
  | { mapValue: { fields?: Record<string, FirestoreRawValue> } }
  | { arrayValue: { values?: FirestoreRawValue[] } };

const CACHE_PREFIX = 'ark_fs_cache_v1::';
const PROFILES_STORAGE_KEY = 'ark_fs_projects_v1';
const QUERY_PAGE_LIMIT = 250;
const MAX_PAGES_PER_REFRESH = 10;

let authTokenProvider: ((profile: FirestoreProjectProfile) => Promise<string | null>) | null = null;
let customDriver: FirestoreDriver | null = null;

/**
 * Optional hook for host apps switching to private Topology 3 (Google Auth).
 * Return a Firebase ID token string so REST requests include `Authorization: Bearer <token>`.
 */
export function registerFirestoreAuthProvider(
  provider: ((profile: FirestoreProjectProfile) => Promise<string | null>) | null,
): void {
  authTokenProvider = provider;
}

/**
 * Optional hook allowing a host app to supply a modular `firebase/firestore` SDK driver
 * instead of the built-in zero-dependency REST v1 reader.
 */
export function registerFirestoreDriver(driver: FirestoreDriver | null): void {
  customDriver = driver;
}

function decodeValue(val: FirestoreRawValue | undefined): unknown {
  if (!val) return null;
  if ('stringValue' in val) return val.stringValue;
  if ('timestampValue' in val) return val.timestampValue;
  if ('integerValue' in val) {
    const n = Number(val.integerValue);
    return Number.isFinite(n) ? n : 0;
  }
  if ('doubleValue' in val) return val.doubleValue;
  if ('booleanValue' in val) return val.booleanValue;
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) {
    return (val.arrayValue.values ?? []).map(decodeValue);
  }
  if ('mapValue' in val) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val.mapValue.fields ?? {})) {
      out[k] = decodeValue(v);
    }
    return out;
  }
  return null;
}

function decodeDocumentFields(
  fields: Record<string, FirestoreRawValue> | undefined,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!fields) return out;
  for (const [k, v] of Object.entries(fields)) {
    out[k] = decodeValue(v);
  }
  return out;
}

function encodeDocPath(docPath: string): string {
  return docPath
    .split('/')
    .filter(Boolean)
    .map(encodeURIComponent)
    .join('/');
}

function buildErrorInfo(params: {
  error: unknown;
  operationType: FirestoreOperationType;
  path: string;
  projectId: string;
  databaseId: string;
  topology: FirestoreTopology;
}): FirestoreErrorInfo {
  const message = params.error instanceof Error ? params.error.message : String(params.error);
  return {
    error: message,
    operationType: params.operationType,
    path: params.path,
    projectId: params.projectId,
    databaseId: params.databaseId,
    topology: params.topology,
  };
}

function classifyErrorState(message: string): { state: ProjectSyncState; friendly: string } {
  const lower = message.toLowerCase();
  if (lower.includes('quota') || lower.includes('resource_exhausted') || lower.includes('429')) {
    return {
      state: 'quota_exceeded',
      friendly: 'Daily free-tier quota exceeded (resets midnight Pacific).',
    };
  }
  if (
    lower.includes('permission_denied') ||
    lower.includes('missing or insufficient permissions') ||
    lower.includes('403') ||
    lower.includes('unauthenticated') ||
    lower.includes('401')
  ) {
    return {
      state: 'rules_blocked',
      friendly: 'Blocked by Firestore rules (check read-only policy or sign in for Hub mode).',
    };
  }
  return {
    state: 'error',
    friendly: message.slice(0, 140),
  };
}

function readCache(profileId: string): CachedProjectPayload | null {
  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${profileId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedProjectPayload;
    if (!Array.isArray(parsed.runs)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(profileId: string, payload: CachedProjectPayload): void {
  try {
    window.localStorage.setItem(`${CACHE_PREFIX}${profileId}`, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearFirestoreProjectCache(profileId?: string): void {
  try {
    if (profileId) {
      window.localStorage.removeItem(`${CACHE_PREFIX}${profileId}`);
      return;
    }
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(CACHE_PREFIX)) keys.push(k);
    }
    keys.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore storage unavailability
  }
}

export function loadSavedFirestoreProjects(
  configDefaults: FirestoreProjectProfile[] = [],
): FirestoreProjectProfile[] {
  let saved: FirestoreProjectProfile[] = [];
  try {
    const raw = window.localStorage.getItem(PROFILES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        saved = parsed.filter(
          (item): item is FirestoreProjectProfile =>
            Boolean(item) &&
            typeof item.id === 'string' &&
            typeof item.projectId === 'string' &&
            typeof item.projectTag === 'string' &&
            (item.topology === 'direct' || item.topology === 'hub'),
        );
      }
    }
  } catch {
    saved = [];
  }

  // Saved profiles override matching config defaults by `id`, preserving user toggles
  const byId = new Map<string, FirestoreProjectProfile>();
  for (const def of configDefaults) byId.set(def.id, def);
  for (const item of saved) byId.set(item.id, item);
  return Array.from(byId.values());
}

export function saveFirestoreProjects(profiles: FirestoreProjectProfile[]): void {
  try {
    window.localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage errors
  }
}

function resolveTarget(
  profile: FirestoreProjectProfile,
  hubDefaults?: FirestoreHubDefaults,
): { projectId: string; databaseId: string; apiKey?: string; basePrefix: string } {
  if (profile.topology === 'hub') {
    const projectId = profile.projectId || hubDefaults?.projectId || '';
    const databaseId = profile.databaseId?.trim() || hubDefaults?.databaseId?.trim() || '(default)';
    const apiKey = profile.apiKey?.trim() || hubDefaults?.apiKey?.trim() || undefined;
    return {
      projectId,
      databaseId,
      apiKey,
      basePrefix: `projects/${profile.projectTag}/`,
    };
  }
  return {
    projectId: profile.projectId.trim(),
    databaseId: profile.databaseId?.trim() || '(default)',
    apiKey: profile.apiKey?.trim() || undefined,
    basePrefix: '',
  };
}

async function restGetDoc(params: {
  projectId: string;
  databaseId: string;
  apiKey?: string;
  docPath: string;
  bearerToken?: string | null;
}): Promise<Record<string, unknown> | null> {
  const qs = params.apiKey ? `?key=${encodeURIComponent(params.apiKey)}` : '';
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(params.projectId)}/databases/${encodeURIComponent(params.databaseId)}/documents/${encodeDocPath(params.docPath)}${qs}`;
  const headers: Record<string, string> = {};
  if (params.bearerToken) headers.Authorization = `Bearer ${params.bearerToken}`;

  const res = await fetch(url, { method: 'GET', headers, cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`HTTP ${res.status}: ${body.slice(0, 220)}`);
  }
  const json = (await res.json()) as { fields?: Record<string, FirestoreRawValue> };
  return decodeDocumentFields(json.fields);
}

async function restRunDeltaQuery(params: {
  projectId: string;
  databaseId: string;
  apiKey?: string;
  parentPath: string;
  cursorIso: string | null;
  limitCount: number;
  bearerToken?: string | null;
}): Promise<Array<Record<string, unknown>>> {
  const qs = params.apiKey ? `?key=${encodeURIComponent(params.apiKey)}` : '';
  const parentSuffix = params.parentPath ? `/${encodeDocPath(params.parentPath)}` : '';
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(params.projectId)}/databases/${encodeURIComponent(params.databaseId)}/documents${parentSuffix}:runQuery${qs}`;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (params.bearerToken) headers.Authorization = `Bearer ${params.bearerToken}`;

  const structuredQuery: Record<string, unknown> = {
    from: [{ collectionId: 'ark_runs' }],
    orderBy: [{ field: { fieldPath: 'updated_at' }, direction: 'ASCENDING' }],
    limit: params.limitCount,
  };
  if (params.cursorIso) {
    structuredQuery.where = {
      fieldFilter: {
        field: { fieldPath: 'updated_at' },
        op: 'GREATER_THAN',
        value: { timestampValue: params.cursorIso },
      },
    };
  }

  const res = await fetch(url, {
    method: 'POST',
    headers,
    cache: 'no-store',
    body: JSON.stringify({ structuredQuery }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`HTTP ${res.status}: ${body.slice(0, 220)}`);
  }

  const rows = (await res.json()) as Array<{
    document?: { fields?: Record<string, FirestoreRawValue> };
  }>;
  const docs: Array<Record<string, unknown>> = [];
  for (const row of rows) {
    if (row.document?.fields) {
      docs.push(decodeDocumentFields(row.document.fields));
    }
  }
  return docs;
}

function getRecordTimestampIso(raw: Record<string, unknown>): string | null {
  const u = raw.updated_at;
  if (typeof u === 'string' && u.length > 0) return u;
  const t = raw.timestamp;
  if (typeof t === 'string' && t.length > 0) return t;
  return null;
}

/**
 * Syncs all enabled Firestore project profiles in parallel with isolated error handling.
 * Issues 1 metadata read per unchanged project; fetches delta pages only when newer runs exist.
 */
export async function syncFirestoreProjects(params: {
  profiles: FirestoreProjectProfile[];
  hubDefaults?: FirestoreHubDefaults;
  aliases?: Record<string, string>;
  forceFull?: boolean;
}): Promise<FirestoreSyncResult> {
  const { profiles, hubDefaults, aliases = {}, forceFull = false } = params;
  const nowIso = new Date().toISOString();

  const perProjectResults = await Promise.all(
    profiles.map(async (profile) => {
      if (!profile.enabled) {
        const cached = readCache(profile.id);
        return {
          runs: [] as RoutingRunRecord[],
          manifest: cached?.manifest ?? null,
          status: {
            profileId: profile.id,
            projectTag: profile.projectTag,
            displayName: profile.displayName,
            topology: profile.topology,
            state: 'disabled' as ProjectSyncState,
            runCount: cached?.runs.length ?? 0,
            deltaCount: 0,
            readsUsed: 0,
            lastSyncedAt: cached?.lastSyncedAt ?? null,
            message: 'Paused',
          },
        };
      }

      const target = resolveTarget(profile, hubDefaults);
      if (!target.projectId) {
        return {
          runs: [] as RoutingRunRecord[],
          manifest: null,
          status: {
            profileId: profile.id,
            projectTag: profile.projectTag,
            displayName: profile.displayName,
            topology: profile.topology,
            state: 'error' as ProjectSyncState,
            runCount: 0,
            deltaCount: 0,
            readsUsed: 0,
            lastSyncedAt: null,
            message: 'Missing Firebase projectId',
          },
        };
      }

      const cached = forceFull ? null : readCache(profile.id);
      const syncStatePath = `${target.basePrefix}ark_meta/sync_state`;
      const manifestPath = `${target.basePrefix}ark_meta/skills_manifest`;
      const parentPath = target.basePrefix.replace(/\/+$/, '');
      let readsUsed = 0;

      try {
        const bearerToken = authTokenProvider ? await authTokenProvider(profile) : null;

        // 1. Fast-path single metadata read (1 read)
        const syncDocRaw = customDriver
          ? await customDriver.fetchDoc({
              projectId: target.projectId,
              databaseId: target.databaseId,
              apiKey: target.apiKey,
              docPath: syncStatePath,
            })
          : await restGetDoc({
              projectId: target.projectId,
              databaseId: target.databaseId,
              apiKey: target.apiKey,
              docPath: syncStatePath,
              bearerToken,
            });
        readsUsed += 1;

        const syncDoc = (syncDocRaw ?? null) as SyncStateDoc | null;
        const remoteLatest = syncDoc?.latest_run_timestamp ?? syncDoc?.updated_at ?? null;
        const remoteCount = typeof syncDoc?.run_count === 'number' ? syncDoc.run_count : null;
        const remoteSha = typeof syncDoc?.runs_sha256 === 'string' ? syncDoc.runs_sha256 : null;

        // 2. Skip collection query completely if cursor matches remote sync_state
        if (
          cached &&
          syncDoc &&
          remoteLatest &&
          cached.latestRunTimestamp === remoteLatest &&
          (remoteCount === null || cached.knownRunCount === remoteCount) &&
          (!remoteSha || !cached.runsSha256 || cached.runsSha256 === remoteSha)
        ) {
          return {
            runs: cached.runs,
            manifest: cached.manifest,
            status: {
              profileId: profile.id,
              projectTag: profile.projectTag,
              displayName: profile.displayName,
              topology: profile.topology,
              state: 'up_to_date' as ProjectSyncState,
              runCount: cached.runs.length,
              deltaCount: 0,
              readsUsed,
              lastSyncedAt: nowIso,
              message: `Up to date (${readsUsed} read)`,
            },
          };
        }

        // 3. Bounded delta query loop ordered by updated_at ASC
        let cursorIso: string | null = cached?.cursorIso ?? null;
        const mergedMap = new Map<string, RoutingRunRecord>();
        if (cached) {
          for (const r of cached.runs) mergedMap.set(r.run_id, r);
        }

        let deltaCount = 0;
        for (let page = 0; page < MAX_PAGES_PER_REFRESH; page++) {
          const docs = customDriver
            ? await customDriver.queryDeltaRuns({
                projectId: target.projectId,
                databaseId: target.databaseId,
                apiKey: target.apiKey,
                parentPath,
                cursorIso,
                limitCount: QUERY_PAGE_LIMIT,
              })
            : await restRunDeltaQuery({
                projectId: target.projectId,
                databaseId: target.databaseId,
                apiKey: target.apiKey,
                parentPath,
                cursorIso,
                limitCount: QUERY_PAGE_LIMIT,
                bearerToken,
              });
          readsUsed += Math.max(1, docs.length);

          if (docs.length === 0) break;

          let lastTs: string | null = cursorIso;
          for (const raw of docs) {
            try {
              const coerced = coerceRoutingRunRecord(
                { ...raw, project_tag: raw.project_tag ?? profile.projectTag },
                aliases,
              );
              mergedMap.set(coerced.run_id, coerced);
              deltaCount += 1;
              const ts = getRecordTimestampIso(raw);
              if (ts && (!lastTs || ts > lastTs)) lastTs = ts;
            } catch {
              // Skip invalid individual records without breaking the batch
            }
          }

          cursorIso = lastTs;
          if (docs.length < QUERY_PAGE_LIMIT) break;
        }

        // 4. Refresh manifest only when changed or absent from cache
        let manifest = cached?.manifest ?? null;
        if (!manifest || deltaCount > 0 || !cached) {
          const manifestRaw = customDriver
            ? await customDriver.fetchDoc({
                projectId: target.projectId,
                databaseId: target.databaseId,
                apiKey: target.apiKey,
                docPath: manifestPath,
              })
            : await restGetDoc({
                projectId: target.projectId,
                databaseId: target.databaseId,
                apiKey: target.apiKey,
                docPath: manifestPath,
                bearerToken,
              });
          readsUsed += 1;
          if (manifestRaw && Array.isArray(manifestRaw.skills)) {
            manifest = manifestRaw as unknown as SkillsManifest;
          }
        }

        const mergedRuns = Array.from(mergedMap.values()).sort((a, b) =>
          a.timestamp.localeCompare(b.timestamp),
        );

        writeCache(profile.id, {
          cursorIso,
          knownRunCount: remoteCount ?? mergedRuns.length,
          latestRunTimestamp: remoteLatest ?? cursorIso,
          runsSha256: remoteSha,
          runs: mergedRuns,
          manifest,
          lastSyncedAt: nowIso,
        });

        return {
          runs: mergedRuns,
          manifest,
          status: {
            profileId: profile.id,
            projectTag: profile.projectTag,
            displayName: profile.displayName,
            topology: profile.topology,
            state: 'synced' as ProjectSyncState,
            runCount: mergedRuns.length,
            deltaCount,
            readsUsed,
            lastSyncedAt: nowIso,
            message:
              deltaCount > 0
                ? `Synced +${deltaCount} new (${readsUsed} reads)`
                : `Checked (${readsUsed} reads)`,
          },
        };
      } catch (err) {
        const info = buildErrorInfo({
          error: err,
          operationType: readsUsed === 0 ? FirestoreOperationType.GET : FirestoreOperationType.LIST,
          path: readsUsed === 0 ? syncStatePath : `${target.basePrefix}ark_runs`,
          projectId: target.projectId,
          databaseId: target.databaseId,
          topology: profile.topology,
        });
        console.error('Firestore Error:', JSON.stringify(info));
        const classified = classifyErrorState(info.error);

        return {
          runs: cached?.runs ?? [],
          manifest: cached?.manifest ?? null,
          status: {
            profileId: profile.id,
            projectTag: profile.projectTag,
            displayName: profile.displayName,
            topology: profile.topology,
            state: classified.state,
            runCount: cached?.runs.length ?? 0,
            deltaCount: 0,
            readsUsed,
            lastSyncedAt: cached?.lastSyncedAt ?? null,
            message: classified.friendly,
          },
        };
      }
    }),
  );

  // Merge all project runs deterministically by `project_tag::run_id`
  const merged = new Map<string, RoutingRunRecord>();
  const manifestsByProject: Record<string, SkillsManifest> = {};
  const statuses: ProjectSyncStatus[] = [];
  let totalReadsUsed = 0;

  for (const res of perProjectResults) {
    statuses.push(res.status);
    totalReadsUsed += res.status.readsUsed;
    if (res.manifest) manifestsByProject[res.status.projectTag] = res.manifest;
    for (const run of res.runs) {
      merged.set(`${run.project_tag ?? res.status.projectTag}::${run.run_id}`, run);
    }
  }

  return {
    runs: Array.from(merged.values()).sort((a, b) => a.timestamp.localeCompare(b.timestamp)),
    manifestsByProject,
    statuses,
    totalReadsUsed,
  };
}
