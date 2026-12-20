'use client';
import { animate, createDrawable, createTimeline, spring, stagger, utils } from 'animejs';

/**
 * Anime.js choreography for tests: answers arriving, a pick, a wrong answer,
 * a right one, and the solve burst.
 *
 * Rules every animation here follows:
 *  - It checks `motionOk` first: OS reduce-motion and low-bandwidth mode get
 *    the final state at once.
 *  - It moves cards and buttons by the CSS `translate` property, never by
 *    `transform`: the cards' entry is a CSS animation that holds `transform`
 *    and the buttons transition it for their hover lift.
 *  - It always ends visible. When it finishes, or when a plain timer decides
 *    it should have (a background tab or occluded window gets no animation
 *    frames, so nothing may wait on them), the properties it wrote are
 *    removed. anime.js's own revert would restore the inline values seen at
 *    the start, which can be an earlier animation's hidden frame.
 *  - An element already moving is not animated again, so a double render
 *    cannot stack two animations on one element.
 */

/** True when motion is welcome: no OS reduce-motion, no low-bandwidth mode. */
export function motionOk(el: Element | null | undefined): boolean {
  if (typeof window === 'undefined' || !el) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return !el.closest('.low-bandwidth');
}

type Targets = Element | Element[] | NodeListOf<Element>;
type Params = Parameters<typeof animate>[1];

const list = (t: Targets | null | undefined): Element[] => (!t ? [] : t instanceof Element ? [t] : Array.from(t));
const pop = (bounce = 0.5, duration = 520) => spring({ bounce, duration });
const px = (x: number, y = 0) => `${x}px ${y}px`;
const shudder = (amp: number[]) => amp.map(x => px(x));

/** Every inline property this module animates on an element. */
const WRITTEN = ['opacity', 'translate', 'transform', 'box-shadow'];
const strip = (els: Element[]) =>
  els.forEach(el => WRITTEN.forEach(p => (el as HTMLElement | SVGElement).style.removeProperty(p)));

const moving = new WeakSet<Element>();

/**
 * Animates `targets` and guarantees the end: after `budget` ms at the latest
 * the written styles are gone and the elements are free to move again.
 */
function run(targets: Targets | null | undefined, params: Params, budget: number) {
  const els = list(targets).filter(el => !moving.has(el));
  if (!els.length) return;
  els.forEach(el => moving.add(el));
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    strip(els);
    els.forEach(el => moving.delete(el));
  };
  const anim = animate(els, { ...params, onComplete: finish });
  window.setTimeout(() => {
    if (done) return;
    anim.cancel();
    finish();
  }, budget);
}

/* ── Tests ──────────────────────────────────────────────────────────────── */

/** Answer lists that have arrived: the entry plays once per exercise. */
const entered = new WeakSet<Element>();

/** Answers arrive one after another, rising into place. Run before paint. */
export function enterItems(root: Element | null) {
  if (!root || !motionOk(root)) return;
  const items = root.querySelectorAll('[data-anim="item"]');
  if (!items.length || entered.has(items[0])) return;
  entered.add(items[0]);
  run(items, { opacity: [0, 1], translate: [px(0, 18), px(0, 0)], duration: 600, delay: stagger(60, { start: 60 }), ease: 'outExpo' }, 60 + 60 * items.length + 1000);
}

/** An answer is picked: the glyph in its marker springs in. */
export function pickItem(el: Element) {
  if (!motionOk(el)) return;
  run(el.querySelector('[data-anim="marker"]'), { scale: [0.3, 1], rotate: [-25, 0], ease: pop(0.6, 480) }, 1500);
}

/** A shown answer is right: it lifts and settles on a spring. */
export function correctItem(el: Element) {
  if (!motionOk(el)) return;
  run(el, { translate: [{ to: px(0, -4), duration: 140, ease: 'outQuad' }, { to: px(0, 0), ease: pop(0.6, 560) }] }, 1500);
}

