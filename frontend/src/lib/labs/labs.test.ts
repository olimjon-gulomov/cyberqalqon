import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialShell, missionsDone, modeString, resolve, run } from './shell.ts';
import { loginSafe, loginUnsafe } from './sql.ts';
import { decide, parseIp, subnet, type Rule } from './net.ts';
import { analyse, weakSpots } from './password.ts';

test('shell: navigation, hidden files, pipes and errors', () => {
  let s = initialShell('ru');
  assert.equal(run(s, 'ls').out, 'docs/  todo.txt');
  assert.match(run(s, 'ls -la').out, /\.hidden_note/);
  s = run(s, 'cd docs').state;
  assert.equal(s.cwd, '/home/student/docs');
  assert.equal(run(s, 'cat ../.hidden_note').ok, true);
  assert.equal(run(s, 'grep "Failed password" /var/log/auth.log | wc -l').out, '6');
  assert.equal(run(s, 'grep -c Failed /var/log/auth.log').out, '6');
  assert.equal(run(s, 'cat nope').ok, false);
  assert.equal(run(s, 'rm -rf /').ok, false);
  assert.equal(run(s, 'find / -name "*.log"').out, '/var/log/auth.log');
  assert.equal(run(s, 'tail -n 1 /var/log/auth.log').out.includes('aziz'), true);
  assert.equal(resolve('/a/b', '../../..'), '/');
});

test('shell: missions complete on the right commands', () => {
  const s = initialShell('uz');
  assert.deepEqual(missionsDone('ls', run(s, 'ls')), ['list']);
  assert.deepEqual(missionsDone('cat .hidden_note', run(s, 'cat .hidden_note')), ['hidden']);
  assert.deepEqual(missionsDone('cat todo.txt', run(s, 'cat todo.txt')), []);
  assert.deepEqual(missionsDone('chmod 600 .ssh/id_rsa', run(s, 'chmod 600 .ssh/id_rsa')), ['chmod']);
  assert.equal(modeString('640'), 'rw-r-----');
});

test('sql: injection works on concatenated SQL and not on parameters', () => {
  assert.deepEqual(loginUnsafe('aziza', 'olma-kitob'), { kind: 'in', user: 'aziza' });
  assert.deepEqual(loginUnsafe('admin', 'x'), { kind: 'denied' });
  assert.deepEqual(loginUnsafe("admin' --", ''), { kind: 'in', user: 'admin' });
  assert.equal(loginUnsafe('x', "' OR '1'='1").kind, 'in');
  assert.equal(loginUnsafe("o'zbek", 'x').kind, 'error');
  assert.equal(loginSafe("admin' --", '').kind, 'denied');
  assert.equal(loginSafe('x', "' OR '1'='1").kind, 'denied');
});

test('subnet arithmetic', () => {
  const s = subnet(parseIp('192.168.10.77')!, 26);
  assert.deepEqual([s.network, s.broadcast, s.first, s.last, s.hosts, s.mask], ['192.168.10.64', '192.168.10.127', '192.168.10.65', '192.168.10.126', 62, '255.255.255.192']);
  assert.equal(subnet(parseIp('10.0.0.1')!, 32).hosts, 1);
  assert.equal(subnet(parseIp('10.0.0.1')!, 0).mask, '0.0.0.0');
  assert.equal(parseIp('300.1.1.1'), null);
});

test('firewall: first match wins, default deny', () => {
  const allowWeb: Rule = { id: 'web', action: 'allow', from: 'any', port: 443 };
  const denyAll: Rule = { id: 'deny', action: 'deny', from: 'any', port: 'any' };
  const p = { id: 'p', from: '198.51.100.7', port: 443, want: 'allow' as const };
  assert.equal(decide([allowWeb, denyAll], p).action, 'allow');
  assert.equal(decide([denyAll, allowWeb], p).action, 'deny');
  assert.deepEqual(decide([], p), { action: 'deny', rule: null });
});

test('password: known-bad patterns cost strength', () => {
  assert.ok(analyse('Toshkent2024').bits < analyse('Kx9vQm2RpLw4').bits);
  assert.deepEqual(analyse('').weak, []);
  assert.ok(analyse('olma-daryo-kitob-shamol').bits > 80);
});

test('password: weak spots mark the exact characters', () => {
  const w = weakSpots('Toshkent2024');
  assert.deepEqual(w.slice(0, 8), Array(8).fill('common'));
  assert.deepEqual(w.slice(8), Array(4).fill('year'));
  assert.ok(weakSpots('Kx9vQm2RpLw4').every(x => x === null));
  assert.deepEqual(weakSpots('aaab').slice(0, 3), ['repeat', 'repeat', 'repeat']);
});
