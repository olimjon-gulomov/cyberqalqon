import type { ComponentType } from 'react';
import type { Lang } from '@/lib/i18n';
import {
  BookIcon,
  ChatIcon,
  CodeIcon,
  FlaskIcon,
  HomeIcon,
  RefreshIcon,
  TargetIcon,
  TrophyIcon,
  UserIcon,
} from '@/components/nav/navIcons';

type L = { uz: string; ru: string; en: string };
export const say = (lang: Lang, s: L) => s[lang];

export type NavIcon = ComponentType<{ size?: number; className?: string }>;

export interface NavLink {
  href: string;
  title: L;
  desc: L;
  Icon: NavIcon;
  /** Sub-routes that count as being on this page. */
  also?: string[];
}

export type NavArtKind = 'learn' | 'practice' | 'labs' | 'trials' | 'progress';

export interface NavGroup {
  key: NavArtKind;
  label: L;
  /** Where the bottom tab and the plain link go. */
  href: string;
  Icon: NavIcon;
  /** A group with links opens a menu on desktop; one without is a plain link. */
  links?: NavLink[];
  /** The illustrated card on the right of the menu. */
  feature?: { title: L; body: L; href: string; cta: L };
  /** A small live dot next to the label: something new is there. */
  fresh?: boolean;
}

/**
 * The site's map, shared by the desktop bar (menus), the phone sheet and the
 * bottom tabs. The logo is the way home, so the bar lists places to work.
 */
