/**
 * The smallest SQL evaluator that makes the injection lab honest: it really
 * parses the WHERE clause built from the learner's input and runs it against
 * two pretend rows, including syntax errors. It knows strings, names, =, AND,
 * OR, parentheses and -- comments, and nothing else.
 */
export interface Row { name: string; pass: string }
export const USERS: Row[] = [
  { name: 'admin', pass: 'S7!kQ2' },
  { name: 'aziza', pass: 'olma-kitob' },
];

export const unsafeSql = (name: string, pass: string) => `SELECT * FROM users WHERE name = '${name}' AND pass = '${pass}'`;

type Tok = { t: 'str' | 'num' | 'id' | 'op'; v: string };

function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (src.startsWith('--', i) || c === '#') break;
    if (c === "'") {
      let v = '';
      i++;
      for (;;) {
        if (i >= src.length) throw new Error('unterminated string');
        if (src[i] === "'" && src[i + 1] === "'") { v += "'"; i += 2; continue; }
        if (src[i] === "'") { i++; break; }
        v += src[i++];
      }
      out.push({ t: 'str', v });
      continue;
    }
    const word = src.slice(i).match(/^[A-Za-z_]\w*|^\d+/);
    if (word) { out.push({ t: /\d/.test(word[0][0]) ? 'num' : 'id', v: word[0] }); i += word[0].length; continue; }
    if ('=()'.includes(c)) { out.push({ t: 'op', v: c }); i++; continue; }
    throw new Error(`syntax error near "${c}"`);
  }
  return out;
}

function evaluate(tokens: Tok[], row: Row): boolean {
  let i = 0;
  const peek = () => tokens[i];
  const isWord = (w: string) => peek()?.t === 'id' && peek().v.toUpperCase() === w;
  const near = () => new Error(`syntax error near "${peek()?.v ?? 'end'}"`);
  const value = (): string => {
    const k = tokens[i++];
    if (!k) throw new Error('syntax error at end');
    if (k.t === 'str' || k.t === 'num') return k.v;
    if (k.t === 'id' && k.v in row) return row[k.v as keyof Row];
    i--;
    throw near();
  };
  const atom = (): boolean => {
    if (peek()?.v === '(' && peek().t === 'op') {
      i++;
      const v = or();
      if (tokens[i]?.v !== ')') throw near();
      i++;
      return v;
    }
    const left = value();
    if (peek()?.v !== '=') return left !== '0' && left !== '' && /^\d+$/.test(left);
    i++;
    return left === value();
  };
  const and = (): boolean => {
    let v = atom();
    while (isWord('AND')) { i++; const r = atom(); v = v && r; }
    return v;
  };
  function or(): boolean {
    let v = and();
    while (isWord('OR')) { i++; const r = and(); v = v || r; }
    return v;
  }
  const v = or();
  if (i < tokens.length) throw near();
  return v;
}

export type LoginResult = { kind: 'in'; user: string } | { kind: 'denied' } | { kind: 'error'; message: string };

/** String concatenation: the input becomes part of the SQL. */
export function loginUnsafe(name: string, pass: string): LoginResult {
  try {
    const where = tokenize(unsafeSql(name, pass).replace(/^SELECT \* FROM users WHERE /, ''));
    const hit = USERS.filter(r => evaluate(where, r));
    return hit.length ? { kind: 'in', user: hit[0].name } : { kind: 'denied' };
  } catch (e) {
    return { kind: 'error', message: (e as Error).message };
  }
}

/** Parameters: the input is only ever compared as a value. */
export function loginSafe(name: string, pass: string): LoginResult {
  const hit = USERS.find(r => r.name === name && r.pass === pass);
  return hit ? { kind: 'in', user: hit.name } : { kind: 'denied' };
}
