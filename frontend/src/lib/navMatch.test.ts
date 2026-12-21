import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activeGroup, inGroup, onLink } from './navMatch.ts';

const groups = [
  { key: 'learn', href: '/learn', links: [{ href: '/learn', also: ['/modules', '/kit'] }, { href: '/review', also: ['/practice'] }] },
  { key: 'practice', href: '/problems', links: [{ href: '/problems' }, { href: '/challenges' }, { href: '/labs' }] },
  { key: 'labs', href: '/labs' },
];

test('a link matches itself and its sub-routes, not look-alike prefixes', () => {
  assert.ok(onLink('/problems/', { href: '/problems' }));
  assert.ok(onLink('/problems/solve/', { href: '/problems' }));
  assert.ok(onLink('/modules/x', { href: '/learn', also: ['/modules'] }));
  assert.ok(!onLink('/problemset', { href: '/problems' }));
  assert.ok(!onLink('/', { href: '/learn' }));
});

test('a section is active on any of its pages', () => {
  assert.ok(inGroup('/review/', groups[0]));
  assert.ok(inGroup('/challenges/solve/', groups[1]));
  assert.ok(!inGroup('/profile/', groups[1]));
});

test('a section of its own wins over a menu that lists it', () => {
  assert.equal(activeGroup('/labs/', groups), 'labs');
  assert.equal(activeGroup('/challenges/', groups), 'practice');
  assert.equal(activeGroup('/kit/', groups), 'learn');
  assert.equal(activeGroup('/', groups), null);
});
