'use client';
import { animate, createDrawable, createTimeline, spring, stagger, utils } from 'animejs';

/**
 * Anime.js choreography for tests: answers arriving, a pick, a wrong answer,
 * a right one, and the solve burst. Every entry point checks `motionOk` first,
 * so OS reduce-motion and low-bandwidth mode get the final state, instantly.
 *
 * Transforms and opacity only: nothing here moves layout.
 */

/** True when motion is welcome: no OS reduce-motion, no low-bandwidth mode. */
export function motionOk(el: Element | null | undefined): boolean {
  if (typeof window === 'undefined' || !el) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return !el.closest('.low-bandwidth');
}

const pop = (bounce = 0.5, duration = 520) => spring({ bounce, duration });

/*
 * Cards and answer buttons move by the CSS `translate` property, never by
 * `transform`: the card's entry is a CSS animation that holds `transform`, and
 * the buttons transition `transform` for their hover lift. `translate` stacks
 * on top of both, and every animation hands its inline styles back when done.
 */
const px = (x: number, y = 0) => `${x}px ${y}px`;
const shudder = (amp: number[]) => amp.map(x => px(x));
/** onComplete: remove the inline styles this animation wrote. */
const tidy = (a: Parameters<typeof utils.cleanInlineStyles>[0]) => {
  utils.cleanInlineStyles(a);
};

/** Roots whose answers have already arrived: entry plays once per exercise. */
const entered = new WeakSet<Element>();

/**
 * Answers arrive one after another, rising into place. Run before paint.
 * Answers must never stay hidden: if the animation has not finished well
 * after its time (a paused engine, an effect run twice), it is completed.
 */
export function enterItems(root: Element | null) {
  if (!root || !motionOk(root)) return;
  const items = root.querySelectorAll<HTMLElement>('[data-anim="item"]');
  if (!items.length) return;
  if (entered.has(items[0])) return;
  entered.add(items[0]);
  const step = 60, start = 60, duration = 600;
  const anim = animate(items, {
    opacity: [0, 1],
    translate: [px(0, 18), px(0, 0)],
    duration,
    delay: stagger(step, { start }),
    ease: 'outExpo',
    onComplete: tidy,
  });
  const budget = start + step * items.length + duration + 400;
  window.setTimeout(() => {
    if (anim.completed) return;
    anim.cancel();
    utils.cleanInlineStyles(anim);
    items.forEach(el => {
      el.style.removeProperty('opacity');
      el.style.removeProperty('translate');
    });
  }, budget);
}

/** An answer is picked: the glyph in its marker springs in. */
export function pickItem(el: Element) {
  const glyph = el.querySelector('[data-anim="marker"]');
  if (!glyph || !motionOk(el)) return;
  animate(glyph, { scale: [0.3, 1], rotate: [-25, 0], ease: pop(0.6, 480), onComplete: tidy });
}

/** A shown answer is right: it lifts and settles on a spring. */
export function correctItem(el: Element) {
  if (!motionOk(el)) return;
  animate(el, {
    translate: [{ to: px(0, -4), duration: 140, ease: 'outQuad' }, { to: px(0, 0), ease: pop(0.6, 560) }],
    onComplete: tidy,
  });
}

/** A shown answer is wrong: a short decaying shudder. */
export function wrongItem(el: Element) {
  if (!motionOk(el)) return;
  animate(el, { translate: shudder([0, -7, 6, -4, 2, 0]), duration: 460, ease: 'outSine', onComplete: tidy });
}

/** The whole task was answered wrong: the card shakes once. */
export function wrongCard(card: Element | null) {
  if (!motionOk(card)) return;
  animate(card!, { translate: shudder([0, -10, 9, -6, 4, -2, 0]), duration: 560, ease: 'outQuad', onComplete: tidy });
}

/**
 * Solved: the card lifts with a green pulse, its badge octagon spins in, and
 * the answers marked right pop one by one.
 */
export function solveCard(card: Element | null) {
  if (!motionOk(card)) return;
  const el = card as HTMLElement;
  const badge = el.querySelector('[data-anim="badge"]');
  const right = el.querySelectorAll('[data-state="correct"]');
  const tl = createTimeline();
  tl.add(el, {
    translate: [{ to: px(0, -5), duration: 160, ease: 'outQuad' }, { to: px(0, 0), ease: pop(0.5, 620) }],
  }, 0);
  tl.add(el, {
    boxShadow: ['0 0 0 0px rgb(var(--success) / 0.55)', '0 0 0 16px rgb(var(--success) / 0)'],
    duration: 900,
    ease: 'outExpo',
  }, 0);
  if (badge) tl.add(badge, { rotate: [-135, 0], scale: [0.35, 1], ease: pop(0.55, 720) }, 60);
  if (right.length) {
    tl.add(right, {
      translate: [{ to: px(0, -4), duration: 140, ease: 'outQuad' }, { to: px(0, 0), ease: pop(0.6, 520) }],
      delay: stagger(80),
    }, 160);
  }
  tl.then(() => {
    utils.cleanInlineStyles(tl);
  });
}

/**
 * The solve burst inside `root`: the ring and tick draw themselves, a shock
 * ring expands, shards fly out on scattered paths, and the XP counts up as it
 * floats away. Reduced motion shows the ring and the XP, still.
 */
export function solveBurst(root: Element | null, xp: number) {
  if (!root) return;
  const ring = root.querySelectorAll<SVGPathElement>('[data-anim="draw"]');
  const shards = root.querySelectorAll<HTMLElement>('[data-anim="shard"]');
  const shock = root.querySelector('[data-anim="shock"]');
  const xpEl = root.querySelector<HTMLElement>('[data-anim="xp"]');

  if (!motionOk(root)) {
    utils.set(Array.from(shards), { opacity: 0 });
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
}
