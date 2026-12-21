#!/usr/bin/env node
/**
 * Lists the curriculum text that has no English yet, for translation.
 *
 *   node scripts/i18n-extract.js            # summary: how much is missing, per file
 *   node scripts/i18n-extract.js --out DIR  # also writes DIR/<file>-<n>.json chunks
 *   node scripts/i18n-extract.js --check    # exit 1 if anything is missing
 *
 * Each chunk is `[{ id, uz, ru }]`. A translation goes in
 * curriculum/en/<any name>.txt as `=== <id>` header lines, each followed by
 * its English (see english.js). Check one with scripts/i18n-verify.js.
 */
const fs = require('fs');
const path = require('path');
const { pairsOf, curriculumFiles, idOf, dictionary } = require('../curriculum/english');

const args = process.argv.slice(2);
const outDir = args.includes('--out') ? path.resolve(args[args.indexOf('--out') + 1]) : null;
const CHUNK = 28_000; // characters of Uzbek per chunk

const have = new Set(dictionary().keys());

const seen = new Set();
const perFile = new Map();
let total = 0;
let chars = 0;
for (const file of curriculumFiles()) {
  const rel = path.relative(path.join(__dirname, '..', 'curriculum'), file).replace(/\.js$/, '').replace(/[\\/]/g, '-');
  const todo = [];
  for (const { uz, ru } of pairsOf(require(file))) {
    const list = typeof uz === 'string' ? [[uz, ru]] : Array.isArray(uz) ? uz.map((s, i) => [s, ru?.[i]]) : [];
    for (const [u, r] of list) {
      if (typeof u !== 'string' || !u.trim()) continue;
      const id = idOf(u);
      if (have.has(id) || seen.has(id)) continue;
      seen.add(id);
      todo.push({ id, uz: u, ru: typeof r === 'string' ? r : '' });
    }
  }
  if (todo.length) perFile.set(rel, todo);
}

for (const [rel, todo] of perFile) {
  const size = todo.reduce((n, e) => n + e.uz.length, 0);
  total += todo.length;
  chars += size;
  console.log(`${rel.padEnd(28)} ${String(todo.length).padStart(5)} strings ${String(size).padStart(7)} chars`);
  if (!outDir) continue;
  fs.mkdirSync(outDir, { recursive: true });
  let part = [];
  let n = 0;
  let len = 0;
  const flush = () => {
    if (!part.length) return;
    n++;
    fs.writeFileSync(path.join(outDir, `${rel}-${n}.json`), JSON.stringify(part, null, 1));
    part = [];
    len = 0;
  };
  for (const e of todo) {
    if (len + e.uz.length > CHUNK) flush();
    part.push(e);
    len += e.uz.length;
  }
  flush();
}
console.log(`\nmissing English: ${total} strings, ${chars} characters`);
if (args.includes('--check') && total) process.exit(1);
