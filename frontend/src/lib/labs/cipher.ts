/**
 * Teaching ciphers for the encryption lab. None of this is real security:
 * Caesar falls to 25 guesses and the XOR keystream is a toy that only shows
 * the shape of a stream cipher (message bytes XOR key bytes).
 */

export const LATIN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
/** The Russian alphabet without Ё, so the wheel has 32 even steps. */
export const CYRILLIC = 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';

/** Moves every letter of `alphabet` by `shift` places; other characters stay. */
export function caesar(text: string, shift: number, alphabet = LATIN): string {
  const n = alphabet.length;
  const k = ((shift % n) + n) % n;
  return Array.from(text.toUpperCase(), ch => {
    const i = alphabet.indexOf(ch);
    return i < 0 ? ch : alphabet[(i + k) % n];
  }).join('');
}

/** Every key a brute-forcer would try: 1 … n-1. */
export function allShifts(cipher: string, alphabet = LATIN): { key: number; text: string }[] {
  return Array.from({ length: alphabet.length - 1 }, (_, i) => ({ key: i + 1, text: caesar(cipher, -(i + 1), alphabet) }));
}

export const toBytes = (text: string): number[] => Array.from(new TextEncoder().encode(text));

/** Decodes bytes; anything unprintable shows as a middle dot. */
export function fromBytes(bytes: number[]): string {
  const s = new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(bytes));
  return s.replace(/[\u0000-\u001f\u007f-\u009f\ufffd]/g, '·');
}

export const toHex = (bytes: number[]): string[] => bytes.map(b => b.toString(16).padStart(2, '0'));

/** Byte-by-byte XOR; the key repeats if it is shorter. */
export function xorBytes(data: number[], key: number[]): number[] {
  if (!key.length) return [...data];
  return data.map((b, i) => (b ^ key[i % key.length]) & 0xff);
}

/**
 * A toy keystream: the key text seeds a small xorshift generator, so one
 * changed character gives a completely different stream. Not secure.
 */
export function keystream(key: string, length: number): number[] {
  let h = 0x811c9dc5;
  for (const b of toBytes(key)) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  let x = h || 1;
  const out: number[] = [];
  for (let i = 0; i < length; i++) {
    x ^= x << 13; x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5; x >>>= 0;
    out.push(x & 0xff);
  }
  return out;
}

/** Encrypts or decrypts (the same operation) a text with a key string. */
export const streamCipher = (data: number[], key: string): number[] => xorBytes(data, keystream(key, data.length));