export const NAV: NavGroup[] = [
  {
    key: 'learn',
    label: { uz: 'Oʻrganish', ru: 'Обучение', en: 'Learn' },
    href: '/learn',
    Icon: BookIcon,
    links: [
      {
        href: '/learn',
        title: { uz: 'Kurslar', ru: 'Курсы', en: 'Courses' },
        desc: { uz: 'Yoʻnalishlar, darslar va tayyorgarlik rejalari', ru: 'Треки, уроки и планы подготовки', en: 'Tracks, lessons and study plans' },
        Icon: BookIcon,
        also: ['/modules', '/kit'],
      },
      {
        href: '/review',
        title: { uz: 'Xatolar ustida ishlash', ru: 'Работа над ошибками', en: 'Fix your mistakes' },
        desc: { uz: 'Adashgan savollaringiz qisqa takrorda', ru: 'Ваши ошибки в коротком повторении', en: 'Your wrong answers in a short review' },
        Icon: RefreshIcon,
        also: ['/practice'],
      },
    ],
    feature: {
      title: { uz: 'Har bir dars: rasm, animatsiya, amaliyot', ru: 'Каждый урок: схемы, анимация, практика', en: 'Every lesson: diagrams, animation, practice' },
      body: { uz: 'Nazariya qisqa qadamlarda, oʻrtada interaktiv laboratoriya.', ru: 'Теория короткими шагами, посередине интерактивная лаборатория.', en: 'Theory in short steps, with an interactive lab in the middle.' },
      href: '/learn',
      cta: { uz: 'Kurslarni ochish', ru: 'Открыть курсы', en: 'Open courses' },
    },
  },
  {
    key: 'practice',
    label: { uz: 'Mashq', ru: 'Практика', en: 'Practice' },
    href: '/problems',
    Icon: TargetIcon,
    links: [
      {
        href: '/problems',
        title: { uz: 'Mashq arenasi', ru: 'Арена практики', en: 'Practice arena' },
        desc: { uz: 'Mavzular boʻyicha masalalar, yulduzlar va kombo', ru: 'Задачи по темам, звёзды и комбо', en: 'Tasks by topic, stars and combos' },
        Icon: TargetIcon,
      },
      {
        href: '/challenges',
        title: { uz: 'Kod masalalari', ru: 'Задачи на код', en: 'Code tasks' },
        desc: { uz: 'Python va SQL: brauzerda yozing va sinang', ru: 'Python и SQL: пишите и проверяйте в браузере', en: 'Python and SQL: write and test in the browser' },
        Icon: CodeIcon,
      },
      {
        href: '/labs',
        title: { uz: 'Vizual laboratoriya', ru: 'Визуальная лаборатория', en: 'Visual lab' },
        desc: { uz: 'Fishing, parollar, tarmoq, shifrlash: jonli', ru: 'Фишинг, пароли, сеть, шифрование вживую', en: 'Phishing, passwords, networks and encryption, live' },
        Icon: FlaskIcon,
      },
    ],
    feature: {
      title: { uz: 'Bugungi missiya', ru: 'Миссия дня', en: 'Mission of the day' },
      body: { uz: 'Har kuni yangi besh masala. Ketma-ket toʻgʻri javob kombo beradi.', ru: 'Каждый день пять новых задач. Верные ответы подряд дают комбо.', en: 'Five new tasks every day. Correct answers in a row build a combo.' },
      href: '/problems',
      cta: { uz: 'Arenaga kirish', ru: 'Войти на арену', en: 'Enter the arena' },
    },
  },
  {
    key: 'labs',
    label: { uz: 'Laboratoriya', ru: 'Лаборатории', en: 'Labs' },
    href: '/labs',
    Icon: FlaskIcon,
    fresh: true,
  },
  {
    key: 'trials',
    label: { uz: 'Sinov', ru: 'Испытания', en: 'Trials' },
    href: '/assessments',
    Icon: ChatIcon,
    links: [
      {
        href: '/assessments',
        title: { uz: 'Nazorat testlari', ru: 'Контрольные тесты', en: 'Assessments' },
        desc: { uz: 'Bilimingizni vaqt bilan tekshiring', ru: 'Проверьте знания на время', en: 'Test your knowledge against the clock' },
        Icon: TargetIcon,
      },
      {
        href: '/interviews',
        title: { uz: 'Intervyu', ru: 'Интервью', en: 'Interview' },
        desc: { uz: 'Sizga moslashadigan suhbat: “nega?” savollari bilan', ru: 'Собеседование, которое подстраивается под вас', en: 'An interview that adapts to you' },
        Icon: ChatIcon,
      },
    ],
    feature: {
      title: { uz: 'Intervyuer sizni tinglaydi', ru: 'Интервьюер слушает вас', en: 'The interviewer listens' },
      body: { uz: 'Toʻgʻri javobdan keyin savol qiyinlashadi, keyin “nega?” deb soʻraydi.', ru: 'После верного ответа вопрос сложнее, а потом звучит «почему?».', en: 'After a correct answer the question gets harder, then comes “why?”.' },
      href: '/interviews',
      cta: { uz: 'Intervyuga tayyorlanish', ru: 'Подготовиться к интервью', en: 'Prepare for the interview' },
    },
  },
  {
    key: 'progress',
    label: { uz: 'Natijalar', ru: 'Прогресс', en: 'Progress' },
    href: '/profile',
    Icon: UserIcon,
    links: [
      {
        href: '/profile',
        title: { uz: 'Mening natijalarim', ru: 'Мои результаты', en: 'My results' },
        desc: { uz: 'Daraja, seriya, nishonlar va koʻnikmalar', ru: 'Уровень, серия, значки и навыки', en: 'Level, streak, badges and skills' },
        Icon: UserIcon,
      },
      {
        href: '/leaderboard',
        title: { uz: 'Reyting', ru: 'Рейтинг', en: 'Leaderboard' },
        desc: { uz: 'Hafta yetakchilari va seriya chempionlari', ru: 'Лидеры недели и чемпионы серий', en: 'Weekly leaders and streak champions' },
        Icon: TrophyIcon,
      },
    ],
    feature: {
      title: { uz: 'Shohsupaga chiqing', ru: 'Поднимитесь на пьедестал', en: 'Climb the podium' },
      body: { uz: 'Har bir yechim ball beradi, har kuni seriyani uzaytiradi.', ru: 'Каждое решение даёт очки, каждый день продлевает серию.', en: 'Every solution earns points, every day extends your streak.' },
      href: '/leaderboard',
      cta: { uz: 'Reytingni koʻrish', ru: 'Смотреть рейтинг', en: 'View leaderboard' },
    },
  },
];

export const HOME_TAB = { href: '/', label: { uz: 'Bosh sahifa', ru: 'Главная', en: 'Home' }, Icon: HomeIcon };

export { activeGroup, inGroup, onLink } from '@/lib/navMatch';
