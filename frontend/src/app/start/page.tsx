'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { LANGS, pick, type Lang } from '@/lib/i18n';
import { safeStorage } from '@/lib/safeStorage';
import { updateMe } from '@/lib/api';
import type { AgeGroup } from '@/lib/ageGroups';
import {
  GOAL_XP, PLAN_KEY, asksLevelAndGoal, buildPlan, parseSaved,
  type Answers, type Goal, type Level, type Minutes, type SavedPlan,
} from '@/lib/plan';
import { LABS } from '@/components/labs/meta';
import AgePicker from '@/components/AgePicker';
import LogoMark from '@/components/LogoMark';
import Wordmark from '@/components/Wordmark';
import { ButtonLink } from '@/components/ui';
import {
  ArrowLeftIcon, ArrowRightIcon, BookIcon, BriefcaseIcon, ChatIcon, CheckIcon, LaptopIcon,
  LockIcon, PhoneIcon, ShieldIcon, SparkleIcon, TerminalIcon, TimerIcon,
} from '@/components/icons';

type Step = 'age' | 'level' | 'goal' | 'time' | 'plan';
type IconType = typeof ShieldIcon;

/**
 * First-visit onboarding: who is learning, what they know, why, and how long
 * they can give it a day; then a plan made of the real curriculum, with what
 * they will be able to do at each stage. One question per screen, a pick moves
 * on by itself, Back and Skip are always there. Works signed out: the answers
 * wait in storage and set the account's daily goal once there is one.
 */
