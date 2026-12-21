import { test } from 'node:test';
import assert from 'node:assert/strict';
import { caesar, DOOR_CODE, failuresByIp, isAttacker, isRealBank, NOTE_CIPHER, NOTE_PLAIN, NOTE_SHIFT, safeUsb, splitUrl, URLS } from './escape.ts';

test('escape: the Caesar note decodes to the door code', () => {
  assert.equal(NOTE_CIPHER, 'FRGH: WKUHH HLJKW ILYH RQH');
  assert.equal(caesar(NOTE_CIPHER, -NOTE_SHIFT), NOTE_PLAIN);
  assert.equal(caesar('xyz', 3), 'abc');
  assert.equal(caesar('abc', 29), 'def');
  assert.equal(DOOR_CODE, '3851');
});

test('escape: only the real bank domain passes', () => {
  assert.deepEqual(URLS.filter(isRealBank), ['https://login.mybank.example/signin']);
  assert.deepEqual(splitUrl(URLS[0]), { scheme: 'https://', sub: 'mybank.example.', domain: 'secure-login.example', path: '/signin' });
  assert.equal(splitUrl('https://rnybank.example/x').sub, '');
});

test('escape: the attacker is the address with the most failures', () => {
  assert.deepEqual(failuresByIp(['a Failed x from 1.1.1.1', 'b Accepted x from 2.2.2.2']), [['1.1.1.1', 1]]);
  assert.equal(isAttacker(' 203.0.113.77 '), true);
  assert.equal(isAttacker('198.51.100.23'), false);
  assert.equal(safeUsb('it-desk'), true);
  assert.equal(safeUsb('old-laptop'), false);
});
