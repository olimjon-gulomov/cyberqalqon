/**
 * The personal plan a newcomer gets from three questions (who is learning,
 * how much they know, why), plus how long they can give it each day. Pure and
 * static: the plan is built in the browser from the curriculum's real domains,
 * so it appears instantly even while the free API is still waking up.
 *
 * Lesson counts mirror backend/curriculum (plan.test.ts checks the slugs
 * exist there). Minutes are an honest average: reading plus the tasks.
 */
import type { AgeGroup } from './ageGroups.ts';
import type { Lang } from './i18n.ts';
import type { LabId } from './blocks.ts';

type Text = Record<Lang, string>;

export type Level = 'new' | 'user' | 'it' | 'security';
export type Goal = 'protect' | 'career' | 'curious' | 'study';
export type Minutes = 5 | 10 | 20 | 30;

export const LEVELS: Level[] = ['new', 'user', 'it', 'security'];
export const GOALS: Goal[] = ['protect', 'career', 'curious', 'study'];
export const MINUTES: Minutes[] = [5, 10, 20, 30];

/** Daily minutes to the account's daily XP goal (the goals the profile offers). */
export const GOAL_XP: Record<Minutes, number> = { 5: 10, 10: 20, 20: 30, 30: 50 };

/** One lesson with its tasks, on average. */
export const LESSON_MINUTES = 12;

export interface Answers {
  age: AgeGroup;
  level?: Level;
  goal?: Goal;
  minutes: Minutes;
}

interface Stage {
  /** Domain slug in the curriculum. */
  domain: string;
  title: Text;
  /** What the learner can do after it. Written as an ability, not a topic. */
  outcome: Text;
  lessons: number;
  /** The first lesson of the domain. */
  first: string;
  lab?: LabId;
}

