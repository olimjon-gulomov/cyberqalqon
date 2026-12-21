'use client';
import { useEffect, useRef } from 'react';

/** Reads a theme colour ("57 217 138") so the canvas follows light and dark themes. */
function rgb(name: string): [number, number, number] {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim().split(/\s+/).map(Number);
  return v.length === 3 && v.every(n => Number.isFinite(n)) ? (v as [number, number, number]) : [57, 217, 138];
}

type Node = { x: number; y: number; vx: number; vy: number; r: number; glow: number };
type Spark = { a: number; b: number; t: number; speed: number };
type Ring = { x: number; y: number; t: number };
type Drop = { x: number; y: number; speed: number; len: number; chars: string[] };

const GLYPHS = '0123456789abcdef01<>/{}#$%&*=+';
const pick = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

/**
 * The sign-in backdrop, in layers (back to front):
 *   aurora blobs (CSS) · a perspective grid floor (CSS) · cipher rain ·
 *   a living network with sparks racing along its links and radar pings ·
 *   a spotlight and live wires that follow the pointer · scan lines.
 * It answers the form: each keystroke fires sparks and lights nodes, a failed
 * attempt flushes everything red and glitches, success throws a shock ring.
 *
 * Decoration only (aria-hidden, no pointer events). One canvas, one frame
 * loop that pauses while the tab is hidden; reduced motion or low-bandwidth
 * mode paint one still frame and drop the CSS motion.
 */
