import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allShifts, caesar, CYRILLIC, fromBytes, keystream, streamCipher, toBytes, toHex, xorBytes } from './cipher.ts';

test('caesar: shifts letters, wraps, keeps the rest, reverses', () => {
  assert.equal(caesar('abc xyz!', 3), 'DEF ABC!');
  assert.equal(caesar(caesar('KALIT STOL TAGIDA', 7), -7), 'KALIT STOL TAGIDA');
  assert.equal(caesar('ЯБ', 1, CYRILLIC), 'АВ');
  assert.equal(caesar(caesar('КЛЮЧ ПОД СТОЛОМ', 9, CYRILLIC), -9, CYRILLIC), 'КЛЮЧ ПОД СТОЛОМ');
});

test('caesar: brute force lists every key and finds the message', () => {
  const tries = allShifts(caesar('SALOM', 11));
  assert.equal(tries.length, 25);
  assert.equal(tries.find(t => t.key === 11)?.text, 'SALOM');
  assert.equal(allShifts('X', CYRILLIC).length, 31);
});

test('bytes, hex and xor', () => {
  assert.deepEqual(toBytes('Hi'), [0x48, 0x69]);
  assert.deepEqual(toHex([0, 15, 255]), ['00', '0f', 'ff']);
  assert.deepEqual(xorBytes([0b1100, 0xff], [0b1010]), [0b0110, 0xf5]);
  assert.equal(fromBytes(toBytes('Привет')), 'Привет');
  assert.equal(fromBytes([0x01, 0x41]), '·A');
});

test('keystream: deterministic, key-sensitive, and decrypts itself', () => {
  assert.deepEqual(keystream('olma-77', 8), keystream('olma-77', 8));
  assert.notDeepEqual(keystream('olma-77', 8), keystream('olma-78', 8));
  const msg = toBytes('Soat 6 da, bogʻda');
  const c = streamCipher(msg, 'olma-77');
  assert.notDeepEqual(c, msg);
  assert.equal(fromBytes(streamCipher(c, 'olma-77')), 'Soat 6 da, bogʻda');
  assert.notEqual(fromBytes(streamCipher(c, 'olma-78')), 'Soat 6 da, bogʻda');
});
