#!/usr/bin/env node
/**
 * Checks an English translation file against the chunk it translates.
 *
 *   node scripts/i18n-verify.js <chunk.json> <translation.txt>
 *
 * The chunk is `[{ id, uz, ru }]` from i18n-extract.js; the translation uses
 * the `=== <id>` format of curriculum/en/*.txt. Errors (exit 1) are things
 * that break the site or lose content: a missing or unknown id, a different
 * set of headings, fenced blocks, diagram steps, questions or table rows, a
 * changed lab id or placeholder. Warnings are worth a second look.
 */
const fs = require('fs');
const { parseEntries } = require('../curriculum/english');

const [chunkPath, txtPath] = process.argv.slice(2);
if (!chunkPath || !txtPath) {
  console.error('usage: node scripts/i18n-verify.js <chunk.json> <translation.txt>');
  process.exit(2);
}

const chunk = JSON.parse(fs.readFileSync(chunkPath, 'utf8'));
const en = parseEntries(fs.readFileSync(txtPath, 'utf8'));
const errors = [];
const warnings = [];

const CYR = /[\u0400-\u04FF]/g;
const UZ_LETTERS = /[ʻʼ‘’](?=[a-z])|oʻ|gʻ/gi;
const count = (s, re) => (s.match(re) ?? []).length;

/** Fenced blocks in order: { lang, body }. */
function fences(s) {
  const out = [];
  const re = /^```([a-z-]*)[^\n]*\n([\s\S]*?)^```/gm;
  let m;
  while ((m = re.exec(s))) out.push({ lang: m[1], body: m[2] });
  return out;
}
const outside = s => s.replace(/^```[\s\S]*?^```/gm, '');
const headings = s => outside(s).split('\n').filter(l => /^#{1,6} /.test(l)).map(l => l.match(/^#+/)[0].length).join(',');
const tableRows = s => outside(s).split('\n').filter(l => /^\s*\|/.test(l)).length;
const listItems = s => outside(s).split('\n').filter(l => /^\s*([-*]|\d+\.) /.test(l)).length;
const placeholders = s => [...s.matchAll(/\{[a-zA-Z_][a-zA-Z0-9_]*\}|\$\{[^}]+\}|%[sd]/g)].map(m => m[0]).sort().join(' ');

function flowShape(body, where) {
  const lines = body.split('\n').map(l => l.trim()).filter(Boolean);
  const actorsLine = lines.find(l => l.startsWith('actors:'));
  const actors = actorsLine ? actorsLine.slice(7).split(',').map(a => a.trim()) : [];
  const steps = lines.filter(l => /^\d+\s*(->|=>|x>)\s*\d+\s*:/.test(l));
  if (where) {
    for (const a of actors) if (a.length > 18) errors.push(`${where}: flow actor over 18 characters: "${a}"`);
    for (const s of steps) {
      const label = s.replace(/^\d+\s*(->|=>|x>)\s*\d+\s*:/, '').split('|')[0].trim();
      if (label.length > 42) errors.push(`${where}: flow label over 42 characters: "${label}"`);
    }
    if (!lines.some(l => l.startsWith('title:'))) errors.push(`${where}: flow lost its "title:" line`);
  }
  return `${actors.length}:${steps.map(s => s.match(/^(\d+)\s*(->|=>|x>)\s*(\d+)/).slice(1).join('')).join(',')}`;
}
function blockShape(f, where) {
  const lines = f.body.split('\n').filter(l => l.trim());
  switch (f.lang) {
    case 'flow': return `flow:${flowShape(f.body, where)}`;
    case 'stack': {
      const rows = lines.filter(l => !l.trim().startsWith('title:'));
      if (where) for (const r of rows) if (r.split('|').length !== 3) errors.push(`${where}: stack row needs exactly "name | what | detail": "${r.trim()}"`);
      return `stack:${rows.length}`;
    }
    case 'check': return `check:${lines.filter(l => /^Q:/.test(l.trim())).length}/${lines.filter(l => /^A:/.test(l.trim())).length}`;
    case 'lab': return `lab:${f.body.trim()}`;
    default: return `${f.lang || 'plain'}:${f.body.split('\n').length}`;
  }
}

const ids = new Set(chunk.map(e => e.id));
for (const id of en.keys()) if (!ids.has(id)) errors.push(`unknown id ${id} (not in this chunk)`);

for (const { id, uz, ru } of chunk) {
  const text = en.get(id);
  if (text === undefined) { errors.push(`${id}: missing`); continue; }
  if (!text.trim()) { errors.push(`${id}: empty`); continue; }
  const src = ru || uz;
  const where = id;

  if (headings(uz) !== headings(text)) errors.push(`${where}: headings differ (uz ${headings(uz) || 'none'} / en ${headings(text) || 'none'})`);
  const fu = fences(uz);
  const fe = fences(text);
  const shapeU = fu.map(f => blockShape(f)).join(' ');
  const shapeE = fe.map(f => blockShape(f, where)).join(' ');
  if (shapeU !== shapeE) errors.push(`${where}: fenced blocks differ\n    uz: ${shapeU || 'none'}\n    en: ${shapeE || 'none'}`);
  if (count(uz, /^```/gm) !== count(text, /^```/gm)) errors.push(`${where}: number of \`\`\` fence lines differs`);
  if (tableRows(uz) !== tableRows(text)) errors.push(`${where}: table rows differ (${tableRows(uz)} / ${tableRows(text)})`);
  if (placeholders(uz) !== placeholders(text)) errors.push(`${where}: placeholders differ ("${placeholders(uz)}" / "${placeholders(text)}")`);

  const cyr = count(text, CYR);
  if (cyr > count(uz, CYR)) errors.push(`${where}: Cyrillic left in the English (${cyr} letters)`);
  if (count(text, UZ_LETTERS) > count(src, UZ_LETTERS) + 2) errors.push(`${where}: looks like Uzbek is left in: "${text.slice(0, 80)}"`);
  if (Math.abs(listItems(uz) - listItems(text)) > 0) warnings.push(`${where}: list items ${listItems(uz)} / ${listItems(text)}`);
  if (/—/.test(text)) warnings.push(`${where}: long dash; the style is short sentences, a colon or a comma`);
  const ratio = text.length / Math.max(src.length, 1);
  if (src.length > 40 && (ratio < 0.5 || ratio > 1.8)) warnings.push(`${where}: length ${text.length} vs ${src.length} (ratio ${ratio.toFixed(2)})`);
}

for (const w of warnings) console.log(`warning  ${w}`);
for (const e of errors) console.log(`ERROR    ${e}`);
console.log(`\n${chunk.length} entries, ${en.size} translated, ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
