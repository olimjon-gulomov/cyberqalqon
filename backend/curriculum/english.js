/**
 * English for the curriculum, kept beside it rather than inside it.
 *
 * Lessons are authored in Uzbek and Russian (`{ uz, ru }` pairs and
 * `foo_uz` / `foo_ru` fields). English lives in curriculum/en/*.json as
 * `{ "<id>": "<English text>" }`, where the id is a hash of the Uzbek text it
 * translates. `install()` walks every curriculum export once at boot and adds
 * `en` (or `foo_en`) next to each pair, so the rest of the backend reads
 * `x[lang]` / `x_${lang}` the same way for all three languages.
 *
 * A pair with no English yet falls back to the Russian text, so nothing ever
 * renders empty. Editing the Uzbek of a pair changes its id: the English is
 * then reported missing by `npm run i18n:check` until it is translated again.
 * `scripts/i18n-extract.js` lists exactly those pairs for translation.
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const EN_DIR = path.join(__dirname, 'en');

const idOf = uz => crypto.createHash('sha1').update(uz).digest('hex').slice(0, 16);

/**
 * curriculum/en/*.txt: entries separated by header lines `=== <id>`, each
 * entry's text running to the next header. Plain text keeps long markdown
 * readable and diffable, with nothing to escape.
 */
const HEADER = /^=== ([0-9a-f]{16})[ \t]*$/;
function parseEntries(source) {
  const out = new Map();
  let id = null;
  let lines = [];
  const flush = () => {
    if (id !== null) out.set(id, lines.join('\n').trim());
  };
  for (const line of source.split(/\r?\n/)) {
    const m = HEADER.exec(line);
    if (m) {
      flush();
      id = m[1];
      lines = [];
    } else if (id !== null) {
      lines.push(line);
    }
  }
  flush();
  return out;
}

let english = null;
function dictionary() {
  if (english) return english;
  english = new Map();
  if (!fs.existsSync(EN_DIR)) return english;
  for (const file of fs.readdirSync(EN_DIR).filter(f => f.endsWith('.txt')).sort()) {
    for (const [id, text] of parseEntries(fs.readFileSync(path.join(EN_DIR, file), 'utf8'))) {
      if (text) english.set(id, text);
    }
  }
  return english;
}

/** The source's own leading and trailing whitespace, around the English. */
const reframe = (uz, en) => `${/^\s*/.exec(uz)[0]}${en}${/\s*$/.exec(uz)[0]}`;

const missing = new Map();

/** English for one Uzbek/Russian pair of strings, or the Russian if none. */
function translate(uz, ru) {
  if (typeof uz !== 'string') return ru;
  const id = idOf(uz);
  const en = dictionary().get(id);
  if (en !== undefined) return reframe(uz, en);
  if (uz.trim()) missing.set(id, { uz, ru });
  return ru;
}

const isPlain = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const strings = a => Array.isArray(a) && a.every(s => typeof s === 'string');

/**
 * Every place in `root` that holds a translatable pair, in a stable order:
 * `{ owner, key, uz, ru }` where `owner[key]` is where the English goes.
 * Arrays of strings are expanded element by element.
 */
function pairsOf(root) {
  const out = [];
  const seen = new Set();
  const visit = v => {
    if (v === null || typeof v !== 'object' || seen.has(v)) return;
    seen.add(v);
    if (isPlain(v)) {
      if ('uz' in v && 'ru' in v) out.push({ owner: v, key: 'en', uz: v.uz, ru: v.ru });
      for (const k of Object.keys(v)) {
        if (!k.endsWith('_uz')) continue;
        const base = k.slice(0, -3);
        if (`${base}_ru` in v) out.push({ owner: v, key: `${base}_en`, uz: v[k], ru: v[`${base}_ru`] });
      }
    }
    for (const child of Object.values(v)) visit(child);
  };
  visit(root);
  return out;
}

/** Adds English beside every pair in `root` that does not have it yet. */
function addEnglish(root) {
  for (const { owner, key, uz, ru } of pairsOf(root)) {
    if (key in owner) continue;
    if (typeof uz === 'string') owner[key] = translate(uz, ru);
    else if (strings(uz) && strings(ru)) owner[key] = uz.map((s, i) => translate(s, ru[i]));
  }
  return root;
}

/** Every curriculum file, top level and deep/, as absolute paths. */
function curriculumFiles() {
  const top = fs.readdirSync(__dirname)
    .filter(f => f.endsWith('.js') && f !== 'english.js')
    .map(f => path.join(__dirname, f));
  const deepDir = path.join(__dirname, 'deep');
  const deep = fs.readdirSync(deepDir).filter(f => f.endsWith('.js')).map(f => path.join(deepDir, f));
  return [...top, ...deep];
}

let installed = false;
/**
 * Loads every curriculum file and gives each pair its English, in place.
 * Run once, first thing at boot, before anything copies curriculum objects.
 */
function install() {
  if (installed) return;
  installed = true;
  for (const file of curriculumFiles()) addEnglish(require(file));
}

module.exports = { install, addEnglish, pairsOf, curriculumFiles, idOf, parseEntries, dictionary, missing, EN_DIR };
