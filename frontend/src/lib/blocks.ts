/**
 * Interactive blocks inside lesson markdown.
 *
 * Authors write them as fenced code in backend/curriculum/deep/*.js; the
 * Markdown component turns each into a live component. Parsing is pure and
 * lives here so a test can check every block in the curriculum.
 *
 *   ```flow   step-through sequence diagram (who sends what to whom)
 *   ```stack  layers that open one at a time
 *   ```check  self-check questions with hidden answers
 *   ```lab    an interactive lab, by id
 */

export const LAB_IDS = [
  'terminal', 'permissions', 'phishing', 'logs', 'firewall', 'sqli', 'hash', 'password', 'subnet',
  'twofa', 'social', 'attack', 'malware', 'cipher', 'network', 'escape',
] as const;
export type LabId = (typeof LAB_IDS)[number];
export const isLabId = (v: string): v is LabId => (LAB_IDS as readonly string[]).includes(v);

/** plain = normal message, safe = encrypted/verified, attack = hostile. */
export type FlowTone = 'plain' | 'safe' | 'attack';
export interface FlowStep { from: number; to: number; label: string; note: string; tone: FlowTone }
export interface Flow { title: string; actors: string[]; steps: FlowStep[] }
export interface StackLayer { name: string; what: string; detail: string }
export interface Stack { title: string; layers: StackLayer[] }
export interface Check { q: string; a: string }

const TONE: Record<string, FlowTone> = { '->': 'plain', '=>': 'safe', 'x>': 'attack' };
const lines = (src: string) => src.split('\n').map(l => l.trim()).filter(Boolean);

export function parseFlow(src: string): Flow {
  let title = '';
  let actors: string[] = [];
  const steps: FlowStep[] = [];
  for (const line of lines(src)) {
    const head = line.match(/^(title|actors):\s*(.+)$/);
    if (head) {
      if (head[1] === 'title') title = head[2];
      else actors = head[2].split(',').map(a => a.trim()).filter(Boolean);
      continue;
    }
    const m = line.match(/^(\d)\s*(->|=>|x>)\s*(\d)\s*:\s*([^|]+?)\s*(?:\|\s*(.+))?$/);
    if (!m) throw new Error(`flow: cannot read "${line}"`);
    const from = Number(m[1]) - 1;
    const to = Number(m[3]) - 1;
    if (!actors[from] || !actors[to]) throw new Error(`flow: no such actor in "${line}"`);
    steps.push({ from, to, label: m[4], note: m[5] ?? '', tone: TONE[m[2]] });
  }
  if (!title) throw new Error('flow: title is missing');
  if (actors.length < 2 || actors.length > 5) throw new Error('flow: use 2-5 actors');
  if (steps.length < 2) throw new Error('flow: use at least 2 steps');
  return { title, actors, steps };
}

export function parseStack(src: string): Stack {
  let title = '';
  const layers: StackLayer[] = [];
  for (const line of lines(src)) {
    const head = line.match(/^title:\s*(.+)$/);
    if (head) {
      title = head[1];
      continue;
    }
    const [name, what, detail] = line.split('|').map(p => p.trim());
    if (!name || !what || !detail) throw new Error(`stack: expected "name | what | detail" in "${line}"`);
    layers.push({ name, what, detail });
  }
  if (!title) throw new Error('stack: title is missing');
  if (layers.length < 2) throw new Error('stack: use at least 2 layers');
  return { title, layers };
}

export function parseCheck(src: string): Check[] {
  const out: Check[] = [];
  for (const line of lines(src)) {
    const m = line.match(/^(Q|A):\s*(.+)$/);
    if (!m) throw new Error(`check: cannot read "${line}"`);
    if (m[1] === 'Q') out.push({ q: m[2], a: '' });
    else if (!out.length || out[out.length - 1].a) throw new Error(`check: answer without a question "${line}"`);
    else out[out.length - 1].a = m[2];
  }
  if (!out.length || out.some(c => !c.a)) throw new Error('check: every Q needs an A');
  return out;
}

/** All fenced blocks of the four kinds, in order. */
export function fencedBlocks(markdown: string): { kind: 'flow' | 'stack' | 'check' | 'lab'; body: string }[] {
  return Array.from(markdown.matchAll(/^```(flow|stack|check|lab)\n([\s\S]*?)^```/gm)).map(m => ({
    kind: m[1] as 'flow' | 'stack' | 'check' | 'lab',
    body: m[2],
  }));
}