export default function StartPage() {
  const { lang, setLang, ageGroup, setAgeGroup, user, setUser } = useApp();
  const t = pick(lang);
  const [answers, setAnswers] = useState<Partial<Answers>>({});
  const [step, setStep] = useState<Step>('age');
  const [picked, setPicked] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // A saved plan opens straight on the plan (the dashboard links here to show it).
  useEffect(() => {
    const saved = parseSaved(safeStorage.get(PLAN_KEY));
    const show = new URLSearchParams(window.location.search).has('plan');
    if (saved && show) {
      setAnswers(saved);
      setStep('plan');
    } else if (ageGroup) setAnswers(a => ({ ...a, age: a.age ?? ageGroup }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Each new question takes focus, so screen readers and keyboards follow along.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [step]);

  const order: Step[] = answers.age && !asksLevelAndGoal(answers.age) ? ['age', 'time', 'plan'] : ['age', 'level', 'goal', 'time', 'plan'];
  const index = order.indexOf(step);
  const questions = order.length - 1;

  const choose = (patch: Partial<Answers>, key: string) => {
    const next = { ...answers, ...patch };
    setAnswers(next);
    setPicked(key);
    // A moment to see the choice land, then the next question.
    window.setTimeout(() => {
      setPicked(null);
      const ord: Step[] = next.age && !asksLevelAndGoal(next.age) ? ['age', 'time', 'plan'] : ['age', 'level', 'goal', 'time', 'plan'];
      const to = ord[ord.indexOf(step) + 1];
      if (to === 'plan') finish(next as Answers);
      setStep(to);
    }, 260);
  };

  const finish = (a: Answers) => {
    const saved: SavedPlan = { ...a, v: 1, at: new Date().toISOString() };
    if (a.age !== ageGroup) setAgeGroup(a.age);
    if (user) {
      updateMe({ daily_goal_xp: GOAL_XP[a.minutes] })
        .then(u => {
          setUser(u);
          safeStorage.set(PLAN_KEY, JSON.stringify({ ...saved, synced: true }));
        })
        .catch(() => {});
    }
    safeStorage.set(PLAN_KEY, JSON.stringify(saved));
  };

  const back = () => setStep(order[Math.max(0, index - 1)]);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col">
      <header className="flex items-center justify-between gap-3">
        <Link href="/" aria-label="CyberQalqon" className="-ml-1 flex min-h-11 items-center gap-2 rounded-lg px-1">
          <LogoMark size={26} />
          <Wordmark className="hidden text-[0.9375rem] min-[420px]:inline" />
        </Link>
        <div className="flex items-center gap-1">
          <div role="group" aria-label={t('Til', 'Язык', 'Language')} className="flex">
            {LANGS.map((l: Lang) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`min-h-11 min-w-10 rounded-md px-2 text-xs font-bold uppercase transition-colors ${lang === l ? 'text-cyan-300' : 'text-text-muted hover:text-text-secondary'}`}
              >
                {l}
              </button>
            ))}
          </div>
          {step !== 'plan' && (
            <Link href="/learn" className="ml-1 inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-2.5 text-sm font-semibold text-text-secondary hover:bg-surface-800 hover:text-text-primary">
              {t('Oʻtkazib yuborish', 'Пропустить', 'Skip')}
            </Link>
          )}
        </div>
      </header>

      {step !== 'plan' && (
        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={back}
            disabled={index === 0}
            aria-label={t('Orqaga', 'Назад', 'Back')}
            className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-lg text-text-secondary transition-colors hover:bg-surface-800 hover:text-text-primary disabled:invisible"
          >
            <ArrowLeftIcon size={20} />
          </button>
          <div
            className="flex flex-1 gap-1.5"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={questions}
            aria-valuenow={index + 1}
            aria-label={t(`${questions} ta savoldan ${index + 1}-savol`, `Вопрос ${index + 1} из ${questions}`, `Question ${index + 1} of ${questions}`)}
          >
            {Array.from({ length: questions }, (_, i) => (
              <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-700">
                <span className={`block h-full rounded-full bg-cyan-400 transition-transform duration-500 ease-out ${i <= index ? 'translate-x-0' : '-translate-x-full'}`} />
              </span>
            ))}
          </div>
        </div>
      )}

      <div key={step} className="start-step mt-8">
        {step === 'age' && (
          <Question
            ref={heading}
            title={t('Kim oʻrganadi?', 'Кто будет учиться?', 'Who is learning?')}
            sub={t('Darslar yoshga qarab boshqacha: bolaga oʻyin, kattaga toʻliq kurs.', 'Уроки зависят от возраста: ребёнку игра, взрослому полный курс.', 'Lessons depend on age: a game for a child, the full course for an adult.')}
          >
            <AgePicker compact value={answers.age ?? null} onChange={(g: AgeGroup) => choose({ age: g }, g)} />
          </Question>
        )}

        {step === 'level' && (
          <Question ref={heading} title={t('Qanchalik bilasiz?', 'Сколько вы уже знаете?', 'How much do you know already?')} sub={t('Toʻgʻri javob yoʻq: reja shunga qarab boshlanadi.', 'Правильного ответа нет: от этого зависит, с чего начнётся план.', 'There is no wrong answer: it decides where your plan starts.')}>
            <Options
              picked={picked ?? answers.level}
              items={[
                { key: 'new', Icon: SparkleIcon, title: t('Hali hech narsa bilmayman', 'Пока ничего не знаю', "I'm starting from zero"), desc: t('Oddiy tilda, hayotiy misollar bilan boshlaymiz.', 'Начнём простым языком, на жизненных примерах.', "We'll start in plain words, with everyday examples.") },
                { key: 'user', Icon: PhoneIcon, title: t('Telefon va kompyuterni yaxshi bilaman', 'Уверенно пользуюсь телефоном и компьютером', "I'm confident with phones and computers"), desc: t('Texnik bilim shart emas.', 'Технические знания не нужны.', 'No technical background needed.') },
                { key: 'it', Icon: LaptopIcon, title: t('IT da oʻqiyman yoki ishlayman', 'Учусь или работаю в IT', 'I study or work in IT'), desc: t('Asoslarni tez oʻtib, xavfsizlikka oʻtamiz.', 'Быстро пройдём основы и перейдём к безопасности.', "We'll move fast through the basics, straight to security.") },
                { key: 'security', Icon: LockIcon, title: t('Xavfsizlikdan xabarim bor', 'Уже немного знаю безопасность', 'I already know some security'), desc: t('Darhol amaliyot: veb hujumlar va monitoring.', 'Сразу к практике: веб-атаки и мониторинг.', 'Straight to practice: web attacks and monitoring.') },
              ]}
              onPick={k => choose({ level: k as Level }, k)}
            />
          </Question>
        )}

        {step === 'goal' && (
          <Question ref={heading} title={t('Nima uchun oʻrganmoqchisiz?', 'Зачем вы хотите учиться?', 'Why do you want to learn?')} sub={t('Reja shu maqsadga olib boradi.', 'План поведёт именно к этой цели.', 'Your plan will lead to exactly this.')}>
            <Options
              picked={picked ?? answers.goal}
              items={[
                { key: 'protect', Icon: ShieldIcon, title: t('Oʻzimni va oilamni himoya qilish', 'Защитить себя и семью', 'Protect myself and my family'), desc: t('Firibgarlar, parollar, Wi-Fi va shaxsiy maʼlumot.', 'Мошенники, пароли, Wi-Fi и личные данные.', 'Scammers, passwords, Wi-Fi and personal data.') },
                { key: 'career', Icon: BriefcaseIcon, title: t('Kiber xavfsizlikda ish topish', 'Найти работу в кибербезопасности', 'Get a job in cybersecurity'), desc: t('SOC tahlilchisi yoki pentester: sinov intervyusigacha.', 'Аналитик SOC или пентестер: вплоть до пробного собеседования.', 'SOC analyst or pentester, all the way to a mock interview.') },
                { key: 'curious', Icon: TerminalIcon, title: t('Xakerlar qanday ishlashini bilish', 'Понять, как действуют хакеры', 'Understand how hackers work'), desc: t('Hujumlarni xavfsiz muhitda oʻz koʻzingiz bilan koʻrasiz.', 'Увидите атаки своими глазами, в безопасной среде.', "You'll watch real attacks play out, safely."), },
                { key: 'study', Icon: BookIcon, title: t('Oʻqish yoki imtihonga tayyorlanish', 'Подготовиться к учёбе или экзамену', 'Prepare for a course or an exam'), desc: t('Tarmoqlar, kriptografiya va veb, tartib bilan.', 'Сети, криптография и веб, по порядку.', 'Networking, cryptography and the web, in order.') },
              ]}
              onPick={k => choose({ goal: k as Goal }, k)}
            />
          </Question>
        )}

        {step === 'time' && (
          <Question ref={heading} title={t('Kuniga qancha vaqt ajrata olasiz?', 'Сколько времени в день готовы уделять?', 'How much time can you give it a day?')} sub={t('Har kuni ozgina, uzoq bir martadan yaxshiroq. Keyin oʻzgartirsa boʻladi.', 'Немного каждый день лучше, чем много один раз. Потом можно изменить.', 'A little every day beats a lot once. You can change it later.')}>
            <Options
              picked={picked ?? (answers.minutes ? String(answers.minutes) : undefined)}
              items={([5, 10, 20, 30] as Minutes[]).map(m => ({
                key: String(m),
                Icon: TimerIcon,
                title: t(`Kuniga ${m} daqiqa`, `${m} минут в день`, `${m} minutes a day`),
                desc: t(
                  `Haftasiga taxminan ${Math.round((m * 7) / 12)} ta dars`,
                  `Примерно ${Math.round((m * 7) / 12)} уроков в неделю`,
                  `About ${Math.round((m * 7) / 12)} lessons a week`,
                ),
                tag: m === 10 ? t('koʻpchilik tanlaydi', 'выбирают чаще всего', 'most popular') : undefined,
              }))}
              onPick={k => choose({ minutes: Number(k) as Minutes }, k)}
            />
          </Question>
        )}

        {step === 'plan' && answers.age && answers.minutes && (
          <PlanView answers={answers as Answers} headingRef={heading} signedIn={Boolean(user)} onRestart={() => setStep('age')} />
        )}
      </div>
    </div>
  );
}

