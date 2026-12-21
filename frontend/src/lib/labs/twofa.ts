/**
 * A toy authenticator for the two-factor lab. It behaves like TOTP (a new
 * six-digit code every 30 seconds, derived from a shared secret and the clock)
 * but it is a small hash, not real cryptography: it only has to look and age
 * like the real thing.
 */
export const STEP = 30;

/** The 30-second window a moment in time falls in. */
export const windowOf = (ms: number) => Math.floor(ms / 1000 / STEP);

/** Whole seconds until the current code expires, 1..30. */
export const secondsLeft = (ms: number) => STEP - (Math.floor(ms / 1000) % STEP);

/** The code for one window: deterministic from the secret and the window. */
export function codeAt(secret: string, win: number): string {
  let h = 2166136261;
  for (const ch of `${secret}:${win}`) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  h ^= h >>> 15;
  return String((h >>> 0) % 1_000_000).padStart(6, '0');
}

export type CodeVerdict = 'ok' | 'expired' | 'wrong' | 'format';

/** Checks a typed code at a moment: only the current window counts. */
export function checkCode(secret: string, input: string, ms: number): CodeVerdict {
  const c = input.replace(/\s/g, '');
  if (!/^\d{6}$/.test(c)) return 'format';
  const w = windowOf(ms);
  if (c === codeAt(secret, w)) return 'ok';
  for (let k = 1; k <= 10; k++) if (c === codeAt(secret, w - k)) return 'expired';
  return 'wrong';
}
