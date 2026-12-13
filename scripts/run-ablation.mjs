#!/usr/bin/env node
/**
 * [ARK CLI: agentic-research-kit/scripts/run-ablation.mjs]
 * Reproducible paired routing ablation runner across `(markdown | skill_md | xml)` ×
 * `(route_1 | route_2 | route_3)` anchored on Gemini 2.5 Flash (+ Pro overrides).
 *
 * - Default mode (`--dry-run`): Computes pre-flight context token footprints & projected
 *   Gemini 2.5 Flash / Pro costs without fabricating observed metrics in `runs.jsonl`.
 * - Live execute (`--execute` with `GEMINI_API_KEY`): Executes paired Gemini API calls via
 *   `record-run.mjs --live-gemini` and populates observed `usageMetadata` + reasoning costs.
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadArkConfig } from './ark-config.mjs';

const config = loadArkConfig();
const SYNC_SCRIPT = path.join(config.arkRoot, 'scripts', 'sync-telemetry.mjs');
const RECORD_SCRIPT = path.join(config.arkRoot, 'scripts', 'record-run.mjs');

const ABLATION_ARMS = [
  {
    armId: 'arm_route1_markdown_flash',
    tier: 'route_1',
    arch: 'markdown',
    model: 'gemini-2.5-flash',
    thinkingBudget: 0,
    persona: 'persona_1_systems_architect',
    skills: ['skills/personal_site/npm-dependency-hygiene/SKILL.md'],
    expectedOutput: 750,
    expectedThoughts: 0,
  },
  {
    armId: 'arm_route2_skillmd_flash',
    tier: 'route_2',
    arch: 'skill_md',
    model: 'gemini-2.5-flash',
    thinkingBudget: 1024,
    persona: 'persona_1_systems_architect',
    skills: [
      'skills/personal_site/zero-error-nextjs-firebase-build/SKILL.md',
      'skills/personal_site/spark-quota-guard/SKILL.md',
    ],
    expectedOutput: 1500,
    expectedThoughts: 650,
  },
  {
    armId: 'arm_route3_xml_pro',
    tier: 'route_3',
    arch: 'xml',
    model: 'gemini-2.5-pro',
    thinkingBudget: 2048,
    persona: 'Research_Assistant',
    skills: [
      'skills/research/routing_ablation_analyzer/SKILL.md',
      'skills/research/skill_pruning_auditor/SKILL.md',
      'skills/research-dashboard/SKILL.md',
    ],
    expectedOutput: 2200,
    expectedThoughts: 1650,
  },
];

const BENCHMARK_PROMPT =
  'Audit telemetry capture, static hosting boundaries, and pre-flight Option A/B/C token budgets cleanly.';

function main() {
  const execute = process.argv.includes('--execute');
  execFileSync('node', [SYNC_SCRIPT], { stdio: 'inherit' });
  const manifest = JSON.parse(fs.readFileSync(config.canonicalManifestJson, 'utf8'));
  const skillMap = new Map(manifest.skills.map((s) => [s.skill_path, s]));
  const fallbackSkills = manifest.skills.slice(0, 3).map((s) => s.skill_path);
  const promptHash = crypto.createHash('sha256').update(BENCHMARK_PROMPT, 'utf8').digest('hex');

  if (!execute) {
    console.log(
      `\n[ark-ablate] DRY-RUN PRE-FLIGHT MATRIX (project=${config.projectTag}, no observed metrics fabricated):`,
    );
    for (const arm of ABLATION_ARMS) {
      const armSkills = arm.skills.some((s) => skillMap.has(s)) ? arm.skills : fallbackSkills;
      const skillTokens = armSkills.reduce(
        (sum, s) => sum + (skillMap.get(s)?.token_weight ?? 350),
        0,
      );
      const projectedInput = skillTokens + 420;
      const isPro = arm.model.includes('pro');
      const inRate = isPro ? 1.25 : 0.3;
      const outRate = isPro ? 10.0 : 2.5;
      const projTotalUsd =
        (projectedInput / 1e6) * inRate +
        ((arm.expectedOutput + arm.expectedThoughts) / 1e6) * outRate;
      const projReasonUsd = (arm.expectedThoughts / 1e6) * outRate;

      console.log(
        `  - ${arm.armId} | ${arm.model} | input~${projectedInput} | out~${arm.expectedOutput} | thoughts~${arm.expectedThoughts} | est~$${projTotalUsd.toFixed(5)} (reasoning $${projReasonUsd.toFixed(5)})`,
      );
    }
    console.log('\nRun with `--execute` when GEMINI_API_KEY is set to log observed usageMetadata runs.');
    return;
  }

  if (!process.env.GEMINI_API_KEY) {
    console.error('[ark-ablate] Error: --execute requires GEMINI_API_KEY in environment.');
    process.exit(1);
  }

  for (const arm of ABLATION_ARMS) {
    const armSkills = arm.skills.some((s) => skillMap.has(s)) ? arm.skills : fallbackSkills;
    const runId = `trace_ablate_${arm.armId}_${Date.now().toString(36)}`;
    execFileSync(
      'node',
      [
        RECORD_SCRIPT,
        '--live-gemini',
        '--id',
        runId,
        '--project',
        config.projectTag,
        '--cohort',
        'routing_ablation_v1',
        '--mode',
        'RESEARCH_EVAL_MODE',
        '--tier',
        arm.tier,
        '--arch',
        arm.arch,
        '--model',
        arm.model,
        '--thinking-budget',
        String(arm.thinkingBudget),
        '--persona',
        arm.persona,
        '--skills',
        armSkills.join(','),
        '--prompt',
        BENCHMARK_PROMPT,
        '--prompt-hash',
        promptHash,
      ],
      { stdio: 'inherit' },
    );
  }
}

main();
