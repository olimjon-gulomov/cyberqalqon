import { pick, type Lang } from '../i18n.ts';
/**
 * A small pretend shell for the terminal lab. Pure: `run` takes a state and a
 * line and returns output plus the next state. Nothing touches a real system.
 */
export interface FsFile { mode: string; text: string }
/** Absolute path → file. Directories exist because files live in them. */
export interface ShellState { cwd: string; files: Record<string, FsFile> }
export interface ShellResult { out: string; ok: boolean; state: ShellState; clear?: boolean }

const HOME = '/home/student';

const AUTH_LOG = [
  'Mar 12 02:10:41 web1 sshd[811]: Accepted publickey for deploy from 10.0.0.12 port 50112',
  'Mar 12 02:13:02 web1 sshd[902]: Failed password for root from 203.0.113.45 port 41022',
  'Mar 12 02:13:04 web1 sshd[902]: Failed password for root from 203.0.113.45 port 41022',
  'Mar 12 02:13:07 web1 sshd[905]: Failed password for admin from 203.0.113.45 port 41030',
  'Mar 12 02:13:09 web1 sshd[905]: Failed password for admin from 203.0.113.45 port 41030',
  'Mar 12 02:13:12 web1 sshd[909]: Failed password for backup from 203.0.113.45 port 41044',
  'Mar 12 08:01:55 web1 sshd[1204]: Failed password for aziz from 10.0.0.31 port 52210',
  'Mar 12 08:02:03 web1 sshd[1204]: Accepted password for aziz from 10.0.0.31 port 52210',
].join('\n');

export function initialShell(lang: Lang): ShellState {
  const t = pick(lang);
  const todo = t(
    'Bugungi ishlar:\n1. Shu papkadagi yashirin faylni topish\n2. /var/log/auth.log ni tekshirish\n3. .ssh/id_rsa huquqlarini yopish',
    'Что сделать сегодня:\n1. Найти скрытый файл в этой папке\n2. Проверить /var/log/auth.log\n3. Закрыть права на .ssh/id_rsa',
    'To do today:\n1. Find the hidden file in this folder\n2. Check /var/log/auth.log\n3. Lock down the permissions on .ssh/id_rsa',
  );
  const note = t('Yashirin fayllar nuqta bilan boshlanadi. Meni topdingiz!', 'Скрытые файлы начинаются с точки. Вы нашли меня!', 'Hidden files start with a dot. You found me!');
  return {
    cwd: HOME,
    files: {
      [`${HOME}/todo.txt`]: { mode: '644', text: todo },
      [`${HOME}/.hidden_note`]: { mode: '644', text: note },
      [`${HOME}/docs/policy.txt`]: { mode: '644', text: 'MFA: on\nBackup: daily\nSSH: keys only' },
      [`${HOME}/.ssh/id_rsa`]: { mode: '644', text: '-----BEGIN DEMO KEY-----\n(demo)\n-----END DEMO KEY-----' },
      '/var/log/auth.log': { mode: '640', text: AUTH_LOG },
      '/etc/hostname': { mode: '644', text: 'web1' },
    },
  };
}

export function resolve(cwd: string, path: string): string {
  const full = path === '~' || path.startsWith('~/') ? HOME + path.slice(1) : path.startsWith('/') ? path : `${cwd}/${path}`;
  const out: string[] = [];
  for (const p of full.split('/')) {
    if (!p || p === '.') continue;
    if (p === '..') out.pop();
    else out.push(p);
  }
  return '/' + out.join('/');
}

const isDir = (s: ShellState, p: string) => p === '/' || Object.keys(s.files).some(f => f.startsWith(p + '/'));

function children(s: ShellState, dir: string): { name: string; dir: boolean; path: string }[] {
  const prefix = dir === '/' ? '/' : dir + '/';
  const seen = new Map<string, { name: string; dir: boolean; path: string }>();
  for (const f of Object.keys(s.files)) {
    if (!f.startsWith(prefix)) continue;
    const rest = f.slice(prefix.length).split('/');
    if (!seen.has(rest[0])) seen.set(rest[0], { name: rest[0], dir: rest.length > 1, path: prefix + rest[0] });
  }
  return Array.from(seen.values()).sort((a, b) => a.name.localeCompare(b.name));
}

/** 640 → "rw-r-----" */
export function modeString(mode: string): string {
  return mode.slice(-3).split('').map(d => {
    const n = Number(d);
    return (n & 4 ? 'r' : '-') + (n & 2 ? 'w' : '-') + (n & 1 ? 'x' : '-');
  }).join('');
}

/** Splits on spaces, keeping quoted parts together. */
function words(line: string): string[] {
  return Array.from(line.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)).map(m => m[1] ?? m[2] ?? m[3]);
}

