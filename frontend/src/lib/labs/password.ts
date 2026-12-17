/** Rough password strength, computed in the browser only. Deliberately simple
 *  and explained to the learner: a teaching estimate, not a guarantee. */
export const COMMON = ['123456', 'password', 'qwerty', '111111', 'admin', '12345678', 'qwerty123', 'password1', 'iloveyou', '123123', 'salom123', 'toshkent', 'samarqand', 'parol123'];

export type Weakness = 'common' | 'year' | 'sequence' | 'repeat' | 'short';

export function analyse(pw: string): { bits: number; weak: Weakness[] } {
  const weak: Weakness[] = [];
  const low = pw.toLowerCase();
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/\d/.test(pw)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pw)) pool += 33;
  let length = pw.length;
  const common = COMMON.find(c => low.includes(c));
  if (common) { weak.push('common'); length -= common.length - 1; }
  if (/(19|20)\d\d/.test(pw)) { weak.push('year'); length -= 3; }
  if (/(0123|1234|2345|3456|4567|5678|6789|abcd|qwer|asdf|zxcv)/.test(low)) { weak.push('sequence'); length -= 3; }
  if (/(.)\1\1/.test(pw)) { weak.push('repeat'); length -= 2; }
  if (pw.length > 0 && pw.length < 12) weak.push('short');
  return { bits: pool && length > 0 ? Math.max(1, Math.round(length * Math.log2(pool))) : pw ? 1 : 0, weak };
}

/** Average seconds to guess at a given speed (half the space). */
export const crackSeconds = (bits: number, perSecond: number) => 2 ** (bits - 1) / perSecond;
