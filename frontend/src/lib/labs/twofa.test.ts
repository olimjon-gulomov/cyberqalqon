import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkCode, codeAt, secondsLeft, windowOf } from './twofa.ts';

test('twofa: codes are six digits, stable per window and change between windows', () => {
  const a = codeAt('secret', 100);
  assert.match(a, /^\d{6}$/);
  assert.equal(codeAt('secret', 100), a);
  const seen = new Set(Array.from({ length: 50 }, (_, i) => codeAt('secret', i)));
  assert.ok(seen.size > 45);
  assert.notEqual(codeAt('other', 100), a);
});

test('twofa: windows and the countdown', () => {
  assert.equal(windowOf(0), 0);
  assert.equal(windowOf(29_999), 0);
  assert.equal(windowOf(30_000), 1);
  assert.equal(secondsLeft(0), 30);
  assert.equal(secondsLeft(29_500), 1);
});

test('twofa: only the current code is accepted, an old one is expired', () => {
  const now = 1_000_000_000;
  const w = windowOf(now);
  assert.equal(checkCode('s', codeAt('s', w), now), 'ok');
  assert.equal(checkCode('s', codeAt('s', w).replace(/^(\d{3})/, '$1 '), now), 'ok');
  assert.equal(checkCode('s', codeAt('s', w - 1), now), 'expired');
  assert.equal(checkCode('s', '12a456', now), 'format');
  const wrong = ['000000', '111111', '222222'].find(c => checkCode('s', c, now) !== 'ok' && checkCode('s', c, now) !== 'expired');
  assert.equal(checkCode('s', wrong!, now), 'wrong');
});
