/**
 * [ARK COMPONENT: research-dashboard/components/FirestoreSourcesPanel.tsx]
 * Collapsible Multi-Project Firestore Connections panel supporting BOTH:
 *   - Topology 1 (`direct`): Connects directly to each project's read-only Firestore DB.
 *   - Topology 3 (`hub`):    Reads from a central Hub Firestore DB (`projects/{projectTag}/...`).
 *
 * All connections use public Firebase Web config identifiers stored locally in the browser
 * (never private service-account keys). Switching a project between `direct` and `hub`
 * updates its read path seamlessly with zero schema changes.
 */

import React, { useState } from 'react';
import type {
  FirestoreHubDefaults,
  FirestoreProjectProfile,
  FirestoreTopology,
  ProjectSyncStatus,
} from '../lib/firestoreAdapter';

interface FirestoreSourcesPanelProps {
  profiles: FirestoreProjectProfile[];
  statuses: ProjectSyncStatus[];
  hubDefaults?: FirestoreHubDefaults;
  isSyncing: boolean;
  totalReadsUsed: number;
  onChangeProfiles: (next: FirestoreProjectProfile[]) => void;
  onSync: (options?: { forceFull?: boolean }) => void;
  onClearCache: () => void;
  onClose: () => void;
}

function sanitizeTag(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

function statusBadgeClass(state: ProjectSyncStatus['state']): string {
  if (state === 'synced' || state === 'up_to_date') return 'rd-badge rd-badge-success';
  if (state === 'syncing') return 'rd-badge rd-badge-primary';
  if (state === 'quota_exceeded' || state === 'rules_blocked') return 'rd-badge rd-badge-warn';
  if (state === 'error') return 'rd-badge rd-badge-error';
  return 'rd-badge';
}

function statusLabel(state: ProjectSyncStatus['state']): string {
  switch (state) {
    case 'up_to_date':
      return 'UP TO DATE';
    case 'synced':
      return 'SYNCED';
    case 'syncing':
      return 'SYNCING';
    case 'rules_blocked':
      return 'RULES BLOCKED';
    case 'quota_exceeded':
      return 'QUOTA';
    case 'disabled':
      return 'PAUSED';
    case 'error':
      return 'ERROR';
    default:
      return 'IDLE';
  }
}

export const FirestoreSourcesPanel: React.FC<FirestoreSourcesPanelProps> = ({
  profiles,
  statuses,
  hubDefaults,
  isSyncing,
  totalReadsUsed,
  onChangeProfiles,
  onSync,
  onClearCache,
  onClose,
}) => {
  const [displayName, setDisplayName] = useState('');
  const [projectTag, setProjectTag] = useState('');
  const [topology, setTopology] = useState<FirestoreTopology>('direct');
  const [projectId, setProjectId] = useState('');
  const [databaseId, setDatabaseId] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const statusById = new Map(statuses.map((s) => [s.profileId, s]));

  const handleAddProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTag = sanitizeTag(projectTag || displayName);
    const resolvedProjectId =
      projectId.trim() || (topology === 'hub' ? hubDefaults?.projectId ?? '' : '');

    if (!cleanTag) {
      setFormError('Enter a project tag (letters, numbers, hyphens, underscores).');
      return;
    }
    if (!resolvedProjectId) {
      setFormError('Enter a Firebase Project ID (required for direct mode).');
      return;
    }
    const id = `${topology}-${cleanTag}`;
    if (profiles.some((p) => p.id === id)) {
      setFormError(`A ${topology} connection for "${cleanTag}" already exists.`);
      return;
    }

    const next: FirestoreProjectProfile = {
      id,
      displayName: displayName.trim() || cleanTag,
      projectTag: cleanTag,
      topology,
      projectId: resolvedProjectId,
      databaseId: databaseId.trim() || undefined,
      apiKey: apiKey.trim() || undefined,
      enabled: true,
    };

    setFormError(null);
    onChangeProfiles([...profiles, next]);
    setDisplayName('');
    setProjectTag('');
    setProjectId('');
    setDatabaseId('');
    setApiKey('');
  };

  const toggleEnabled = (id: string) => {
    onChangeProfiles(
      profiles.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p)),
    );
  };

  const switchTopology = (id: string) => {
    onChangeProfiles(
      profiles.map((p) => {
        if (p.id !== id) return p;
        const nextTopology: FirestoreTopology = p.topology === 'direct' ? 'hub' : 'direct';
        return {
          ...p,
          topology: nextTopology,
          projectId:
            nextTopology === 'hub' && hubDefaults?.projectId
              ? hubDefaults.projectId
              : p.projectId,
        };
      }),
    );
  };

  const removeProfile = (id: string) => {
    onChangeProfiles(profiles.filter((p) => p.id !== id));
  };

  return (
    <section
      className="rd-drawer"
      aria-labelledby="firestore-sources-heading"
      style={{ marginTop: '16px' }}
    >
      <div className="rd-drawer-header">
        <div>
          <h2 id="firestore-sources-heading" style={{ margin: 0, fontSize: '1.02rem' }}>
            Firestore Project Connections (Topology 1 Direct / Topology 3 Hub)
          </h2>
          <p className="rd-kpi-sub" style={{ margin: '4px 0 0' }}>
            One-shot delta sync on Refresh only (no polling, no live listeners). Last sync read
            cost:{' '}
            <strong className="telemetry-tabular">{totalReadsUsed.toLocaleString()}</strong>{' '}
            read{totalReadsUsed === 1 ? '' : 's'}.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button
            type="button"
            className="rd-btn rd-btn-primary"
            disabled={isSyncing || profiles.length === 0}
            onClick={() => onSync({ forceFull: false })}
          >
            {isSyncing ? 'Syncing...' : 'Sync Delta'}
          </button>
          <button
            type="button"
            className="rd-btn"
            disabled={isSyncing || profiles.length === 0}
            onClick={() => onSync({ forceFull: true })}
          >
            Full Resync
          </button>
          <button
            type="button"
            className="rd-btn"
            disabled={isSyncing}
            onClick={onClearCache}
          >
            Clear Cache
          </button>
          <button type="button" className="rd-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>

      {profiles.length > 0 ? (
        <div className="rd-table-wrap" style={{ marginTop: '14px' }}>
          <table className="rd-table">
            <thead>
              <tr>
                <th>Active</th>
                <th>Project</th>
                <th>Mode</th>
                <th>Firebase Target</th>
                <th>Status</th>
                <th>Runs</th>
                <th>Reads</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((p) => {
                const st = statusById.get(p.id);
                const targetPath =
                  p.topology === 'hub'
                    ? `${p.projectId}/projects/${p.projectTag}`
                    : `${p.projectId}/${p.databaseId ?? '(default)'}`;
                return (
                  <tr key={p.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={p.enabled}
                        aria-label={`Enable ${p.displayName}`}
                        onChange={() => toggleEnabled(p.id)}
                      />
                    </td>
                    <td>
                      <strong>{p.displayName}</strong>
                      <div className="rd-kpi-sub telemetry-tabular">{p.projectTag}</div>
                    </td>
                    <td>
                      <span
                        className={
                          p.topology === 'hub' ? 'rd-badge rd-badge-primary' : 'rd-badge'
                        }
                      >
                        {p.topology === 'hub' ? 'HUB (T3)' : 'DIRECT (T1)'}
                      </span>
                    </td>
                    <td className="telemetry-tabular" style={{ fontSize: '0.78rem' }}>
                      {targetPath}
                    </td>
                    <td>
                      <span className={statusBadgeClass(st?.state ?? 'idle')}>
                        {statusLabel(st?.state ?? (p.enabled ? 'idle' : 'disabled'))}
                      </span>
                      {st?.message && (
                        <div className="rd-kpi-sub" style={{ fontSize: '0.75rem', marginTop: 2 }}>
                          {st.message}
                        </div>
                      )}
                    </td>
                    <td className="telemetry-tabular">{st?.runCount ?? 0}</td>
                    <td className="telemetry-tabular">{st?.readsUsed ?? 0}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="rd-btn"
                          style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                          onClick={() => switchTopology(p.id)}
                        >
                          Switch to {p.topology === 'direct' ? 'Hub' : 'Direct'}
                        </button>
                        <button
                          type="button"
                          className="rd-btn"
                          style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                          onClick={() => removeProfile(p.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rd-kpi-sub" style={{ marginTop: '14px' }}>
          No Firestore projects connected yet. Add a satellite project below using its public
          Firebase project ID (and optional Web API key / named database ID) to pull sanitized{' '}
          <code>ark_runs</code> telemetry on Refresh.
        </p>
      )}

      <form
        onSubmit={handleAddProfile}
        style={{
          marginTop: '16px',
          paddingTop: '14px',
          borderTop: '1px solid var(--md-sys-color-outline-variant)',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: '10px',
            alignItems: 'end',
          }}
        >
          <label className="rd-field">
            <span>Display Name</span>
            <input
              type="text"
              className="rd-input"
              placeholder="e.g. Portfolio Site"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </label>

          <label className="rd-field">
            <span>Project Tag</span>
            <input
              type="text"
              className="rd-input telemetry-tabular"
              placeholder="e.g. portfolio-site"
              value={projectTag}
              onChange={(e) => setProjectTag(e.target.value)}
            />
          </label>

          <label className="rd-field">
            <span>Topology</span>
            <select
              className="rd-select"
              value={topology}
              onChange={(e) => setTopology(e.target.value as FirestoreTopology)}
            >
              <option value="direct">Topology 1 · Direct Project DB</option>
              <option value="hub">Topology 3 · Central Hub Path</option>
            </select>
          </label>

          <label className="rd-field">
            <span>
              Firebase Project ID{topology === 'hub' && hubDefaults?.projectId ? ' (optional)' : ''}
            </span>
            <input
              type="text"
              className="rd-input telemetry-tabular"
              placeholder={
                topology === 'hub' && hubDefaults?.projectId
                  ? hubDefaults.projectId
                  : 'e.g. my-app-12345'
              }
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
            />
          </label>

          <label className="rd-field">
            <span>Database ID (optional)</span>
            <input
              type="text"
              className="rd-input telemetry-tabular"
              placeholder="(default)"
              value={databaseId}
              onChange={(e) => setDatabaseId(e.target.value)}
            />
          </label>

          <label className="rd-field">
            <span>Public Web API Key (optional)</span>
            <input
              type="text"
              className="rd-input telemetry-tabular"
              placeholder="AIza..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
          </label>

          <button type="submit" className="rd-btn rd-btn-primary">
            Add Project
          </button>
        </div>

        {databaseId.trim() && databaseId.trim() !== '(default)' && (
          <p
            role="note"
            style={{ margin: '8px 0 0', fontSize: '0.78rem', color: 'var(--md-sys-color-tertiary)' }}
          >
            Spark Tier allows only 1 database per project. Custom IDs (including Enterprise&apos;s{' '}
            <code>default</code> without parentheses) must match the exact ID shown in Firebase
            Console.
          </p>
        )}
        {formError && (
          <p
            role="alert"
            style={{ margin: '8px 0 0', fontSize: '0.8rem', color: 'var(--md-sys-color-error)' }}
          >
            {formError}
          </p>
        )}
        <p className="rd-kpi-sub" style={{ margin: '8px 0 0', fontSize: '0.75rem' }}>
          Profiles save locally in browser storage only. Never enter service-account private keys or
          admin secrets here—read-only security rules protect your single Spark database.
        </p>
      </form>
    </section>
  );
};
