/**
 * [ARK CLI HELPER: agentic-research-kit/scripts/ark-config.mjs]
 * Resolves paths dynamically relative to `agentic-research-kit/` so all ARK CLI scripts
 * work identically whether executed from a Next.js repo root, Vite app, Express server,
 * or standalone static directory (`xplrst-design-md`, Vanilla JS, etc.).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ARK_ROOT = path.resolve(__dirname, '..');
export const DEFAULT_HOST_ROOT = path.resolve(ARK_ROOT, '..');
export const AIRK_CONFIG_PATH = path.join(ARK_ROOT, 'airk.config.json');

const DEFAULT_CONFIG = {
  kitName: 'Agentic Research Kit (ARK)',
  schemaVersion: '1.0',
  projectTag: path.basename(DEFAULT_HOST_ROOT) || 'default-project',
  skillsDirs: ['skills'],
  canonicalDataDir: 'agentic-research-kit/data',
  importsDir: 'agentic-research-kit/data/imports',
  dashboardDir: 'agentic-research-kit/research-dashboard',
  distDir: 'agentic-research-kit/dist',
  snapshotTsPath: 'agentic-research-kit/research-dashboard/data/syncedSnapshot.ts',
  hostPublishDirs: ['public/research'],
  extraDataMirrors: [],
  skillPathAliases: {},
};

/**
 * Loads `airk.config.json` and resolves host-relative paths cleanly.
 */
export function loadArkConfig(hostRootOverride) {
  const hostRoot = path.resolve(hostRootOverride ?? DEFAULT_HOST_ROOT);
  let fileConfig = {};

  if (fs.existsSync(AIRK_CONFIG_PATH)) {
    try {
      fileConfig = JSON.parse(fs.readFileSync(AIRK_CONFIG_PATH, 'utf8'));
    } catch (err) {
      throw new Error(
        `Failed to parse ${AIRK_CONFIG_PATH}: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  const merged = { ...DEFAULT_CONFIG, ...fileConfig };
  const resolveHostPath = (p) => (path.isAbsolute(p) ? p : path.resolve(hostRoot, p));

  const canonicalDataDir = resolveHostPath(merged.canonicalDataDir);
  const importsDir = resolveHostPath(merged.importsDir);
  const dashboardDir = resolveHostPath(merged.dashboardDir);
  const distDir = resolveHostPath(merged.distDir);
  const snapshotTsPath = resolveHostPath(merged.snapshotTsPath);

  return {
    kitName: merged.kitName,
    schemaVersion: merged.schemaVersion,
    projectTag: merged.projectTag,
    arkRoot: ARK_ROOT,
    hostRoot,
    skillsDirs: (merged.skillsDirs ?? []).map(resolveHostPath),
    canonicalDataDir,
    canonicalRunsJsonl: path.join(canonicalDataDir, 'runs.jsonl'),
    canonicalRunsJson: path.join(canonicalDataDir, 'runs.json'),
    canonicalManifestJson: path.join(canonicalDataDir, 'skills-manifest.json'),
    importsDir,
    dashboardDir,
    distDir,
    snapshotTsPath,
    hostPublishDirs: (merged.hostPublishDirs ?? []).map(resolveHostPath),
    extraDataMirrors: (merged.extraDataMirrors ?? []).map(resolveHostPath),
    skillPathAliases: merged.skillPathAliases ?? {},
  };
}
