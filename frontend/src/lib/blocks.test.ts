import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fencedBlocks, isLabId, parseCheck, parseFlow, parseStack } from './blocks.ts';
import { splitLesson } from './lesson.ts';

const require = createRequire(import.meta.url);
// English lives beside the curriculum (backend/curriculum/en); attach it first.
require('../../../backend/curriculum/english').install();
const { modules } = require('../../../backend/curriculum').seedData() as {
  modules: { slug: string; title: Record<'uz' | 'ru' | 'en', string>; content: Record<'uz' | 'ru' | 'en', string> }[];
};

test('parseFlow reads actors, tones and notes', () => {
  const f = parseFlow('title: T\nactors: A, B\n1->2: hi | note\n2=>1: ok\n1x>1: bad');
  assert.deepEqual(f.actors, ['A', 'B']);
  assert.deepEqual(f.steps.map(s => s.tone), ['plain', 'safe', 'attack']);
  assert.equal(f.steps[0].note, 'note');
  assert.throws(() => parseFlow('title: T\nactors: A, B\n1->3: x\n1->2: y'));
});

test('parseStack and parseCheck reject incomplete input', () => {
  assert.equal(parseStack('title: T\na | b | c\nd | e | f').layers.length, 2);
  assert.throws(() => parseStack('title: T\na | b'));
  assert.deepEqual(parseCheck('Q: 1?\nA: yes'), [{ q: '1?', a: 'yes' }]);
  assert.throws(() => parseCheck('Q: 1?'));
});

test('every interactive block in the curriculum parses, with the same blocks in every language', () => {
  const bad: string[] = [];
  // Names double as React keys, and a repeated one would confuse the reader too.
  const unique = (slug: string, lang: string, names: string[]) => {
    if (new Set(names).size !== names.length) bad.push(`${slug} (${lang}): repeated name in a block: ${names.join(', ')}`);
  };
  for (const m of modules) {
    const shape: Record<string, string> = {};
    for (const lang of ['uz', 'ru', 'en'] as const) {
      const blocks = fencedBlocks(m.content[lang]);
      const parts: string[] = [];
      for (const b of blocks) {
        try {
          if (b.kind === 'flow') {
            const f = parseFlow(b.body);
            parts.push(`flow:${f.actors.length}:${f.steps.map(s => `${s.from}${s.tone}${s.to}`).join()}`);
            for (const s of f.steps) if (s.label.length > 42) bad.push(`${m.slug} (${lang}): flow label over 42 chars: "${s.label}"`);
            for (const a of f.actors) if (a.length > 18) bad.push(`${m.slug} (${lang}): actor name over 18 chars: "${a}"`);
            unique(m.slug, lang, f.actors);
          } else if (b.kind === 'stack') {
            const { layers } = parseStack(b.body);
            parts.push(`stack:${layers.length}`);
            unique(m.slug, lang, layers.map(l => l.name));
          } else if (b.kind === 'check') {
            const items = parseCheck(b.body);
            parts.push(`check:${items.length}`);
            unique(m.slug, lang, items.map(c => c.q));
          }
          else {
            const id = b.body.trim();
            if (!isLabId(id)) bad.push(`${m.slug} (${lang}): unknown lab "${id}"`);
            parts.push(`lab:${id}`);
          }
        } catch (e) {
          bad.push(`${m.slug} (${lang}): ${(e as Error).message}`);
        }
      }
      const opened = (m.content[lang].match(/^```/gm) ?? []).length;
      if (opened % 2) bad.push(`${m.slug} (${lang}): unclosed code fence`);
      shape[lang] = parts.join(' ');
    }
    if (shape.uz !== shape.ru) bad.push(`${m.slug}: uz has [${shape.uz}], ru has [${shape.ru}]`);
    if (shape.en !== shape.ru) bad.push(`${m.slug}: en has [${shape.en}], ru has [${shape.ru}]`);
  }
  assert.deepEqual(bad, [], bad.join('\n'));
});

test('deep lessons have matching sections and enough substance in every language', () => {
  const bad: string[] = [];
  for (const m of modules) {
    const uz = splitLesson(m.content.uz, m.title.uz);
    const ru = splitLesson(m.content.ru, m.title.ru);
    const en = splitLesson(m.content.en, m.title.en);
    if (uz.length !== ru.length) bad.push(`${m.slug}: ${uz.length} uz sections, ${ru.length} ru`);
    if (en.length !== ru.length) bad.push(`${m.slug}: ${en.length} en sections, ${ru.length} ru`);
    if (uz.length === 1) continue;
    if (uz.length < 4 || uz.length > 6) bad.push(`${m.slug}: ${uz.length - 1} deep sections, use 3-5`);
    for (const [lang, parts] of [['uz', uz], ['ru', ru], ['en', en]] as const) {
      for (const p of parts) if (!p.title.trim() || !p.body.trim()) bad.push(`${m.slug} (${lang}): empty section`);
      const words = parts.slice(1).map(p => p.body).join(' ').split(/\s+/).length;
      if (words < 180) bad.push(`${m.slug} (${lang}): only ${words} words`);
    }
  }
  assert.deepEqual(bad, [], bad.join('\n'));
});
