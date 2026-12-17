import { safeStorage } from '../safeStorage.ts';
import { isLabId, type LabId } from '../blocks.ts';

/** Solved labs are remembered in this browser only: labs check themselves in
 *  the page, so they give no XP and the server is not told. */
const KEY = 'cq_labs';

export function solvedLabs(): LabId[] {
  try {
    const v = JSON.parse(safeStorage.get(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter(x => typeof x === 'string' && isLabId(x)) : [];
  } catch {
    return [];
  }
}
export function markLabSolved(id: LabId) {
  const all = new Set([...solvedLabs(), id]);
  safeStorage.set(KEY, JSON.stringify(Array.from(all)));
}