export default function AuthBackdrop({
  keys,
  alarm,
  success,
  calm = false,
}: {
  keys: number;
  alarm: number;
  success: number;
  /** A quiet variant that fills its positioned parent: fewer, dimmer nodes, no rain, floor or scan lines. */
  calm?: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const signal = useRef({ keys, alarm, success, alarmAt: -1e9, successAt: -1e9, ping: 0 });

  useEffect(() => {
    const s = signal.current;
    if (keys !== s.keys) {
      s.keys = keys;
      s.ping++;
    }
    if (alarm !== s.alarm) {
      s.alarm = alarm;
      s.alarmAt = performance.now();
      // A one-shot glitch on the whole backdrop.
      const el = root.current;
      if (el) {
        el.classList.remove('bd-glitch');
        void el.offsetWidth;
        el.classList.add('bd-glitch');
      }
    }
    if (success !== s.success) {
      s.success = success;
      s.successAt = performance.now();
    }
  }, [keys, alarm, success]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean(el.closest('.low-bandwidth'));

    let w = 0;
    let h = 0;
    let nodes: Node[] = [];
    let drops: Drop[] = [];
    let sparks: Spark[] = [];
    let rings: Ring[] = [];
    const mouse = { x: -9999, y: -9999, sx: -9999, sy: -9999 };
    let accent = rgb('--cyan-400');
    let bright = rgb('--cyan-300');
    let danger = rgb('--danger');
    let ok = rgb('--success');
    let frame = 0;
    let lastSpark = 0;
    let lastRing = 0;
    let seenPing = signal.current.ping;
    const LINK = calm ? 120 : 140;
    // Calm mode keeps everything faint so text on top stays easy to read.
    const DIM = calm ? 0.5 : 1;
    const COL = 22;

    const phone = window.matchMedia('(max-width: 640px), (pointer: coarse)').matches;
    const seed = () => {
      const full = calm ? Math.round(Math.min(46, Math.max(16, (w * h) / 7000))) : Math.round(Math.min(110, Math.max(32, (w * h) / 14000)));
      // Links are checked pairwise, so the cost grows with the square of the count.
      const count = phone ? Math.round(full * 0.6) : full;
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: 1 + Math.random() * 1.8,
        glow: 0,
      }));
      drops = [];
      for (let x = COL / 2; !calm && x < w; x += COL) {
        if (Math.random() < 0.4) continue; // sparse columns
        drops.push({ x, y: Math.random() * h, speed: 0.6 + Math.random() * 1.8, len: 6 + ((Math.random() * 12) | 0), chars: Array.from({ length: 18 }, pick) });
      }
      sparks = [];
      rings = [];
    };
    const resize = () => {
      // Phones get a lighter canvas: 1.5x is indistinguishable behind text
      // at that size and halves the pixels the GPU fills every frame.
      const dpr = Math.min(phone ? 1.5 : 2, window.devicePixelRatio || 1);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      accent = rgb('--cyan-400');
      bright = rgb('--cyan-300');
      danger = rgb('--danger');
      ok = rgb('--success');
      seed();
    };

    const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
    const rgba = (c: number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

    /** Start a spark on a random existing link, preferring nodes near (cx, cy). */
    const spawnSpark = (cx?: number, cy?: number) => {
      for (let tries = 0; tries < 12; tries++) {
        let i = (Math.random() * nodes.length) | 0;
        if (cx !== undefined && cy !== undefined) {
          let bd = Infinity;
          for (let k = 0; k < 8; k++) {
            const j = (Math.random() * nodes.length) | 0;
            const d = (nodes[j].x - cx) ** 2 + (nodes[j].y - cy) ** 2;
            if (d < bd) {
              bd = d;
              i = j;
            }
          }
        }
        const a = nodes[i];
        for (let j = 0; j < nodes.length; j++) {
          if (j === i) continue;
          const b = nodes[j];
          if ((a.x - b.x) ** 2 + (a.y - b.y) ** 2 < LINK * LINK) {
            sparks.push({ a: i, b: j, t: 0, speed: 0.012 + Math.random() * 0.02 });
            a.glow = Math.max(a.glow, 0.7);
            return;
          }
        }
      }
    };

    const draw = (t: number) => {
      const s = signal.current;
      const alarmK = Math.max(0, 1 - (t - s.alarmAt) / 1100);
      const successAge = (t - s.successAt) / 1000;
      const col = mix(accent, danger, alarmK);
      const hot = mix(bright, danger, alarmK);
      ctx.clearRect(0, 0, w, h);

      // Keystrokes: a burst of sparks from the middle of the screen.
      if (s.ping !== seenPing) {
        const n = Math.min(4, s.ping - seenPing);
        seenPing = s.ping;
        for (let i = 0; i < n * 2; i++) spawnSpark(w * (0.25 + Math.random() * 0.5), h * (0.25 + Math.random() * 0.5));
      }

      /* 1. Cipher rain. */
      ctx.font = '600 13px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      for (const d of drops) {
        if (!still) {
          d.y += d.speed * (1 + alarmK * 3);
          if (d.y - d.len * 16 > h) {
            d.y = -Math.random() * 200;
            d.speed = 0.6 + Math.random() * 1.8;
          }
          if (Math.random() < 0.04) d.chars[(Math.random() * d.chars.length) | 0] = pick();
        }
        for (let k = 0; k < d.len; k++) {
          const y = d.y - k * 16;
          if (y < -16 || y > h + 16) continue;
          const fade = 1 - k / d.len;
          ctx.fillStyle = k === 0 ? rgba(hot, 0.55) : rgba(col, 0.24 * fade);
          ctx.fillText(d.chars[k % d.chars.length], d.x, y);
        }
      }

      /* 2. Nodes: drift, flee the pointer, ride the success shock wave. */
      if (!still) {
        mouse.sx += (mouse.x - mouse.sx) * 0.15;
        mouse.sy += (mouse.y - mouse.sy) * 0.15;
        for (const n of nodes) {
          const dx = n.x - mouse.x;
          const dy = n.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 120 * 120 && d2 > 1) {
            const d = Math.sqrt(d2);
            const f = (1 - d / 120) * 0.5;
            n.vx += (dx / d) * f;
            n.vy += (dy / d) * f;
          }
          if (successAge >= 0 && successAge < 1.4) {
            const rx = n.x - w / 2;
            const ry = n.y - h / 2;
            const dist = Math.hypot(rx, ry) || 1;
            const front = successAge * Math.max(w, h) * 0.8;
            if (Math.abs(dist - front) < 70) {
              n.vx += (rx / dist) * 1.6;
              n.vy += (ry / dist) * 1.6;
              n.glow = 1;
            }
          }
          if (alarmK > 0.6) {
            // Alarm: a jittery shiver.
            n.x += (Math.random() - 0.5) * 3 * alarmK;
            n.y += (Math.random() - 0.5) * 3 * alarmK;
          }
          n.vx = n.vx * 0.96 + (Math.random() - 0.5) * 0.025;
          n.vy = n.vy * 0.96 + (Math.random() - 0.5) * 0.025;
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < -20) n.x = w + 20;
          if (n.x > w + 20) n.x = -20;
          if (n.y < -20) n.y = h + 20;
          if (n.y > h + 20) n.y = -20;
          n.glow *= 0.965;
        }

        // Ambient sparks and pings.
        if (t - lastSpark > (calm ? 420 : 140)) {
          lastSpark = t;
          spawnSpark();
        }
        if (t - lastRing > (calm ? 3200 : 1800)) {
          lastRing = t;
          const n = nodes[(Math.random() * nodes.length) | 0];
          rings.push({ x: n.x, y: n.y, t: 0 });
          n.glow = 1;
        }
      }

      /* 3. Pointer spotlight. */
      if (mouse.sx > -1000) {
        const g = ctx.createRadialGradient(mouse.sx, mouse.sy, 0, mouse.sx, mouse.sy, 260);
        g.addColorStop(0, rgba(col, 0.13 * DIM));
        g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g;
        ctx.fillRect(mouse.sx - 260, mouse.sy - 260, 520, 520);
      }

      /* 4. Links, plus live wires to the pointer. */
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > LINK * LINK) continue;
          const k = 1 - Math.sqrt(d2) / LINK;
          const lit = Math.max(a.glow, b.glow);
          ctx.strokeStyle = rgba(col, (0.08 + lit * 0.5 + alarmK * 0.2) * k * DIM);
          ctx.lineWidth = 1 + lit * 1.2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        if (mouse.sx > -1000) {
          const d = Math.hypot(a.x - mouse.sx, a.y - mouse.sy);
          if (d < 190) {
            ctx.strokeStyle = rgba(hot, (1 - d / 190) * 0.45 * DIM);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.sx, mouse.sy);
            ctx.stroke();
          }
        }
      }

      /* 5. Sparks racing along links, with a short comet tail. */
      sparks = sparks.filter(sp => {
        const a = nodes[sp.a];
        const b = nodes[sp.b];
        if (!a || !b) return false;
        if (!still) sp.t += sp.speed * (1 + alarmK * 2);
        if (sp.t >= 1) {
          b.glow = Math.max(b.glow, 0.8);
          return false;
        }
        const x = a.x + (b.x - a.x) * sp.t;
        const y = a.y + (b.y - a.y) * sp.t;
        const tx = a.x + (b.x - a.x) * Math.max(0, sp.t - 0.18);
        const ty = a.y + (b.y - a.y) * Math.max(0, sp.t - 0.18);
        const grad = ctx.createLinearGradient(tx, ty, x, y);
        grad.addColorStop(0, rgba(hot, 0));
        grad.addColorStop(1, rgba(hot, 0.9 * DIM));
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = rgba(hot, DIM);
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
        return true;
      });
      if (sparks.length > 80) sparks.splice(0, sparks.length - 80);

      /* 6. Nodes. */
      for (const n of nodes) {
        ctx.fillStyle = rgba(col, (0.4 + n.glow * 0.6) * DIM);
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + n.glow * 2.5, 0, Math.PI * 2);
        ctx.fill();
        if (n.glow > 0.05) {
          ctx.fillStyle = rgba(col, n.glow * 0.16);
          ctx.beginPath();
          ctx.arc(n.x, n.y, 10 + n.glow * 16, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      /* 7. Radar pings. */
      rings = rings.filter(r => {
        if (!still) r.t += 0.012;
        if (r.t >= 1) return false;
        ctx.strokeStyle = rgba(col, (1 - r.t) * 0.45 * DIM);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 8 + r.t * 120, 0, Math.PI * 2);
        ctx.stroke();
        return true;
      });

      /* 8. Success shock ring. */
      if (successAge >= 0 && successAge < 1.4) {
        const k = 1 - successAge / 1.4;
        ctx.strokeStyle = rgba(ok, k * 0.7);
        ctx.lineWidth = 3 + k * 6;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, successAge * Math.max(w, h) * 0.8, 0, Math.PI * 2);
        ctx.stroke();
      }

      /* 9. Alarm: horizontal tear lines. */
      if (alarmK > 0.3 && !still) {
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = rgba(danger, 0.08 * alarmK);
          ctx.fillRect(0, Math.random() * h, w, 2 + Math.random() * 10);
        }
      }
    };

    const tick = (t: number) => {
      draw(t);
      frame = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      if (mouse.sx < -1000) {
        mouse.sx = mouse.x;
        mouse.sy = mouse.y;
      }
    };
    const onLeave = () => {
      mouse.x = mouse.y = mouse.sx = mouse.sy = -9999;
    };
    const onDown = (e: PointerEvent) => {
      // A click sends a ping from where it lands.
      const r = el.getBoundingClientRect();
      rings.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: 0 });
    };
    // The loop runs only while the canvas is on screen and the tab is visible:
    // on the dashboard it scrolls away, and a hidden canvas still costs frames.
    let onScreen = true;
    const onVis = () => {
      cancelAnimationFrame(frame);
      if (onScreen && !document.hidden && !still) frame = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      onVis();
    });

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (still) draw(performance.now());
    });
    ro.observe(el);
    if (still) draw(performance.now());
    else {
      frame = requestAnimationFrame(tick);
      window.addEventListener('pointermove', onMove, { passive: true });
      if (!calm) window.addEventListener('pointerdown', onDown, { passive: true });
      document.addEventListener('pointerleave', onLeave);
      document.addEventListener('visibilitychange', onVis);
      io.observe(el);
    }
    // Theme switches change the colours.
    const mo = new MutationObserver(() => {
      accent = rgb('--cyan-400');
      bright = rgb('--cyan-300');
      danger = rgb('--danger');
      ok = rgb('--success');
      if (still) draw(performance.now());
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVis);
    };
    // Calm or not is fixed for the life of the component.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (calm) {
    return (
      <div ref={root} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
      </div>
    );
  }

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Aurora blobs. */}
      <div className="absolute -left-1/4 -top-1/3 h-[70vmax] w-[70vmax] rounded-full bg-cyan-500/[0.12] blur-3xl motion-safe:animate-[cq-aurora_16s_ease-in-out_infinite_alternate]" />
      <div className="absolute -bottom-1/3 -right-1/4 h-[60vmax] w-[60vmax] rounded-full bg-cyan-400/[0.08] blur-3xl motion-safe:animate-[cq-aurora_21s_ease-in-out_infinite_alternate-reverse]" />
      {/* Perspective grid floor rolling toward the viewer. */}
      <div className="absolute inset-x-0 bottom-0 h-[45vh] [perspective:420px]">
        <div className="bd-floor absolute inset-x-[-50%] bottom-0 h-[200%] origin-bottom [transform:rotateX(68deg)]" />
      </div>
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
      {/* Scan lines and a vignette that keep the edges dark. */}
      <div className="bd-scanlines absolute inset-0" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgb(var(--bg))_100%)]" />
    </div>
  );
}
