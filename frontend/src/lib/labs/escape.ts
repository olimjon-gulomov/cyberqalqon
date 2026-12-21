/** Puzzles and checks for the escape-room lab. All data is fictional and fixed. */

/** Shifts Latin letters by `k` places (negative undoes it); everything else stays. */
export function caesar(s: string, k: number): string {
  const n = ((k % 26) + 26) % 26;
  return s.replace(/[A-Za-z]/g, ch => {
    const base = ch <= 'Z' ? 65 : 97;
    return String.fromCharCode(((ch.charCodeAt(0) - base + n) % 26) + base);
  });
}

/** Room 1: the sticky note is the plain text shifted by 3. */
export const NOTE_PLAIN = 'CODE: THREE EIGHT FIVE ONE';
export const NOTE_SHIFT = 3;
export const NOTE_CIPHER = caesar(NOTE_PLAIN, NOTE_SHIFT);
export const DOOR_CODE = '3851';

/** Room 2: the bank is mybank.example; only one of these hosts belongs to it. */
export const BANK = 'mybank.example';
export const URLS = [
  'https://mybank.example.secure-login.example/signin',
  'https://rnybank.example/signin',
  'https://login.mybank.example/signin',
  'https://my-bank.example/signin',
];

/** Splits a URL so the part that decides who owns it (the last two host labels) stands out. */
export function splitUrl(url: string): { scheme: string; sub: string; domain: string; path: string } {
  const m = /^([a-z]+:\/\/)([^/]+)(.*)$/i.exec(url);
  if (!m) return { scheme: '', sub: '', domain: url, path: '' };
  const labels = m[2].split('.');
  const domain = labels.slice(-2).join('.');
  const sub = labels.length > 2 ? labels.slice(0, -2).join('.') + '.' : '';
  return { scheme: m[1], sub, domain, path: m[3] };
}
export const isRealBank = (url: string) => splitUrl(url).domain === BANK;

/** Room 3: an auth log. One address hammers the admin account. */
export const LOG = [
  '09:14:02 Failed password for aziz from 198.51.100.23',
  '09:14:09 Accepted password for aziz from 198.51.100.23',
  '09:20:41 Failed password for admin from 203.0.113.77',
  '09:20:43 Failed password for admin from 203.0.113.77',
  '09:20:44 Failed password for root from 203.0.113.77',
  '09:20:46 Failed password for admin from 203.0.113.77',
  '09:20:47 Failed password for admin from 203.0.113.77',
  '09:21:30 Accepted password for malika from 10.0.4.12',
  '09:22:05 Failed password for test from 203.0.113.77',
];
export const ipOf = (line: string) => /from (\S+)$/.exec(line)?.[1] ?? '';

/** Failed logins per address, most first. */
export function failuresByIp(lines: string[]): [string, number][] {
  const n = new Map<string, number>();
  for (const l of lines) if (l.includes('Failed')) n.set(ipOf(l), (n.get(ipOf(l)) ?? 0) + 1);
  return Array.from(n).sort((a, b) => b[1] - a[1]);
}
export const isAttacker = (input: string) => input.trim() === failuresByIp(LOG)[0][0];

/** Room 4: a USB stick in the car park. Only one action is safe. */
export const USB_ACTIONS = ['work-pc', 'home-pc', 'it-desk', 'old-laptop'] as const;
export type UsbAction = (typeof USB_ACTIONS)[number];
export const safeUsb = (a: UsbAction) => a === 'it-desk';
