/**
 * [ARK APP: research-dashboard/src/App.tsx]
 * Top-level decoupled Agentic Research Kit (`ARK`) telemetry workbench.
 *
 * Data sources supported:
 * - `Live runs.jsonl` (relative `./data/runs.jsonl` & `./data/skills-manifest.json`)
 * - `Firestore Projects` (Topology 1 direct read-only + Topology 3 central hub delta sync on Refresh)
 * - `Showcase Fixtures` (clearly labeled synthetic fallback)
 * - `Local Upload` (client-side `.jsonl`/`.json` inspection)
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DASHBOARD_CONFIG } from '../config/dashboard.config';
import { SHOWCASE_FIXTURE_RUNS } from '../data/fixtures';
import {
  SYNCED_RUNS_JSONL,
  SYNCED_RUNS_SHA256,
  SYNCED_SKILLS_MANIFEST,
} from '../data/syncedSnapshot';
import {
  clearFirestoreProjectCache,
  loadSavedFirestoreProjects,
  saveFirestoreProjects,
  syncFirestoreProjects,
  type FirestoreProjectProfile,
  type ProjectSyncStatus,
} from '../lib/firestoreAdapter';
import {
  aggregateRuns,
  computeSkillCoverage,
  enrichRunsWithManifest,
  parseRunsJsonl,
  type ParseLineError,
} from '../lib/parser';
import type { RoutingRunRecord, SkillsManifest } from '../lib/schema';
import { KpiStrip } from '../components/KpiStrip';
import { TierArchChart } from '../components/TierArchChart';
import { CandidateMatrix } from '../components/CandidateMatrix';
import { RunInspector, type RunInspectorFilters } from '../components/RunInspector';
import { OptionEstimatorPanel } from '../components/OptionEstimatorPanel';
import { FirestoreSourcesPanel } from '../components/FirestoreSourcesPanel';

type DataSourceKind = 'live' | 'firestore' | 'fixtures' | 'local';

function uniqueUrls(candidates: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const url of candidates) {
    if (url && !seen.has(url)) {
      seen.add(url);
      out.push(url);
    }
  }
  return out;
}

export const App: React.FC = () => {
  const [sourceKind, setSourceKind] = useState<DataSourceKind>('live');
  const [liveRuns, setLiveRuns] = useState<RoutingRunRecord[]>([]);
  const [firestoreRuns, setFirestoreRuns] = useState<RoutingRunRecord[]>([]);
  const [localRuns, setLocalRuns] = useState<RoutingRunRecord[]>([]);
  const [manifest, setManifest] = useState<SkillsManifest | null>(null);
  const [parseErrors, setParseErrors] = useState<ParseLineError[]>([]);
  const [fetchStatus, setFetchStatus] = useState<'loading' | 'ready' | 'snapshot' | 'fallback'>(
    'loading',
  );
  const [statusMessage, setStatusMessage] = useState<string>(
    `Fetching ${DASHBOARD_CONFIG.dataUrl}...`,
  );

  // Multi-project Firestore state (Topology 1 direct & Topology 3 hub)
  const [firestoreProfiles, setFirestoreProfiles] = useState<FirestoreProjectProfile[]>(() =>
    typeof window !== 'undefined'
      ? loadSavedFirestoreProjects(DASHBOARD_CONFIG.firestoreProjects)
      : DASHBOARD_CONFIG.firestoreProjects,
  );
  const [firestoreStatuses, setFirestoreStatuses] = useState<ProjectSyncStatus[]>([]);
  const [firestoreReadsUsed, setFirestoreReadsUsed] = useState<number>(0);
  const [isSyncingFirestore, setIsSyncingFirestore] = useState<boolean>(false);
  const [showFirestorePanel, setShowFirestorePanel] = useState<boolean>(false);

  const [filters, setFilters] = useState<RunInspectorFilters>({
    project: 'ALL',
    tier: 'ALL',
    architecture: 'ALL',
    mode: 'ALL',
    persona: 'ALL',
    model: 'ALL',
    killSwitchOnly: false,
    query: '',
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!DASHBOARD_CONFIG.themeOverrides) return;
    const rootStyle = document.documentElement.style;
    for (const [token, value] of Object.entries(DASHBOARD_CONFIG.themeOverrides)) {
      if (value) rootStyle.setProperty(token, value);
    }
  }, []);

  const handleProfilesChange = useCallback((next: FirestoreProjectProfile[]) => {
    setFirestoreProfiles(next);
    saveFirestoreProjects(next);
  }, []);

  const runFirestoreSync = useCallback(
    async (options?: { forceFull?: boolean; switchSource?: boolean }) => {
      if (firestoreProfiles.length === 0) {
        setShowFirestorePanel(true);
        setStatusMessage('Add a Firestore project in the connections panel to sync remote traces.');
        return;
      }

      setIsSyncingFirestore(true);
      setFirestoreStatuses(
        firestoreProfiles.map((p) => ({
          profileId: p.id,
          projectTag: p.projectTag,
          displayName: p.displayName,
          topology: p.topology,
          state: p.enabled ? 'syncing' : 'disabled',
          runCount: 0,
          deltaCount: 0,
          readsUsed: 0,
          lastSyncedAt: null,
          message: p.enabled ? 'Checking sync_state...' : 'Paused',
        })),
      );

      try {
        const aliases = {
          ...DASHBOARD_CONFIG.skillPathAliases,
          ...(manifest?.aliases ?? SYNCED_SKILLS_MANIFEST.aliases ?? {}),
        };
        const result = await syncFirestoreProjects({
          profiles: firestoreProfiles,
          hubDefaults: DASHBOARD_CONFIG.firestoreHub,
          aliases,
          forceFull: options?.forceFull ?? false,
        });

        setFirestoreRuns(result.runs);
        setFirestoreStatuses(result.statuses);
        setFirestoreReadsUsed(result.totalReadsUsed);

        if (options?.switchSource !== false) {
          setSourceKind('firestore');
        }

        const issueCount = result.statuses.filter(
          (s) =>
            s.state === 'rules_blocked' || s.state === 'quota_exceeded' || s.state === 'error',
        ).length;
        const deltaTotal = result.statuses.reduce((sum, s) => sum + s.deltaCount, 0);
        const activeCount = result.statuses.filter((s) => s.state !== 'disabled').length;

        setStatusMessage(
          `Firestore synced ${result.runs.length} trace${result.runs.length === 1 ? '' : 's'} across ${activeCount} project${activeCount === 1 ? '' : 's'} (+${deltaTotal} delta · ${result.totalReadsUsed} read${result.totalReadsUsed === 1 ? '' : 's'}${issueCount > 0 ? ` · ${issueCount} warning${issueCount === 1 ? '' : 's'}` : ''}).`,
        );
      } finally {
        setIsSyncingFirestore(false);
      }
    },
    [firestoreProfiles, manifest],
  );

  const handleClearFirestoreCache = useCallback(() => {
    clearFirestoreProjectCache();
    setFirestoreRuns([]);
    setFirestoreReadsUsed(0);
    setFirestoreStatuses([]);
    setStatusMessage('Cleared local Firestore delta cache.');
  }, []);

  const fetchLiveBundle = useCallback(async () => {
    const manifestUrls = uniqueUrls(['./data/skills-manifest.json', DASHBOARD_CONFIG.manifestUrl]);
    let loadedManifest: SkillsManifest | null = null;
    for (const mUrl of manifestUrls) {
      try {
        const res = await fetch(mUrl, { cache: 'no-cache', credentials: 'same-origin' });
        if (res.ok) {
          const text = await res.text();
          if (!/^<!doctype|<html/i.test(text.trim())) {
            loadedManifest = JSON.parse(text) as SkillsManifest;
            break;
          }
        }
      } catch {
        // Try next candidate manifest URL
      }
    }

    const aliases = {
      ...DASHBOARD_CONFIG.skillPathAliases,
      ...(loadedManifest?.aliases ?? SYNCED_SKILLS_MANIFEST.aliases ?? {}),
    };

    const jsonFallbackUrl = DASHBOARD_CONFIG.dataUrl.endsWith('.jsonl')
      ? `${DASHBOARD_CONFIG.dataUrl.slice(0, -1)}`
      : '';
    const runsUrls = uniqueUrls([
      './data/runs.jsonl',
      DASHBOARD_CONFIG.dataUrl,
      './data/runs.json',
      jsonFallbackUrl,
    ]);

    const failureNotes: string[] = [];
    for (const rUrl of runsUrls) {
      try {
        const runsRes = await fetch(rUrl, { cache: 'no-cache', credentials: 'same-origin' });
        if (!runsRes.ok) {
          failureNotes.push(`${rUrl}: HTTP ${runsRes.status}`);
          continue;
        }
        const text = await runsRes.text();
        const parsed = parseRunsJsonl(text, aliases);
        if (parsed.runs.length > 0) {
          return {
            parsed,
            loadedManifest: loadedManifest ?? SYNCED_SKILLS_MANIFEST,
            sourceUrl: rUrl,
            isSnapshot: false,
            fallbackReason: null as string | null,
          };
        }
        failureNotes.push(
          parsed.errors[0]?.reason
            ? `${rUrl}: ${parsed.errors[0].reason}`
            : `${rUrl}: 0 valid records`,
        );
      } catch (err) {
        failureNotes.push(`${rUrl}: ${err instanceof Error ? err.message : 'network error'}`);
      }
    }

    const snapshotParsed = parseRunsJsonl(SYNCED_RUNS_JSONL, aliases);
    if (snapshotParsed.runs.length > 0) {
      return {
        parsed: snapshotParsed,
        loadedManifest: loadedManifest ?? SYNCED_SKILLS_MANIFEST,
        sourceUrl: `synced snapshot (${SYNCED_RUNS_SHA256})`,
        isSnapshot: true,
        fallbackReason: failureNotes[0] ?? 'HTTP fetch blocked',
      };
    }

    throw new Error(failureNotes[0] ?? 'No telemetry records available');
  }, []);

  const applyFetchResult = useCallback(
    ({
      parsed,
      loadedManifest,
      sourceUrl,
      isSnapshot,
      fallbackReason,
    }: {
      parsed: ReturnType<typeof parseRunsJsonl>;
      loadedManifest: SkillsManifest | null;
      sourceUrl: string;
      isSnapshot: boolean;
      fallbackReason: string | null;
    }) => {
      setManifest(loadedManifest);
      setParseErrors(parsed.errors);

      if (parsed.runs.length === 0 && DASHBOARD_CONFIG.enableFixtureFallback) {
        setLiveRuns([]);
        setSourceKind('fixtures');
        setFetchStatus('fallback');
        setStatusMessage(
          `No valid records in ${DASHBOARD_CONFIG.dataUrl}; displaying built-in Showcase Fixtures.`,
        );
        return;
      }

      setLiveRuns(parsed.runs);
      setSourceKind('live');
      setFetchStatus(isSnapshot ? 'snapshot' : 'ready');
      const manifestNote = loadedManifest
        ? ` · ${loadedManifest.skill_count} live skills indexed`
        : '';
      const errorNote =
        parsed.errors.length > 0 ? ` (${parsed.errors.length} malformed line skipped)` : '';
      const snapshotNote = fallbackReason ? ` (HTTP fallback: ${fallbackReason})` : '';
      setStatusMessage(
        `Loaded ${parsed.runs.length} trace${parsed.runs.length === 1 ? '' : 's'} from ${sourceUrl}${manifestNote}${errorNote}${snapshotNote}.`,
      );
    },
    [],
  );

  const applyFetchError = useCallback((err: unknown) => {
    const aliases = {
      ...DASHBOARD_CONFIG.skillPathAliases,
      ...(SYNCED_SKILLS_MANIFEST.aliases ?? {}),
    };
    const snapshotParsed = parseRunsJsonl(SYNCED_RUNS_JSONL, aliases);
    if (snapshotParsed.runs.length > 0) {
      setManifest(SYNCED_SKILLS_MANIFEST);
      setParseErrors(snapshotParsed.errors);
      setLiveRuns(snapshotParsed.runs);
      setSourceKind('live');
      setFetchStatus('snapshot');
      setStatusMessage(
        `Loaded ${snapshotParsed.runs.length} traces from synced repo snapshot (${SYNCED_RUNS_SHA256}; ${
          err instanceof Error ? err.message : 'live HTTP unavailable'
        }).`,
      );
      return;
    }

    setLiveRuns([]);
    if (DASHBOARD_CONFIG.enableFixtureFallback) {
      setSourceKind('fixtures');
      setFetchStatus('fallback');
      setStatusMessage(
        `Could not fetch ${DASHBOARD_CONFIG.dataUrl} (${
          err instanceof Error ? err.message : 'unavailable'
        }); fell back to Showcase Fixtures.`,
      );
    } else {
      setFetchStatus('ready');
      setStatusMessage('Telemetry source unavailable.');
    }
  }, []);

  const handleRefresh = useCallback(async () => {
    if (sourceKind === 'firestore') {
      await runFirestoreSync({ forceFull: false, switchSource: true });
      return;
    }

    setFetchStatus('loading');
    try {
      const result = await fetchLiveBundle();
      applyFetchResult(result);
    } catch (err) {
      applyFetchError(err);
    }

    // Opportunistically delta-sync enabled Firestore projects when user clicks Refresh
    if (firestoreProfiles.some((p) => p.enabled)) {
      await runFirestoreSync({ forceFull: false, switchSource: false });
    }
  }, [
    sourceKind,
    runFirestoreSync,
    fetchLiveBundle,
    applyFetchResult,
    applyFetchError,
    firestoreProfiles,
  ]);

  useEffect(() => {
    let cancelled = false;
    fetchLiveBundle()
      .then((result) => {
        if (!cancelled) applyFetchResult(result);
      })
      .catch((err: unknown) => {
        if (!cancelled) applyFetchError(err);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchLiveBundle, applyFetchResult, applyFetchError]);

  const handleLocalFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const aliases = {
      ...DASHBOARD_CONFIG.skillPathAliases,
      ...(manifest?.aliases ?? {}),
    };
    const parsed = parseRunsJsonl(text, aliases);
    setParseErrors(parsed.errors);
    setLocalRuns(parsed.runs);
    setSourceKind('local');
    setFetchStatus('ready');
    setStatusMessage(
      `Loaded ${parsed.runs.length} trace${parsed.runs.length === 1 ? '' : 's'} from local file "${file.name}".`,
    );
  };

  const activeDataset = useMemo<RoutingRunRecord[]>(() => {
    const raw =
      sourceKind === 'fixtures'
        ? SHOWCASE_FIXTURE_RUNS
        : sourceKind === 'local'
          ? localRuns
          : sourceKind === 'firestore'
            ? firestoreRuns
            : liveRuns;
    return enrichRunsWithManifest(raw, manifest, DASHBOARD_CONFIG.skillPathAliases);
  }, [sourceKind, liveRuns, firestoreRuns, localRuns, manifest]);

  const unfilteredAggregates = useMemo(
    () =>
      aggregateRuns(
        activeDataset,
        DASHBOARD_CONFIG.tierOrder,
        DASHBOARD_CONFIG.architectureOrder,
      ),
    [activeDataset],
  );

  const filteredRuns = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return activeDataset.filter((r) => {
      if (filters.project !== 'ALL' && (r.project_tag ?? 'unassigned') !== filters.project) {
        return false;
      }
      if (filters.tier !== 'ALL' && r.route_tier !== filters.tier) return false;
      if (filters.architecture !== 'ALL' && r.architecture !== filters.architecture) return false;
      if (filters.mode !== 'ALL' && r.mode !== filters.mode) return false;
      if (filters.persona !== 'ALL' && r.selected_persona !== filters.persona) return false;
      if (filters.model !== 'ALL' && (r.model_id ?? 'gemini-2.5-flash') !== filters.model) {
        return false;
      }
      if (filters.killSwitchOnly && !r.kill_switch.triggered) return false;
      if (q) {
        const hay =
          `${r.run_id} ${r.project_tag ?? ''} ${r.selected_persona} ${r.selected_skill_path} ${r.mode} ${r.model_id ?? ''} ${r.experiment_cohort ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeDataset, filters]);

  const aggregates = useMemo(() => {
    const computed = aggregateRuns(
      filteredRuns,
      DASHBOARD_CONFIG.tierOrder,
      DASHBOARD_CONFIG.architectureOrder,
    );
    return {
      ...computed,
      facets: unfilteredAggregates.facets,
    };
  }, [filteredRuns, unfilteredAggregates.facets]);

  const skillCoverage = useMemo(
    () => computeSkillCoverage(filteredRuns, manifest),
    [filteredRuns, manifest],
  );

  const hasFirestoreWarnings = firestoreStatuses.some(
    (s) => s.state === 'rules_blocked' || s.state === 'quota_exceeded' || s.state === 'error',
  );

  return (
    <div className="rd-shell">
      <header className="rd-header">
        <div>
          <nav aria-label="Breadcrumb">
            <a className="rd-breadcrumb" href={DASHBOARD_CONFIG.siteHomeUrl} target="_parent">
              {DASHBOARD_CONFIG.siteHomeLabel}
            </a>
          </nav>
          <h1 className="rd-title">{DASHBOARD_CONFIG.projectTitle}</h1>
          <p className="rd-subtitle">{DASHBOARD_CONFIG.projectSubtitle}</p>
        </div>

        <div className="rd-source-bar" role="group" aria-label="Telemetry Data Source Switcher">
          <div className="rd-segmented">
            <button
              type="button"
              className="rd-seg-btn"
              aria-pressed={sourceKind === 'live'}
              disabled={liveRuns.length === 0 && fetchStatus === 'fallback'}
              onClick={() => setSourceKind('live')}
            >
              Live runs ({liveRuns.length})
            </button>
            <button
              type="button"
              className="rd-seg-btn"
              aria-pressed={sourceKind === 'firestore'}
              onClick={() => {
                if (firestoreRuns.length > 0) {
                  setSourceKind('firestore');
                } else {
                  setShowFirestorePanel(true);
                  if (firestoreProfiles.some((p) => p.enabled)) {
                    void runFirestoreSync({ forceFull: false, switchSource: true });
                  }
                }
              }}
            >
              Firestore ({firestoreRuns.length})
            </button>
            <button
              type="button"
              className="rd-seg-btn"
              aria-pressed={sourceKind === 'fixtures'}
              onClick={() => setSourceKind('fixtures')}
            >
              Showcase Fixtures ({SHOWCASE_FIXTURE_RUNS.length})
            </button>
            {localRuns.length > 0 && (
              <button
                type="button"
                className="rd-seg-btn"
                aria-pressed={sourceKind === 'local'}
                onClick={() => setSourceKind('local')}
              >
                Local Upload ({localRuns.length})
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".jsonl,.ndjson,.json,text/plain"
            className="rd-sr-only"
            aria-label="Upload local runs.jsonl or runs.json file"
            onChange={(e) => void handleLocalFileChange(e)}
          />
          <button
            type="button"
            className="rd-btn"
            aria-expanded={showFirestorePanel}
            onClick={() => setShowFirestorePanel((prev) => !prev)}
          >
            Projects ({firestoreProfiles.length})
          </button>
          <button
            type="button"
            className="rd-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            Load .jsonl / .json
          </button>
          <button
            type="button"
            className="rd-btn rd-btn-primary"
            disabled={isSyncingFirestore}
            onClick={() => void handleRefresh()}
          >
            {isSyncingFirestore ? 'Syncing...' : 'Refresh'}
          </button>
        </div>
      </header>

      <main>
        <div
          className={`rd-notice ${
            parseErrors.length > 0 || fetchStatus === 'fallback' || hasFirestoreWarnings
              ? 'rd-notice-warn'
              : ''
          }`}
          role="status"
          aria-live="polite"
        >
          <span>{statusMessage}</span>
          <span className="rd-badge">
            {sourceKind === 'fixtures'
              ? 'SYNTHETIC_SHOWCASE_DATASET'
              : sourceKind === 'local'
                ? 'LOCAL_FILE_INSPECTION'
                : sourceKind === 'firestore'
                  ? 'MULTI_PROJECT_FIRESTORE'
                  : fetchStatus === 'snapshot'
                    ? 'LIVE_REPO_SNAPSHOT'
                    : 'LIVE_REPO_RUNS'}
          </span>
        </div>

        {showFirestorePanel && (
          <FirestoreSourcesPanel
            profiles={firestoreProfiles}
            statuses={firestoreStatuses}
            hubDefaults={DASHBOARD_CONFIG.firestoreHub}
            isSyncing={isSyncingFirestore}
            totalReadsUsed={firestoreReadsUsed}
            onChangeProfiles={handleProfilesChange}
            onSync={(opts) => void runFirestoreSync({ ...opts, switchSource: true })}
            onClearCache={handleClearFirestoreCache}
            onClose={() => setShowFirestorePanel(false)}
          />
        )}

        <KpiStrip aggregates={aggregates} />

        <TierArchChart
          byTier={aggregates.byTier}
          byArchitecture={aggregates.byArchitecture}
          config={DASHBOARD_CONFIG}
        />

        <CandidateMatrix
          candidateAudit={aggregates.candidateAudit}
          rejectionReasons={aggregates.rejectionReasons}
          skillCoverage={skillCoverage}
        />

        <RunInspector
          runs={filteredRuns}
          aggregates={aggregates}
          config={DASHBOARD_CONFIG}
          filters={filters}
          onFiltersChange={setFilters}
        />

        <OptionEstimatorPanel />
      </main>
    </div>
  );
};

export default App;
