'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Lang, makeT } from '@/lib/i18n';
import type { AnswerValue, Exercise } from '@/lib/api';
import { CheckIcon, ChevronRightIcon, CloseIcon, LightbulbIcon } from '@/components/icons';
import { correctItem, enterItems, pickItem, wrongItem } from '@/lib/anime';

/* ── Readiness ─────────────────────────────────────────────────────────────── */
export function isAnswerReady(ex: Exercise, value: AnswerValue | undefined): boolean {
  if (value === undefined || value === null) return false;
  switch (ex.type) {
    case 'mc':
    case 'tf':
    case 'input':
      return String(value).trim().length > 0;
    case 'multi':
      return Array.isArray(value) && value.length > 0;
    case 'order':
      return Array.isArray(value) && value.length === ex.items.length;
    case 'match':
      return (
        typeof value === 'object' &&
        !Array.isArray(value) &&
        ex.pairs.every(p => Boolean((value as Record<string, string>)[p.id]))
      );
  }
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* Option state → class. Kept in one place so every exercise type reads the
   same colour language: cyan = selected, emerald = correct, rose = wrong. */
function optionClass(state: 'idle' | 'paired' | 'selected' | 'selectedFlat' | 'correct' | 'wrong') {
  switch (state) {
    // Selected, with its tint drawn by a separate sweep layer.
    case 'selectedFlat':
      return 'border-cyan-500/70 bg-surface-900 text-white';
    case 'correct':
      return 'border-success/60 bg-success/15 text-success';
    case 'wrong':
      return 'border-danger/60 bg-danger/10 text-danger';
    case 'selected':
      return 'border-cyan-500/70 bg-cyan-500/15 text-white';
    // Paired (assigned but not the active selection): a raised neutral surface
    // - distinct from flat `idle` and cyan `selected` by elevation, border
    // weight and text tone rather than hue alone.
    case 'paired':
      return 'border-border-light bg-surface-700 text-text-primary';
    default:
      return 'border-border bg-surface-900 text-text-secondary hover:border-border-light hover:bg-surface-700';
  }
}

/* ── Shared question card ──────────────────────────────────────────────────── */
export function Question({ ex, children }: { ex: Exercise; children?: React.ReactNode }) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const [hintOpen, setHintOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-[1.0625rem] font-bold leading-snug text-text-primary text-pretty sm:text-lg lg:text-xl">{ex.q}</h2>
      {ex.code && (
        <pre className="overflow-x-auto rounded-md border border-border bg-surface-950 px-3 py-2.5 font-mono text-[0.8125rem] leading-relaxed text-text-primary">
          <code>{ex.code}</code>
        </pre>
      )}
      {ex.hint && (
        <div className="rounded-lg border border-warning/40 bg-warning/[0.08]">
          {!hintOpen ? (
            <button
              type="button"
              onClick={() => setHintOpen(true)}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-warning transition-colors hover:bg-warning/10"
            >
              <LightbulbIcon size={14} />
              {tr('showHint')}
            </button>
          ) : (
            <div className="px-3 py-2.5">
              <p className="flex items-center gap-2 text-xs font-semibold text-warning">
                <LightbulbIcon size={14} />
                {tr('hint')}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">{ex.hint}</p>
            </div>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

/* ── Multiple choice / single select ───────────────────────────────────────── */
function SelectOne({
  ex,
  value,
  onChange,
  locked,
  reveal,
}: {
  ex: Extract<Exercise, { type: 'mc' | 'multi' }>;
  value: AnswerValue;
  onChange: (v: AnswerValue) => void;
  locked: boolean;
  reveal?: { answer?: string; answers?: string[] };
}) {
  const { lang } = useApp();
  const tr = makeT(lang);
  const selected = new Set((Array.isArray(value) ? value : value ? [value] : []) as string[]);
  const correctSet = new Set(reveal?.answers ?? (reveal?.answer ? [reveal.answer] : []));
  const multi = ex.type === 'multi';
  const hint = multi ? tr('selectSome') : tr('chooseAnswer');
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Arrow keys move focus between options; for single choice they also select,
  // which is the expected behaviour of an ARIA radio group. Multi-select keeps
  // focus movement separate from toggling so Space remains the "select" key.
  const onOptionKey = (e: React.KeyboardEvent, i: number) => {
    const n = ex.options.length;
    let next = -1;
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        next = (i + 1) % n;
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        next = (i - 1 + n) % n;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = n - 1;
        break;
      default:
        return;
    }
    e.preventDefault();
    btnRefs.current[next]?.focus();
    if (!multi && !locked) onChange(ex.options[next].id);
  };

  return (
    <div className="flex flex-col gap-2" role={multi ? 'group' : 'radiogroup'} aria-label={hint}>
      {ex.options.map((opt, i) => {
        const isSel = selected.has(opt.id);
        const isCorr = correctSet.has(opt.id);
        const state =
          locked && isCorr
            ? 'correct'
            : locked && isSel && !isCorr
              ? 'wrong'
              : isSel
                ? 'selected'
                : 'idle';
        return (
          <button
            key={opt.id}
            ref={el => {
              btnRefs.current[i] = el;
            }}
            type="button"
            role={multi ? undefined : 'radio'}
            aria-checked={multi ? undefined : isSel}
            aria-pressed={multi ? isSel : undefined}
            onClick={() => (locked ? undefined : onChange(multi ? toggleIn(selected, opt.id) : opt.id))}
            onKeyDown={e => onOptionKey(e, i)}
            disabled={locked}
            data-anim="item" data-state={state} className={`group relative flex items-center gap-3.5 overflow-hidden rounded-lg border px-3.5 py-3 text-left text-[0.9375rem] font-medium transition-[color,background-color,border-color,transform] duration-200 lg:text-base ${
              locked ? 'cursor-default' : 'hover:-translate-y-px active:translate-y-0 active:scale-[0.995]'
            } ${optionClass(state === 'selected' ? 'selectedFlat' : state)}`}
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 origin-left bg-cyan-500/[0.14] transition-transform duration-500 ease-spring ${state === 'selected' ? 'scale-x-100' : 'scale-x-0'}`}
            />
            {/* The marker says how many answers to pick before the learner
                reads the hint: round for one answer, square for several. */}
            <span
              aria-hidden="true"
              className={`relative grid h-8 w-8 shrink-0 place-items-center border-2 font-mono text-sm font-bold transition-[background-color,border-color,color,transform] duration-200 ease-spring ${multi ? 'rounded-md' : 'rounded-full'} ${
                isSel ? 'scale-110 border-cyan-500 bg-cyan-500 text-text-inverse' : 'border-border-light text-text-muted group-hover:border-cyan-500/60 group-hover:text-text-primary'
              }`}
            >
              <span data-anim="marker" className="grid place-items-center">{multi && isSel ? <CheckIcon size={15} /> : String.fromCharCode(65 + i)}</span>
            </span>
            <span className="relative">{opt.text}</span>
            {locked && isCorr && <CheckIcon size={18} className="pop-in relative ml-auto shrink-0" />}
            {locked && isSel && !isCorr && <CloseIcon size={18} className="pop-in relative ml-auto shrink-0" />}
          </button>
        );
      })}
    </div>
  );
}

function toggleIn(set: Set<string>, id: string): string[] {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return Array.from(next);
}

/* ── True / False ──────────────────────────────────────────────────────────── */
function TrueFalse({
  value,
  onChange,
  locked,
  reveal,
  lang,
}: {
  value: AnswerValue;
  onChange: (v: AnswerValue) => void;
  locked: boolean;
  reveal?: { answer?: string };
  lang: Lang;
}) {
  const tr = makeT(lang);
  const options = [
    { id: 'true', Icon: CheckIcon, label: tr('optTrue') },
    { id: 'false', Icon: CloseIcon, label: tr('optFalse') },
  ] as const;
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onOptionKey = (e: React.KeyboardEvent, i: number) => {
    const n = options.length;
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % n;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    else return;
    e.preventDefault();
    btnRefs.current[next]?.focus();
    if (!locked) onChange(options[next].id);
  };
  return (
    <div role="radiogroup" className="grid grid-cols-2 gap-2" aria-label={tr('trueFalseLabel')}>
      {options.map((o, i) => {
        const isSel = value === o.id;
        const isCorr = locked && reveal?.answer === o.id;
        const state =
          locked && isCorr
            ? 'correct'
            : locked && isSel && !isCorr
              ? 'wrong'
              : isSel
                ? 'selected'
                : 'idle';
        const Icon = o.Icon;
        return (
          <button
            key={o.id}
            ref={el => {
              btnRefs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isSel}
            onClick={() => !locked && onChange(o.id)}
            onKeyDown={e => onOptionKey(e, i)}
            disabled={locked}
            data-anim="item" data-state={state} className={`flex flex-col items-center gap-2 rounded-lg border px-3 py-4 text-sm font-semibold transition-colors ${optionClass(state)}`}
          >
            <span key={isSel ? 'on' : 'off'} className={isSel ? 'pop-in' : ''}><Icon size={24} /></span>
            <span>{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ── Match pairs ● Auto IDs: right items use pair ids (curriculum convention) ── */
function Match({
  ex,
  value,
  onChange,
  locked,
  reveal,
  lang,
}: {
  ex: Extract<Exercise, { type: 'match' }>;
  value: AnswerValue;
  onChange: (v: AnswerValue) => void;
  locked: boolean;
  reveal?: { match_answer?: Record<string, string> };
  lang: Lang;
}) {
  const tr = makeT(lang);
  const [sel, setSel] = useState<string | null>(null);
  const [rightOrder] = useState(() => shuffle(ex.pairs.map(p => p.id)));

  const assignments = (value as Record<string, string>) || {};
  // Pairs are numbered in the order of the left column.
  const pairNo: Record<string, number> = {};
  ex.pairs.filter(p => assignments[p.id]).forEach((p, i) => (pairNo[p.id] = i + 1));
  const badge = (n: number | undefined, tone: string) =>
    n ? (
      <span aria-hidden="true" className={`octa pop-in grid h-6 w-6 shrink-0 place-items-center font-mono text-xs font-bold ${tone}`}>{n}</span>
    ) : null;
  const badgeTone = (state: string) =>
    state === 'correct' ? 'bg-success text-text-inverse' : state === 'wrong' ? 'bg-danger text-white' : 'bg-cyan-500/25 text-cyan-300';

  useEffect(() => {
    if (locked) setSel(null);
  }, [locked]);

  const takeLeft = (pairId: string) => {
    if (locked) return;
    if (assignments[pairId] && sel === null) {
      // Tapping an already-assigned left un-assigns it.
      const next = { ...assignments };
      delete next[pairId];
      onChange(next);
      return;
    }
    setSel(pairId);
  };

  const takeRight = (rightId: string) => {
    if (locked || !sel) return;
    onChange({ ...assignments, [sel]: rightId });
    setSel(null);
  };

  const clearAll = () => {
    if (locked) return;
    onChange({});
    setSel(null);
  };

  return (
    <div>
      <p className="mb-3 text-xs font-medium text-text-secondary">{tr('matchHint')}</p>
      <div className="grid grid-cols-2 gap-2.5">
        <ul className="flex flex-col gap-2">
          {ex.pairs.map(p => {
            const isSel = sel === p.id;
            const assigned = assignments[p.id];
            const isCorr = locked && reveal?.match_answer?.[p.id] === assigned;
            const state =
              locked && assigned && isCorr
                ? 'correct'
                : locked && assigned && !isCorr
                  ? 'wrong'
                  : isSel
                    ? 'selected'
                    : assigned
                      ? 'paired'
                      : 'idle';
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => takeLeft(p.id)}
                  disabled={locked}
                  aria-pressed={isSel}
                  data-anim="item" data-state={state} className={`flex h-full w-full items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-[0.8125rem] font-medium transition-colors sm:text-sm ${optionClass(state)}`}
                >
                  <span className="block min-w-0 flex-1 break-words">{p.left}</span>
                  {badge(pairNo[p.id], badgeTone(state))}
                </button>
              </li>
            );
          })}
        </ul>
        <ul className="flex flex-col gap-2">
          {rightOrder.map(rightId => {
            const pairedBy = Object.entries(assignments).find(([, v]) => v === rightId)?.[0] as string | undefined;
            const isCorr = locked && Boolean(pairedBy) && (pairedBy ? reveal?.match_answer?.[pairedBy] === rightId : false);
            const state =
              locked && isCorr
                ? 'correct'
                : locked && pairedBy && !isCorr
                  ? 'wrong'
                  : pairedBy
                    ? 'paired'
                    : 'idle';
            const pair = ex.pairs.find(p => p.id === rightId)!;
            return (
              <li key={rightId}>
                <button
                  type="button"
                  onClick={() => takeRight(rightId)}
                  disabled={locked}
                  aria-pressed={Boolean(pairedBy)}
                  data-anim="item" data-state={state} className={`flex h-full w-full items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-[0.8125rem] font-medium transition-colors sm:text-sm ${optionClass(state)} ${sel && !locked && !pairedBy ? 'await-pick' : ''}`}
                >
                  {badge(pairedBy ? pairNo[pairedBy] : undefined, badgeTone(state))}
                  <span className="block min-w-0 flex-1 break-words">{pair.right}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <p className="num text-xs text-text-muted">
          {Object.keys(assignments).length} / {ex.pairs.length}
        </p>
        <button
          type="button"
          onClick={clearAll}
          disabled={locked || Object.keys(assignments).length === 0}
          className="inline-flex min-h-9 items-center px-1 text-xs font-semibold text-text-secondary transition-colors hover:text-white disabled:opacity-40"
        >
          {tr('clearOrder')}
        </button>
      </div>
    </div>
  );
}

/* ── Order / arrange ───────────────────────────────────────────────────────── */
function Order({
  ex,
  value,
  onChange,
  locked,
  reveal,
  lang,
}: {
  ex: Extract<Exercise, { type: 'order' }>;
  value: AnswerValue;
  onChange: (v: AnswerValue) => void;
  locked: boolean;
  reveal?: { order?: string[] };
  lang: Lang;
}) {
  const tr = makeT(lang);
  const correct = new Set(reveal?.order ?? []);
  const placed = (Array.isArray(value) ? value : []) as string[];
  const placedSet = new Set(placed);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  // Stable shuffled order of ALL item ids; placed items are filtered out for
  // the pool, so tapping an item toggles it between pool and the answer list.
  const [shuffledAll] = useState(() => shuffle(ex.items.map(i => i.id)));
  const pool = shuffledAll.filter(id => !placedSet.has(id));

  const place = (id: string) => {
    if (locked) return;
    if (placedSet.has(id)) {
      onChange(placed.filter(p => p !== id));
    } else {
      onChange([...placed, id]);
    }
  };

  // Move a placed item one slot up/down without leaving the keyboard, then
  // return focus to it so the learner can keep stepping through the order.
  const move = (id: string, dir: -1 | 1) => {
    if (locked) return;
    const i = placed.indexOf(id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= placed.length) return;
    const next = [...placed];
    next.splice(i, 1);
    next.splice(j, 0, id);
    onChange(next);
    requestAnimationFrame(() => itemRefs.current[id]?.focus());
  };

  const onPlacedKey = (e: React.KeyboardEvent, id: string) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      move(id, -1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      move(id, 1);
    }
  };

  const itemById = (id: string) => ex.items.find(i => i.id === id)!;

  return (
    <div>
      <p className="mb-3 text-xs font-medium text-text-secondary">{tr('orderHint')}</p>

      {placed.length > 0 && (
        <ol className="mb-3 flex flex-col gap-1.5">
          {placed.map((id, i) => {
            const isCorr = locked && correct.has(id);
            const state = locked && !isCorr ? 'wrong' : locked ? 'correct' : 'selected';
            return (
              <li key={id} className="pop-in">
                <button
                  type="button"
                  ref={el => {
                    itemRefs.current[id] = el;
                  }}
                  onClick={() => place(id)}
                  onKeyDown={e => onPlacedKey(e, id)}
                  disabled={locked}
                  data-anim="item" data-state={state} className={`flex w-full items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left text-[0.8125rem] font-medium transition-colors ${optionClass(state)}`}
                >
                  <span aria-hidden="true" className={`octa grid h-6 w-6 shrink-0 place-items-center font-mono text-xs font-bold ${state === 'wrong' ? 'bg-danger text-white' : state === 'correct' ? 'bg-success text-text-inverse' : 'bg-cyan-500 text-text-inverse'}`}>{i + 1}</span>
                  <span className="flex-1">{itemById(id).text}</span>
                  {!locked && <CloseIcon size={14} className="shrink-0 opacity-60" />}
                </button>
              </li>
            );
          })}
        </ol>
      )}

      {pool.length > 0 && (
        <div className="flex flex-wrap gap-1.5" aria-label={tr('inputHint')}>
          {pool.map(id => (
            <button
              key={id}
              type="button"
              onClick={() => place(id)}
              disabled={locked}
              className="rounded-lg border border-dashed border-border-light bg-surface-900 px-3 py-2 text-[0.8125rem] font-medium text-text-secondary transition-[color,background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-cyan-500/60 hover:bg-surface-800 hover:text-text-primary sm:text-sm"
            >
              {itemById(id).text}
            </button>
          ))}
        </div>
      )}
      <p className="num mt-3 text-xs text-text-muted">
        {placed.length} / {ex.items.length}
      </p>
    </div>
  );
}

/* ── Text / command input ──────────────────────────────────────────────────── */
function TextInput({
  ex,
  value,
  onChange,
  locked,
  reveal,
  lang,
}: {
  ex: Extract<Exercise, { type: 'input' }>;
  value: AnswerValue;
  onChange: (v: AnswerValue) => void;
  locked: boolean;
  reveal?: { answer?: string };
  lang: Lang;
}) {
  const tr = makeT(lang);
  const text = (value as string) ?? '';
  const isRight = locked && Boolean(reveal?.answer) && text.trim().toLowerCase() === reveal!.answer!.toLowerCase();
  return (
    <div>
      <p className="mb-3 text-xs font-medium text-text-secondary">{tr('inputHint')}</p>
      <div className="relative">
      <ChevronRightIcon size={18} aria-hidden="true" className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${isRight ? 'text-success' : 'text-cyan-400'}`} />
      <input
        type="text"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        value={text}
        onChange={e => !locked && onChange(e.target.value)}
        disabled={locked}
        aria-label={tr('typeAnswer')}
        placeholder={tr('typeAnswer')}
        className={`w-full rounded-lg border bg-surface-950 py-3 pl-10 pr-3.5 font-mono text-[0.9375rem] text-white caret-cyan-400 outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-text-muted focus:border-cyan-500/70 focus:ring-4 focus:ring-cyan-500/15 ${
          isRight ? 'border-success/70 bg-success/10' : 'border-border-light'
        }`}
      />
      </div>
      {locked && reveal?.answer && (
        <p className="mt-2 text-sm font-semibold text-success">
          {tr('answerIs')} <span className="font-mono">{reveal.answer}</span>
        </p>
      )}
    </div>
  );
}

/* ── Registry + dispatcher ─────────────────────────────────────────────────── */
export function ExerciseRenderer({
  ex,
  value,
  onChange,
  locked,
  reveal,
  answersOnly = false,
}: {
  ex: Exercise;
  value: AnswerValue | undefined;
  onChange: (v: AnswerValue) => void;
  locked: boolean;
  reveal?: import('@/lib/api').Reveal;
  /** The question itself is already on screen next to the answers. */
  answersOnly?: boolean;
}) {
  const { lang } = useApp();
  const v: AnswerValue = value ?? null;
  const root = useRef<HTMLDivElement>(null);
  const seen = useRef(new WeakMap<Element, string>());

  // Answers cascade in the first time the exercise is actually on screen: a
  // lesson mounts every task up front but shows one step at a time. Checked
  // before paint on each render (a step switch re-renders), so nothing flashes.
  useLayoutEffect(() => {
    const el = root.current;
    if (el && el.getClientRects().length > 0) enterItems(el);
  });

  // After each render, animate the answers whose state just changed: a pick
  // springs its marker, a revealed right answer lifts, a wrong one shudders.
  useEffect(() => {
    root.current?.querySelectorAll('[data-state]').forEach(el => {
      const now = el.getAttribute('data-state') ?? '';
      const before = seen.current.get(el);
      seen.current.set(el, now);
      if (before === undefined || before === now) return;
      if (now === 'selected') pickItem(el);
      else if (now === 'correct') correctItem(el);
      else if (now === 'wrong') wrongItem(el);
    });
  });

  const answers = (
    <>
      {ex.type === 'mc' && (
        <SelectOne ex={ex} value={v} onChange={onChange} locked={locked} reveal={reveal} />
      )}
      {ex.type === 'multi' && (
        <SelectOne ex={ex} value={v} onChange={onChange} locked={locked} reveal={reveal} />
      )}
      {ex.type === 'tf' && (
        <TrueFalse value={v} onChange={onChange} locked={locked} reveal={reveal} lang={lang} />
      )}
      {ex.type === 'match' && (
        <Match ex={ex} value={v} onChange={onChange} locked={locked} reveal={reveal} lang={lang} />
      )}
      {ex.type === 'order' && (
        <Order ex={ex} value={v} onChange={onChange} locked={locked} reveal={reveal} lang={lang} />
      )}
      {ex.type === 'input' && (
        <TextInput ex={ex} value={v} onChange={onChange} locked={locked} reveal={reveal} lang={lang} />
      )}
    </>
  );
  return (
    <div ref={root}>
      {answersOnly ? <div className="flex flex-col gap-4">{answers}</div> : <Question ex={ex}>{answers}</Question>}
    </div>
  );
}
