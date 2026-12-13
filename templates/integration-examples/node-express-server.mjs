/**
 * [ARK EXAMPLE: templates/integration-examples/node-express-server.mjs]
 * Standalone Node/Express adapter serving the compiled ARK dashboard at BOTH
 * `/research` and `/research/dashboard`, exposing `runs.json` / `runs.jsonl`
 * directly from `agentic-research-kit/data/`, and accepting local `POST /api/telemetry` appends.
 *
 * Zero Next.js dependency required.
 * Note: Ensure `express` is installed in your standalone Node project (`npm i express`).
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import express from 'express';

const app = express();
const PORT = Number(process.env.PORT ?? 3000);
const KIT_ROOT = path.resolve(process.cwd(), 'agentic-research-kit');
const DIST_DIR = path.join(KIT_ROOT, 'dist');
const DATA_DIR = path.join(KIT_ROOT, 'data');
const SYNC_SCRIPT = path.join(KIT_ROOT, 'scripts', 'sync-telemetry.mjs');

app.use(express.json({ limit: '256kb' }));

// Ensure live data endpoints never serve stale browser caches
app.use(['/research/data', '/research/dashboard/data'], (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache');
  next();
}, express.static(DATA_DIR));

// Mount compiled standalone ARK dashboard at BOTH `/research` and `/research/dashboard`
app.use('/research/dashboard', express.static(DIST_DIR));
app.use('/research', express.static(DIST_DIR));

// Optional server-side append endpoint respecting TELEMETRY_KILL_SWITCH
app.post('/api/telemetry', (req, res) => {
  if (process.env.TELEMETRY_KILL_SWITCH === 'true' || process.env.CASE_STUDY_LOGGING === 'false') {
    return res.status(202).json({ recorded: false, reason: 'TELEMETRY_KILL_SWITCH active' });
  }
  const record = req.body;
  if (!record || typeof record.run_id !== 'string' || !record.tokens) {
    return res.status(400).json({ error: 'Invalid RoutingRunRecord v1.0 payload' });
  }
  const canonicalJsonl = path.join(DATA_DIR, 'runs.jsonl');
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.appendFileSync(canonicalJsonl, `${JSON.stringify(record)}\n`, 'utf8');
  execFileSync('node', [SYNC_SCRIPT], { stdio: 'inherit' });
  return res.status(201).json({ recorded: true, run_id: record.run_id });
});

app.listen(PORT, () => {
  console.log(`ARK Dashboard live at http://localhost:${PORT}/research and /research/dashboard`);
});