function splitPipes(line: string): string[] {
  const out: string[] = [];
  let quote = '';
  let cur = '';
  for (const ch of line) {
    if (quote) { if (ch === quote) quote = ''; }
    else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '|') { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  return [...out, cur];
}

export const COMMANDS = ['help', 'pwd', 'ls', 'cd', 'cat', 'head', 'tail', 'grep', 'find', 'wc', 'sort', 'uniq', 'chmod', 'whoami', 'echo', 'clear'];

class Fail extends Error {}

function exec(s: ShellState, cmdline: string, stdin: string | null): { out: string; state: ShellState; clear?: boolean } {
  const [cmd, ...rest] = words(cmdline.trim());
  const flags = rest.filter(a => /^-[a-zA-Z]/.test(a)).join('').replace(/-/g, '');
  const args = rest.filter(a => !/^-/.test(a));
  const read = (name: string): string => {
    const p = resolve(s.cwd, name);
    if (s.files[p]) return s.files[p].text;
    throw new Fail(`${cmd}: ${name}: ${isDir(s, p) ? 'Is a directory' : 'No such file or directory'}`);
  };
  const input = (name?: string) => {
    if (name) return read(name);
    if (stdin !== null) return stdin;
    throw new Fail(`${cmd}: file?`);
  };
  switch (cmd) {
    case 'help': return { out: COMMANDS.join('  '), state: s };
    case 'pwd': return { out: s.cwd, state: s };
    case 'whoami': return { out: 'student', state: s };
    case 'echo': return { out: rest.join(' '), state: s };
    case 'clear': return { out: '', state: s, clear: true };
    case 'cd': {
      const p = resolve(s.cwd, args[0] ?? '~');
      if (!isDir(s, p)) throw new Fail(`cd: ${args[0]}: ${s.files[p] ? 'Not a directory' : 'No such file or directory'}`);
      return { out: '', state: { ...s, cwd: p } };
    }
    case 'ls': {
      const p = resolve(s.cwd, args[0] ?? '.');
      const one = s.files[p] ? [{ name: args[0], dir: false, path: p }] : null;
      if (!one && !isDir(s, p)) throw new Fail(`ls: ${args[0]}: No such file or directory`);
      const list = (one ?? children(s, p)).filter(c => flags.includes('a') || !c.name.startsWith('.') || one);
      if (!flags.includes('l')) return { out: list.map(c => c.name + (c.dir ? '/' : '')).join('  '), state: s };
      return {
        out: list.map(c => {
          const f = s.files[c.path];
          const mode = c.dir ? 'drwxr-xr-x' : '-' + modeString(f.mode);
          return `${mode} student student ${String(f?.text.length ?? 4096).padStart(5)} ${c.name}${c.dir ? '/' : ''}`;
        }).join('\n'),
        state: s,
      };
    }
    case 'cat': return { out: args.length ? args.map(read).join('\n') : input(), state: s };
    case 'head':
    case 'tail': {
      const n = Number(rest.join(' ').match(/-n?\s*(\d+)/)?.[1] ?? 10);
      const file = args.find(a => !/^\d+$/.test(a));
      const ls = input(file).split('\n');
      return { out: (cmd === 'head' ? ls.slice(0, n) : ls.slice(-n)).join('\n'), state: s };
    }
    case 'grep': {
      if (!args[0]) throw new Fail('grep: pattern?');
      const pat = flags.includes('i') ? args[0].toLowerCase() : args[0];
      const hit = input(args[1]).split('\n').filter(l => (flags.includes('i') ? l.toLowerCase() : l).includes(pat) !== flags.includes('v'));
      return { out: flags.includes('c') ? String(hit.length) : hit.join('\n'), state: s };
    }
    case 'wc': {
      const text = input(args[0]);
      return { out: flags.includes('l') ? String(text ? text.split('\n').length : 0) : `${text.split('\n').length} ${text.split(/\s+/).filter(Boolean).length} ${text.length}`, state: s };
    }
    case 'sort': return { out: input(args[0]).split('\n').sort((a, b) => (flags.includes('n') ? parseFloat(a) - parseFloat(b) : a.localeCompare(b)) * (flags.includes('r') ? -1 : 1)).join('\n'), state: s };
    case 'uniq': {
      const out: [number, string][] = [];
      for (const l of input(args[0]).split('\n')) {
        if (out.length && out[out.length - 1][1] === l) out[out.length - 1][0] += 1;
        else out.push([1, l]);
      }
      return { out: out.map(([n, l]) => (flags.includes('c') ? `${String(n).padStart(4)} ${l}` : l)).join('\n'), state: s };
    }
    case 'find': {
      const name = rest[rest.indexOf('-name') + 1];
      const start = resolve(s.cwd, args[0] && rest[0] === args[0] ? args[0] : '.');
      const re = rest.includes('-name') ? new RegExp(`^${name.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`) : /./;
      return { out: Object.keys(s.files).filter(f => (start === '/' || f.startsWith(start + '/')) && re.test(f.split('/').pop()!)).join('\n'), state: s };
    }
    case 'chmod': {
      const [mode, file] = args;
      if (!/^[0-7]{3}$/.test(mode ?? '')) throw new Fail('chmod: 600, 644, 755...');
      const p = resolve(s.cwd, file ?? '');
      if (!s.files[p]) throw new Fail(`chmod: ${file ?? ''}: No such file or directory`);
      return { out: '', state: { ...s, files: { ...s.files, [p]: { ...s.files[p], mode } } } };
    }
    default: throw new Fail(`${cmd}: command not found (help)`);
  }
}

export function run(state: ShellState, line: string): ShellResult {
  if (!line.trim()) return { out: '', ok: true, state };
  let s = state;
  let stdin: string | null = null;
  try {
    for (const part of splitPipes(line)) {
      const r = exec(s, part, stdin);
      if (r.clear) return { out: '', ok: true, state: s, clear: true };
      s = r.state;
      stdin = r.out;
    }
    return { out: stdin ?? '', ok: true, state: s };
  } catch (e) {
    if (e instanceof Fail) return { out: e.message, ok: false, state };
    throw e;
  }
}

export type Mission = 'list' | 'hidden' | 'log' | 'chmod';
/** Which missions a command just completed. */
export function missionsDone(line: string, r: ShellResult): Mission[] {
  if (!r.ok) return [];
  const done: Mission[] = [];
  if (/^ls\b/.test(line.trim())) done.push('list');
  if (/^cat\b/.test(line.trim()) && r.out === r.state.files[`${HOME}/.hidden_note`].text) done.push('hidden');
  if (/grep/.test(line) && (r.out.includes('Failed password') || r.out.trim() === '6')) done.push('log');
  if (r.state.files[`${HOME}/.ssh/id_rsa`].mode === '600') done.push('chmod');
  return done;
}