/** A shown answer is wrong: a short decaying shudder. */
export function wrongItem(el: Element) {
  if (!motionOk(el)) return;
  run(el, { translate: shudder([0, -7, 6, -4, 2, 0]), duration: 460, ease: 'outSine' }, 1200);
}

/** The whole task was answered wrong: the card shakes once. */
export function wrongCard(card: Element | null) {
  if (!motionOk(card)) return;
  run(card, { translate: shudder([0, -10, 9, -6, 4, -2, 0]), duration: 560, ease: 'outQuad' }, 1300);
}

/**
 * Solved: the card lifts with a green pulse, its badge octagon spins in, and
 * the answers marked right pop one by one.
 */
export function solveCard(card: Element | null) {
  if (!card || !motionOk(card)) return;
  run(card, {
    translate: [{ to: px(0, -5), duration: 160, ease: 'outQuad' }, { to: px(0, 0), ease: pop(0.5, 620) }],
    boxShadow: ['0 0 0 0px rgb(var(--success) / 0.55)', '0 0 0 16px rgb(var(--success) / 0)'],
  }, 1800);
  run(card.querySelector('[data-anim="badge"]'), { rotate: [-135, 0], scale: [0.35, 1], ease: pop(0.55, 720), delay: 60 }, 1900);
  run(card.querySelectorAll('[data-state="correct"]'), {
    translate: [{ to: px(0, -4), duration: 140, ease: 'outQuad' }, { to: px(0, 0), ease: pop(0.6, 520) }],
    delay: stagger(80, { start: 160 }),
  }, 2000);
}

/**
 * The solve burst inside `root`: the ring and tick draw themselves, a shock
 * ring expands, shards fly out on scattered paths, and the XP counts up as it
 * floats away. It is decoration on a fresh element, so a stalled burst simply
 * jumps to its last frame. Reduced motion shows the ring and the XP, still.
 */
export function solveBurst(root: Element | null, xp: number) {
  if (!root) return;
  const ring = root.querySelectorAll<SVGPathElement>('[data-anim="draw"]');
  const shards = Array.from(root.querySelectorAll<HTMLElement>('[data-anim="shard"]'));
  const shock = root.querySelector('[data-anim="shock"]');
  const xpEl = root.querySelector<HTMLElement>('[data-anim="xp"]');

  if (!motionOk(root)) {
    utils.set(shards, { opacity: 0 });
    if (shock) utils.set(shock, { opacity: 0 });
    if (xpEl) utils.set(xpEl, { opacity: 1 }); // the reward still shows, just without the flight
    return;
  }

  const tl = createTimeline();
  if (ring.length) {
    tl.add(createDrawable(ring), { draw: ['0 0', '0 1'], duration: 520, delay: stagger(180), ease: 'inOutQuad' }, 0);
  }
  if (shock) tl.add(shock, { scale: [0.3, 2.6], opacity: [0.7, 0], duration: 700, ease: 'outExpo' }, 220);
  if (shards.length) {
    tl.add(
      shards,
      {
        // Each shard picks its own direction and distance, so no two bursts match.
        x: () => utils.random(-58, 58),
        y: () => utils.random(-58, 30),
        rotate: () => utils.random(-200, 200),
        scale: [{ from: 0, to: 1.15, duration: 160 }, { to: 0.2, duration: 640 }],
        opacity: [{ from: 1, to: 1, duration: 420 }, { to: 0, duration: 380 }],
        ease: 'outExpo',
        delay: stagger(14, { from: 'center' }),
      },
      240
    );
  }
  if (xpEl && xp > 0) {
    const count = { v: 0 };
    tl.add(xpEl, { opacity: [0, 1], y: [8, 0], scale: [0.7, 1], ease: pop(0.6, 500) }, 300)
      .add(count, { v: xp, duration: 650, ease: 'outCubic', modifier: utils.round(0), onUpdate: () => { xpEl.textContent = `+${count.v} XP`; } }, 320)
      .add(xpEl, { y: -28, opacity: 0, duration: 700, ease: 'inQuad' }, 1500);
  }
  window.setTimeout(() => {
    if (!tl.completed) tl.complete();
  }, 3000);
}