export const STAGES: Record<string, Stage> = {
  'phishing-awareness': {
    domain: 'phishing-awareness', lessons: 4, first: 'read-the-message', lab: 'phishing',
    title: { uz: 'Phishing va ijtimoiy muhandislik', ru: 'Фишинг и социальная инженерия', en: 'Phishing and social engineering' },
    outcome: {
      uz: 'Firibgar SMS, xat va havolani bir qarashda ajratasiz.',
      ru: 'С одного взгляда отличаете мошенническое SMS, письмо и ссылку.',
      en: 'Spot a scam SMS, email or link at a glance.',
    },
  },
  'privacy-data': {
    domain: 'privacy-data', lessons: 4, first: 'personal-data-basics',
    title: { uz: 'Maxfiylik va maʼlumot himoyasi', ru: 'Приватность и защита данных', en: 'Privacy and data protection' },
    outcome: {
      uz: 'Shaxsiy maʼlumotingizni yopasiz va u sizib chiqsa nima qilishni bilasiz.',
      ru: 'Закрываете личные данные и знаете, что делать, если они утекли.',
      en: 'Lock down your personal data and know what to do if it leaks.',
    },
  },
  fundamentals: {
    domain: 'fundamentals', lessons: 8, first: 'what-is-cybersecurity', lab: 'password',
    title: { uz: 'Kiber xavfsizlik asoslari', ru: 'Основы кибербезопасности', en: 'Cybersecurity basics' },
    outcome: {
      uz: 'Hujumlar qanday ishlashini tushunasiz, parol va ikki bosqichli kirishni toʻgʻri sozlaysiz.',
      ru: 'Понимаете, как устроены атаки, и правильно настраиваете пароли и двухэтапный вход.',
      en: 'Understand how attacks work, and set up passwords and two-step sign-in properly.',
    },
  },
  networking: {
    domain: 'networking', lessons: 13, first: 'intro-to-networking', lab: 'firewall',
    title: { uz: 'Tarmoqlar', ru: 'Сети', en: 'Networking' },
    outcome: {
      uz: 'Internet, Wi-Fi va DNS ichidan qanday ishlashini koʻrasiz.',
      ru: 'Видите, как изнутри работают интернет, Wi-Fi и DNS.',
      en: 'See how the internet, Wi-Fi and DNS work from the inside.',
    },
  },
  linux: {
    domain: 'linux', lessons: 9, first: 'linux-basics', lab: 'terminal',
    title: { uz: 'Linux', ru: 'Linux', en: 'Linux' },
    outcome: {
      uz: 'Terminalda ishlaysiz, fayl huquqlari va loglarni oʻqiysiz.',
      ru: 'Работаете в терминале, читаете права файлов и логи.',
      en: 'Work in the terminal and read file permissions and logs.',
    },
  },
  'web-security': {
    domain: 'web-security', lessons: 9, first: 'what-is-sql-injection', lab: 'sqli',
    title: { uz: 'Veb xavfsizlik', ru: 'Веб-безопасность', en: 'Web security' },
    outcome: {
      uz: 'SQL injection va XSS ni oʻz koʻzingiz bilan koʻrasiz va ularni yopasiz.',
      ru: 'Своими глазами видите SQL-инъекцию и XSS и закрываете их.',
      en: 'Watch SQL injection and XSS happen, then close them.',
    },
  },
  crypto: {
    domain: 'crypto', lessons: 5, first: 'hashing-vs-encryption', lab: 'cipher',
    title: { uz: 'Kriptografiya', ru: 'Криптография', en: 'Cryptography' },
    outcome: {
      uz: 'Hash, shifrlash va sertifikatlarga nega ishonsa boʻlishini tushunasiz.',
      ru: 'Понимаете, почему хешам, шифрованию и сертификатам можно доверять.',
      en: 'Understand why hashes, encryption and certificates can be trusted.',
    },
  },
  'defensive-security': {
    domain: 'defensive-security', lessons: 8, first: 'defense-in-depth', lab: 'logs',
    title: { uz: 'Himoya va monitoring', ru: 'Защита и мониторинг', en: 'Defense and monitoring' },
    outcome: {
      uz: 'SOC tahlilchisi kabi loglardan hujumni topib, unga javob berasiz.',
      ru: 'Находите атаку в логах и реагируете на неё, как аналитик SOC.',
      en: 'Find an attack in the logs and respond to it like a SOC analyst.',
    },
  },
  'ethical-testing': {
    domain: 'ethical-testing', lessons: 7, first: 'ethics-and-authorization', lab: 'attack',
    title: { uz: 'Etik test', ru: 'Этичное тестирование', en: 'Ethical hacking' },
    outcome: {
      uz: 'Ruxsat bilan sinashni oʻrganasiz: razvedka, tekshiruv va aniq hisobot.',
      ru: 'Учитесь тестировать с разрешением: разведка, проверка и понятный отчёт.',
      en: 'Learn to test with permission: recon, checks and a clear report.',
    },
  },
  'teens-digital': {
    domain: 'teens-digital', lessons: 5, first: 'digital-footprint',
    title: { uz: 'Oʻsmirning raqamli hayoti', ru: 'Цифровая жизнь подростка', en: "A teen's digital life" },
    outcome: {
      uz: 'Raqamli izingizni nazorat qilasiz va hisoblaringizni oʻgʻirlashdan saqlaysiz.',
      ru: 'Контролируете цифровой след и защищаете аккаунты от угона.',
      en: 'Control your digital footprint and keep your accounts from being taken over.',
    },
  },
  'kids-online': {
    domain: 'kids-online', lessons: 5, first: 'strong-passwords-kids',
    title: { uz: 'Internetda xavfsizlik', ru: 'Безопасность в интернете', en: 'Online safety' },
    outcome: {
      uz: 'Kuchli parol tuzasiz, aldov xabarlarni taniysiz va oʻyin chatida ehtiyot boʻlasiz.',
      ru: 'Придумываете крепкий пароль, узнаёте обманные сообщения и осторожны в игровом чате.',
      en: 'Make a strong password, recognise tricky messages and stay careful in game chat.',
    },
  },
  'kids-first-steps': {
    domain: 'kids-first-steps', lessons: 4, first: 'secret-words',
    title: { uz: 'Birinchi qadamlar', ru: 'Первые шаги', en: 'First steps' },
    outcome: {
      uz: 'Maxfiy soʻz, kattalardan soʻrash va internetda mehribon boʻlish qoidalarini bilasiz.',
      ru: 'Знаете правила: секретное слово, спросить взрослого и быть добрым в сети.',
      en: 'Know the rules: a secret word, ask a grown-up, and be kind online.',
    },
  },
  'parents-early': {
    domain: 'parents-early', lessons: 4, first: 'screens-at-1-4',
    title: { uz: 'Kichkintoy va raqamli dunyo', ru: 'Малыш и цифровой мир', en: 'Little ones and the digital world' },
    outcome: {
      uz: 'Kichkintoyingiz uchun ekran, qurilma va rasmlarni xavfsiz sozlaysiz.',
      ru: 'Безопасно настраиваете экран, устройство и фотографии для малыша.',
      en: 'Set up screens, the device and photos safely for your little one.',
    },
  },
};