function Question({ title, sub, children, ref }: { title: string; sub: string; children: React.ReactNode; ref: React.Ref<HTMLHeadingElement> }) {
  return (
    <section aria-labelledby="q-h">
      <h1 id="q-h" ref={ref} tabIndex={-1} className="text-balance text-3xl font-bold tracking-tight text-text-primary focus:outline-none sm:text-4xl">
        {title}
      </h1>
      <p className="mt-2 max-w-[52ch] text-base leading-relaxed text-text-secondary">{sub}</p>
      <div className="mt-7">{children}</div>
    </section>
  );
}

function Options({
  items,
  picked,
  onPick,
}: {
  items: { key: string; Icon: IconType; title: string; desc: string; tag?: string }[];
  picked?: string;
  onPick: (key: string) => void;
}) {
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map(({ key, Icon, title, desc, tag }, i) => {
        const on = picked === key;
        return (
          <li key={key} className="start-option" style={{ animationDelay: `${60 + i * 55}ms` }}>
            <button
              type="button"
              onClick={() => onPick(key)}
              aria-pressed={on}
              className={`group flex w-full items-center gap-4 rounded-xl border px-4 py-3.5 text-left transition-[border-color,background-color,transform] duration-200 active:scale-[0.99] ${
                on ? 'border-cyan-400 bg-cyan-500/10' : 'border-border bg-surface-900 hover:border-cyan-500/50 hover:bg-surface-800'
              }`}
            >
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-colors ${on ? 'bg-cyan-400 text-text-inverse' : 'bg-surface-800 text-cyan-300 group-hover:bg-surface-700'}`}>
                {on ? <CheckIcon size={22} /> : <Icon size={22} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base font-semibold text-text-primary">
                  {title}
                  {tag && <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-xs font-semibold text-cyan-300">{tag}</span>}
                </span>
                <span className="mt-0.5 block text-sm leading-snug text-text-secondary">{desc}</span>
              </span>
              <ArrowRightIcon size={18} className="shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-cyan-300" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function PlanView({
  answers,
  headingRef,
  signedIn,
  onRestart,
}: {
  answers: Answers;
  headingRef: React.Ref<HTMLHeadingElement>;
  signedIn: boolean;
  onRestart: () => void;
}) {
  const { lang } = useApp();
  const t = pick(lang);
  const plan = buildPlan(answers);
  const weeks = (a: number, b: number) =>
    a === b ? t(`${a}-hafta`, `${a}-я неделя`, `Week ${a}`) : t(`${a}–${b}-hafta`, `${a}–${b}-я недели`, `Weeks ${a}–${b}`);
  const first = plan.milestones[0];

  return (
    <section aria-labelledby="plan-h">
      <h1 id="plan-h" ref={headingRef} tabIndex={-1} className="text-balance text-3xl font-bold tracking-tight text-text-primary focus:outline-none sm:text-4xl">
        {t('Rejangiz tayyor', 'Ваш план готов', 'Your plan is ready')}
      </h1>
      <p className="num mt-3 flex flex-wrap gap-x-4 gap-y-1 text-base text-text-secondary">
        <span><strong className="text-text-primary">{plan.weeks}</strong> {t('hafta', plan.weeks === 1 ? 'неделя' : plan.weeks < 5 ? 'недели' : 'недель', plan.weeks === 1 ? 'week' : 'weeks')}</span>
        <span><strong className="text-text-primary">{plan.minutes}</strong> {t('daqiqa kuniga', 'минут в день', 'minutes a day')}</span>
        <span><strong className="text-text-primary">{plan.lessons}</strong> {t('ta dars', 'уроков', 'lessons')}</span>
      </p>

      <ol className="relative mt-8 flex flex-col gap-7 pl-8">
        <span aria-hidden="true" className="plan-line absolute bottom-2 left-[0.6875rem] top-2 w-0.5 origin-top rounded-full bg-gradient-to-b from-cyan-400 via-cyan-500/50 to-border" />
        {plan.milestones.map((m, i) => (
          <li key={m.domain} className="plan-stage relative" style={{ animationDelay: `${250 + i * 140}ms` }}>
            <span aria-hidden="true" className={`absolute -left-8 top-0.5 grid h-6 w-6 place-items-center rounded-full ring-4 ring-bg ${i === 0 ? 'bg-cyan-400 text-text-inverse' : 'border border-border-light bg-surface-800 text-text-muted'}`}>
              {i === 0 ? <ArrowRightIcon size={13} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
            </span>
            <p className="num text-sm font-semibold text-cyan-300">{weeks(m.fromWeek, m.toWeek)}</p>
            <h2 className="mt-1 text-lg font-bold leading-snug text-text-primary">{m.title[lang]}</h2>
            <p className="mt-1 max-w-[56ch] text-base leading-relaxed text-text-secondary">{m.outcome[lang]}</p>
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-text-muted">
              <span className="num">{t(`${m.lessons} ta dars`, `${m.lessons} уроков`, `${m.lessons} lessons`)}</span>
              {m.lab && <span>{t('Laboratoriya', 'Лаборатория', 'Lab')}: {LABS[m.lab].title[lang]}</span>}
            </p>
          </li>
        ))}
        {plan.interview && (
          <li className="plan-stage relative" style={{ animationDelay: `${250 + plan.milestones.length * 140}ms` }}>
            <span aria-hidden="true" className="absolute -left-8 top-0.5 grid h-6 w-6 place-items-center rounded-full border border-border-light bg-surface-800 text-text-muted ring-4 ring-bg">
              <ChatIcon size={13} />
            </span>
            <p className="text-sm font-semibold text-cyan-300">{t('Yakunda', 'В конце', 'At the end')}</p>
            <h2 className="mt-1 text-lg font-bold leading-snug text-text-primary">{t('Sinov intervyusi: SOC tahlilchisi', 'Пробное собеседование: аналитик SOC', 'Mock interview: SOC analyst')}</h2>
            <p className="mt-1 max-w-[56ch] text-base leading-relaxed text-text-secondary">
              {t('Haqiqiy suhbat formatida savollar, jonli hodisa va kod, oxirida baholash varaqasi.', 'Вопросы как на настоящем собеседовании, живой инцидент и код, в конце оценочный лист.', 'Real interview questions, a live incident and code, with a scorecard at the end.')}
            </p>
          </li>
        )}
      </ol>

      <div className="plan-stage mt-10 rounded-xl border border-border bg-surface-900 p-5" style={{ animationDelay: `${400 + plan.milestones.length * 140}ms` }}>
        <p className="text-base leading-relaxed text-text-secondary">
          {t(
            `Har kuni ${plan.minutes} daqiqa: bitta dars yoki qisqa takrorlash. Kunlik maqsadingiz ${plan.goalXp} XP, ketma-ket kunlar seriyangizni oshiradi.`,
            `Каждый день ${plan.minutes} минут: один урок или короткое повторение. Цель на день ${plan.goalXp} XP, дни подряд растят вашу серию.`,
            `${plan.minutes} minutes a day: one lesson or a quick review. Your daily goal is ${plan.goalXp} XP, and days in a row grow your streak.`,
          )}
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <ButtonLink href={plan.firstHref} size="lg" className="max-sm:w-full">
            {t('Birinchi darsni boshlash', 'Начать первый урок', 'Start the first lesson')} <ArrowRightIcon size={18} />
          </ButtonLink>
          {signedIn ? (
            <ButtonLink href="/" size="lg" variant="secondary" className="max-sm:w-full">{t('Bosh sahifaga', 'На главную', 'Go to my dashboard')}</ButtonLink>
          ) : (
            <ButtonLink href={`/auth?mode=register&next=${encodeURIComponent(plan.firstHref)}`} size="lg" variant="secondary" className="max-sm:w-full">
              {t('Rejani saqlash: bepul hisob', 'Сохранить план: бесплатный аккаунт', 'Save my plan: free account')}
            </ButtonLink>
          )}
        </div>
        <p className="mt-3 text-sm text-text-muted">
          {t('Boshlanishi', 'Начинаем с темы', 'You start with')}: {first.title[lang]}.{' '}
          <button type="button" onClick={onRestart} className="font-semibold text-text-secondary underline-offset-4 hover:text-text-primary hover:underline">
            {t('Javoblarni oʻzgartirish', 'Изменить ответы', 'Change my answers')}
          </button>
        </p>
      </div>
    </section>
  );
}
