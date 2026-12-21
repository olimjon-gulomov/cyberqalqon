'use client';
import { spring, stagger, utils } from 'animejs';
import { loop, play } from '@/lib/anime';

/**
 * The solve screen's choreography, all through lib/anime `play`/`loop`: every
 * animation starts from a moved or faded frame and ends on the element's own
 * CSS, and reduced motion gets the still, finished page. Translations use the
 * CSS `translate` property; none of these elements carry Tailwind transforms.
 */

const pop = (bounce = 0.5, duration = 560) => spring({ bounce, duration });

/** A pane arrives from the side we are moving towards (or rises, on arrival). */
export function slideIn(el: Element | Element[] | null, dir: -1 | 0 | 1, delay = 0) {
  if (!el) return;
  play(el, {
    opacity: [0, 1],
    translate: dir === 0 ? ['0px 14px', '0px 0px'] : [`${dir * 56}px 0px`, '0px 0px'],
    duration: 480,
    delay,
    ease: 'outExpo',
  }, 1400 + delay);
}

/** A tab's content settles in. */
export function tabIn(el: Element | null) {
  play(el, { opacity: [0, 1], translate: ['0px 8px', '0px 0px'], duration: 320, ease: 'outQuad' }, 900);
}

/** Solved: the answer card lifts off the page and lands with a green halo. */
export function liftCard(el: Element | null) {
  play(el, {
    translate: [{ to: '0px -8px', duration: 180, ease: 'outQuad' }, { to: '0px 0px', ease: pop(0.55, 680) }],
    boxShadow: ['0 0 0 0px rgb(var(--success) / 0.5)', '0 0 0 18px rgb(var(--success) / 0)'],
  }, 1800);
}

/** Wrong: the answer card shakes once. */
export function shakeCard(el: Element | null) {
  play(el, { translate: ['0px 0px', '-10px 0px', '9px 0px', '-6px 0px', '4px 0px', '-2px 0px', '0px 0px'], duration: 560, ease: 'outQuad' }, 1300);
}

/** The hint ladder asks to be noticed: a nudge and a warm ring, twice. */
export function nudge(el: Element | null) {
  if (!el) return;
  play(el, {
    translate: ['0px 0px', '6px 0px', '0px 0px', '4px 0px', '0px 0px'],
    boxShadow: [
      '0 0 0 0px rgb(var(--warning) / 0)',
      '0 0 0 6px rgb(var(--warning) / 0.35)',
      '0 0 0 0px rgb(var(--warning) / 0)',
      '0 0 0 6px rgb(var(--warning) / 0.3)',
      '0 0 0 0px rgb(var(--warning) / 0)',
    ],
    duration: 1300,
    ease: 'inOutSine',
  }, 2200);
  play(el.querySelectorAll('[data-anim="ray"]'), { opacity: [0, 1], scale: [0.4, 1], duration: 500, delay: stagger(60, { start: 120 }), ease: 'outBack' }, 1600);
}

/** A number that just changed springs in. */
export function popIn(el: Element | null, bounce = 0.6) {
  play(el, { scale: [1.6, 1], ease: pop(bounce, 520) }, 1300);
}

/** The combo chip grows: a spring and a glow. */
export function comboUp(chip: Element | null, floater: Element | null) {
  play(chip, {
    scale: [{ to: 1.28, duration: 140, ease: 'outQuad' }, { to: 1, ease: pop(0.6, 620) }],
    boxShadow: ['0 0 0 0px rgb(var(--warning) / 0.6)', '0 0 0 12px rgb(var(--warning) / 0)'],
  }, 1600);
  play(floater, { opacity: [1, 0], translate: ['0px 4px', '0px -22px'], duration: 900, ease: 'outCubic' }, 1300);
}

/** The combo broke: the chip droops for a moment. */
export function comboBreak(chip: Element | null) {
  play(chip, { translate: ['0px 0px', '0px 3px', '-3px 0px', '2px 0px', '0px 0px'], duration: 480, ease: 'outQuad' }, 1100);
}

/** Header meters: bars grow from the baseline, fills from the left, the coin flips in. */
export function growMeters(root: Element | null) {
  if (!root) return;
  play(root.querySelectorAll('[data-anim="bar"]'), { scaleY: [0, 1], duration: 520, delay: stagger(70, { start: 120 }), ease: 'outBack' }, 1500);
  play(root.querySelectorAll('[data-anim="meter"]'), { scaleX: [0, 1], duration: 900, delay: 220, ease: 'outExpo' }, 1700);
  play(root.querySelectorAll('[data-anim="coin"]'), { rotate: [-180, 0], scale: [0.3, 1], ease: pop(0.55, 760), delay: 160 }, 1700);
}

/** Confetti from the centre of `root` (pieces rest invisible; this is decoration). */
export function confetti(root: Element | null) {
  if (!root) return;
  play(root.querySelectorAll('[data-anim="confetti"]'), {
    x: () => utils.random(-170, 170),
    y: () => utils.random(-140, 60),
    rotate: () => utils.random(-320, 320),
    scale: [{ from: 0, to: 1.1, duration: 180 }, { to: 0.5, duration: 900 }],
    opacity: [{ from: 1, to: 1, duration: 700 }, { to: 0, duration: 500 }],
    duration: 1300,
    delay: stagger(12, { from: 'center' }),
    ease: 'outExpo',
  }, 2600);
  play(root.querySelectorAll('[data-anim="trophy"]'), { scale: [0.2, 1], rotate: [-25, 0], ease: pop(0.55, 820) }, 1800);
  play(root.querySelectorAll('[data-anim="stat"]'), { opacity: [0, 1], translate: ['0px 16px', '0px 0px'], duration: 520, delay: stagger(80, { start: 300 }), ease: 'outExpo' }, 2200);
}

/** A soft ring that keeps breathing around the current node. */
export function breathe(el: Element | null) {
  return loop(el ? [el] : null, { scale: [1, 1.9], opacity: [0.55, 0], duration: 1600, ease: 'outQuad' });
}

/** Decorative rays that turn slowly. */
export function spin(el: Element | null, duration = 14000) {
  return loop(el ? [el] : null, { rotate: [0, 360], duration, ease: 'linear' });
}

/** Decorative twinkle. */
export function twinkle(els: Element[]) {
  return loop(els, { opacity: [1, 0.25, 1], scale: [1, 0.7, 1], duration: 1600, delay: stagger(240), ease: 'inOutSine' });
}

/** A gentle, repeating glow behind the main call to action. */
export function glow(el: Element | null) {
  return loop(el ? [el] : null, {
    boxShadow: ['0 0 0 0px rgb(var(--cyan-400) / 0.45)', '0 0 0 10px rgb(var(--cyan-400) / 0)'],
    duration: 1700,
    ease: 'outQuad',
    loopDelay: 500,
  });
}