const ADULT: Record<Goal, string[]> = {
  protect: ['phishing-awareness', 'privacy-data', 'fundamentals'],
  career: ['fundamentals', 'networking', 'linux', 'web-security', 'defensive-security'],
  curious: ['fundamentals', 'web-security', 'ethical-testing'],
  study: ['fundamentals', 'networking', 'crypto', 'web-security'],
};

const TEEN: Record<Goal, string[]> = {
  protect: ['teens-digital', 'phishing-awareness', 'privacy-data'],
  career: ['teens-digital', 'fundamentals', 'web-security'],
  curious: ['teens-digital', 'fundamentals', 'web-security'],
  study: ['teens-digital', 'fundamentals', 'networking'],
};

const CHILD: Partial<Record<AgeGroup, string[]>> = {
  '1-4': ['parents-early'],
  '5-7': ['kids-first-steps'],
  '8-12': ['kids-online', 'phishing-awareness'],
};

/** Younger groups answer only "who" and "how long": the rest does not apply. */
export const asksLevelAndGoal = (age: AgeGroup) => age === '18+' || age === '13-17';

export interface Milestone extends Stage {
  /** Week the stage starts and ends in, counted from 1. */
  fromWeek: number;
  toWeek: number;
}

export interface Plan {
  milestones: Milestone[];
  lessons: number;
  weeks: number;
  minutes: Minutes;
  goalXp: number;
  /** Where "start" goes: the first lesson of the first stage. */
  firstHref: string;
  /** Adults aiming for a job finish with a mock interview. */
  interview: boolean;
}

function stagesFor(a: Answers): string[] {
  if (!asksLevelAndGoal(a.age)) return CHILD[a.age] ?? ['kids-online'];
  const goal = a.goal ?? 'protect';
  let list = [...(a.age === '18+' ? ADULT : TEEN)[goal]];
  // People who already work in IT or security skip what they know. Protecting
  // yourself starts from the scams either way: everyone falls for them.
  if (a.age === '18+' && goal !== 'protect') {
    if (a.level === 'it' || a.level === 'security') list = list.filter(s => s !== 'fundamentals');
    if (a.level === 'security') list = list.filter(s => s !== 'networking' && s !== 'linux');
    if (!list.length) list = ['defensive-security'];
  }
  return list;
}

export function buildPlan(a: Answers): Plan {
  const perDay = a.minutes;
  let minutesSoFar = 0;
  const milestones = stagesFor(a).map(slug => {
    const s = STAGES[slug];
    const fromDay = Math.floor(minutesSoFar / perDay) + 1;
    minutesSoFar += s.lessons * LESSON_MINUTES;
    const toDay = Math.max(fromDay, Math.ceil(minutesSoFar / perDay));
    return { ...s, fromWeek: Math.ceil(fromDay / 7), toWeek: Math.ceil(toDay / 7) };
  });
  const lessons = milestones.reduce((n, m) => n + m.lessons, 0);
  return {
    milestones,
    lessons,
    weeks: milestones[milestones.length - 1].toWeek,
    minutes: a.minutes,
    goalXp: GOAL_XP[a.minutes],
    firstHref: `/modules/${milestones[0].first}`,
    interview: a.age === '18+' && a.goal === 'career',
  };
}

/* ── Storage ─────────────────────────────────────────────────────────────── */

export const PLAN_KEY = 'cq_plan';

export interface SavedPlan extends Answers {
  v: 1;
  at: string;
  /** Set once the daily goal has been written to the account. */
  synced?: boolean;
}

export function parseSaved(raw: string | null): SavedPlan | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw);
    if (p?.v !== 1 || !MINUTES.includes(p.minutes) || typeof p.age !== 'string') return null;
    if (p.level !== undefined && !LEVELS.includes(p.level)) return null;
    if (p.goal !== undefined && !GOALS.includes(p.goal)) return null;
    return p as SavedPlan;
  } catch {
    return null;
  }
}
