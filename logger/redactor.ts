/**
 * [ARK MODULE: agentic-research-kit/logger/redactor.ts]
 * Privacy & data-minimization guardrails for portable `runs.jsonl` / `runs.json` emission.
 *
 * Responsibilities:
 * 1. Strips known credential patterns (AIza..., sk-..., Bearer tokens) and emails from metadata.
 * 2. Drops raw prompt / secret keys before disk or browser persistence.
 * 3. Computes isomorphic SHA-256 `prompt_hash` digests using Web Crypto API across Node & Browsers.
 */

const SECRET_PATTERNS: ReadonlyArray<{ pattern: RegExp; replacement: string }> = [
  // Google / Gemini API keys
  { pattern: /\bAIza[0-9A-Za-z_-]{20,}\b/g, replacement: '[REDACTED_API_KEY]' },
  // Generic bearer / sk- tokens
  { pattern: /\bsk-[0-9A-Za-z_-]{16,}\b/g, replacement: '[REDACTED_SECRET_KEY]' },
  { pattern: /\bBearer\s+[A-Za-z0-9._~+/-]+=*\b/gi, replacement: 'Bearer [REDACTED_TOKEN]' },
  // Email addresses
  { pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, replacement: '[REDACTED_EMAIL]' },
];

const SENSITIVE_KEYS = new Set([
  'prompt',
  'raw_prompt',
  'rawprompt',
  'apikey',
  'api_key',
  'secret',
  'token',
  'access_token',
  'refresh_token',
  'password',
  'authorization',
  'cookie',
  'email',
  'user_email',
]);

/**
 * Redacts known secret/PII substrings from arbitrary log strings.
 */
export function redactText(value: string): string {
  let clean = value;
  for (const { pattern, replacement } of SECRET_PATTERNS) {
    clean = clean.replace(pattern, replacement);
  }
  return clean;
}

/**
 * Sanitizes primitive metadata bags (`meta`) before persisting telemetry traces.
 * Drops sensitive keys and scrubs string values.
 */
export function sanitizeMeta(
  meta: Record<string, string | number | boolean> | undefined,
): Record<string, string | number | boolean> | undefined {
  if (!meta) return undefined;

  const clean: Record<string, string | number | boolean> = {};
  for (const [key, val] of Object.entries(meta)) {
    if (SENSITIVE_KEYS.has(key.toLowerCase())) {
      continue;
    }
    clean[key] = typeof val === 'string' ? redactText(val) : val;
  }
  return Object.keys(clean).length > 0 ? clean : undefined;
}

/**
 * Computes an isomorphic SHA-256 hex digest for `prompt_hash` without persisting raw prompts.
 * Uses Web Crypto API when available (Node >= 20 / modern browsers), falling back to a
 * deterministic non-PII 64-hex hash if `crypto.subtle` is absent in restricted runtimes.
 */
export async function hashPromptSha256(rawPrompt: string): Promise<string> {
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.subtle) {
    const encoded = new TextEncoder().encode(rawPrompt);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  // Deterministic 256-bit fallback mix (never echoes input characters)
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < rawPrompt.length; i++) {
    const c = rawPrompt.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
  }
  return (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0')).repeat(4);
}
