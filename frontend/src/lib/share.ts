import type { Lang } from './i18n';

/** The public site: what shared links and the card's footer point at. */
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://cyber-qalqon.uz').replace(/\/$/, '');
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
export const SITE_HOST = SITE.replace(/^https?:\/\//, '');

/** A link that brings a friend in under this learner's invite code, in the sharer's language. */
export function inviteUrl(code: string | null, lang: Lang): string {
  const q = new URLSearchParams();
  if (code) q.set('ref', code);
  if (lang !== 'uz') q.set('lang', lang);
  const qs = q.toString();
  return `${SITE}${BASE}/${qs ? `?${qs}` : ''}`;
}

export const telegramShareUrl = (url: string, text: string) =>
  `https://t.me/share/url?${new URLSearchParams({ url, text })}`;

/** Fills `{name}` placeholders. */
export const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

export interface CardCopy {
  /** Small caps label over the headline, e.g. the board's name. */
  label: string;
  /** The big line: "#3", or a short invitation. */
  headline: string;
  /** Under it: the learner's name, or a one-line pitch. */
  name: string;
  /** Up to three facts, e.g. "240 XP", "5-day streak". */
  facts: string[];
  /** The footer: "Join me at cyber-qalqon.uz". */
  footer: string;
  /** The invite code, shown small in the corner. */
  code?: string | null;
}

// The card is always the dark console look, whatever the site theme: it is a
// picture that lives in chats, not a piece of the page.
const C = {
  bg: 'rgb(11 15 14)',
  grid: 'rgb(57 217 138 / 0.06)',
  accent: 'rgb(57 217 138)',
  accentSoft: 'rgb(130 240 180)',
  text: 'rgb(236 242 239)',
  muted: 'rgb(140 158 150)',
  line: 'rgb(54 70 64)',
};

const W = 1200;
const H = 630;

function fontFamily(): string {
  if (typeof document === 'undefined') return 'sans-serif';
  return getComputedStyle(document.body).fontFamily || 'sans-serif';
}

/** The brand mark (logo.svg) as paths on a 24-unit grid. */
function drawMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, width = 2) {
  const s = size / 24;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = C.accent;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = width;
  ctx.stroke(new Path2D('M15.29 19.95 L8.71 19.95 L4.05 15.29 L4.05 8.71 L8.71 4.05 L15.29 4.05 L19.95 8.71 L19.95 15.29'));
  ctx.lineWidth = width * 0.9;
  ctx.stroke(new Path2D('M9 9.2 12.2 12 9 14.8'));
  ctx.stroke(new Path2D('M12.9 14.8H15.1'));
  ctx.lineWidth = width * 1.1;
  ctx.stroke(new Path2D('M17.1 17.1 20.6 20.6'));
  ctx.restore();
}

/** Shrinks the font until `text` fits `max` pixels. */
function fit(ctx: CanvasRenderingContext2D, text: string, weight: number, size: number, max: number, family: string) {
  let px = size;
  do {
    ctx.font = `${weight} ${px}px ${family}`;
    if (ctx.measureText(text).width <= max) break;
    px -= 4;
  } while (px > 18);
  return px;
}

/** Draws the share card and returns it as a PNG blob (1200×630, the link-preview size). */
export async function drawCard(copy: CardCopy): Promise<Blob> {
  if (typeof document !== 'undefined' && document.fonts?.ready) await document.fonts.ready;
  const family = fontFamily();
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');

  // Ground, grid, glow.
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = C.grid;
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
    ctx.stroke();
  }
  const glow = ctx.createRadialGradient(930, 300, 20, 930, 300, 420);
  glow.addColorStop(0, 'rgb(57 217 138 / 0.28)');
  glow.addColorStop(1, 'rgb(57 217 138 / 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // The big mark on the right, ringed.
  ctx.save();
  ctx.shadowColor = 'rgb(57 217 138 / 0.6)';
  ctx.shadowBlur = 40;
  drawMark(ctx, 760, 120, 380, 1.4);
  ctx.restore();

  // Header: logo and name.
  drawMark(ctx, 64, 52, 56, 2.2);
  ctx.fillStyle = C.text;
  ctx.font = `800 34px ${family}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('CyberQalqon', 132, 80);

  // Label.
  ctx.fillStyle = C.accentSoft;
  ctx.font = `700 26px ${family}`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(copy.label.toUpperCase(), 68, 210);

  // Headline: as large as fits beside the mark.
  ctx.fillStyle = C.text;
  const big = copy.headline.length <= 4;
  const hp = fit(ctx, copy.headline, 900, big ? 200 : 72, 640, family);
  ctx.font = `900 ${hp}px ${family}`;
  ctx.fillText(copy.headline, 60, big ? 390 : 300);

  // Name or pitch.
  ctx.fillStyle = big ? C.text : C.muted;
  const np = fit(ctx, copy.name, big ? 800 : 600, big ? 48 : 34, 640, family);
  ctx.font = `${big ? 800 : 600} ${np}px ${family}`;
  ctx.fillText(copy.name, 68, big ? 460 : 360);

  // Facts, as pills.
  let x = 68;
  const fy = big ? 500 : 410;
  ctx.font = `700 24px ${family}`;
  for (const f of copy.facts.slice(0, 3)) {
    const w = ctx.measureText(f).width + 36;
    if (x + w > 720) break;
    ctx.fillStyle = 'rgb(57 217 138 / 0.12)';
    ctx.strokeStyle = 'rgb(57 217 138 / 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, fy, w, 46, 23);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = C.accentSoft;
    ctx.textBaseline = 'middle';
    ctx.fillText(f, x + 18, fy + 24);
    x += w + 14;
  }

  // Footer.
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(60, 568);
  ctx.lineTo(W - 60, 568);
  ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.fillStyle = C.text;
  ctx.font = `700 26px ${family}`;
  ctx.fillText(copy.footer, 64, 600);
  if (copy.code) {
    ctx.fillStyle = C.muted;
    ctx.font = `600 22px ${family}`;
    const t = copy.code;
    ctx.fillText(t, W - 64 - ctx.measureText(t).width, 600);
  }

  return new Promise((resolve, reject) =>
    canvas.toBlob(b => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png')
  );
}
