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

type L = { uz: string; ru: string };
export const say = (lang: Lang, s: L) => (lang === 'ru' ? s.ru : s.uz);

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
    label: { uz: 'Oʻrganish', ru: 'Обучение' },
    href: '/learn',
    Icon: BookIcon,
    links: [
      {
        href: '/learn',
        title: { uz: 'Kurslar', ru: 'Курсы' },
        desc: { uz: 'Yoʻnalishlar, darslar va tayyorgarlik rejalari', ru: 'Треки, уроки и планы подготовки' },
        Icon: BookIcon,
        also: ['/modules', '/kit'],
      },
      {
        href: '/review',
        title: { uz: 'Xatolar ustida ishlash', ru: 'Работа над ошибками' },
        desc: { uz: 'Adashgan savollaringiz qisqa takrorda', ru: 'Ваши ошибки в коротком повторении' },
        Icon: RefreshIcon,
        also: ['/practice'],
      },
    ],
    feature: {
      title: { uz: 'Har bir dars: rasm, animatsiya, amaliyot', ru: 'Каждый урок: схемы, анимация, практика' },
      body: { uz: 'Nazariya qisqa qadamlarda, oʻrtada interaktiv laboratoriya.', ru: 'Теория короткими шагами, посередине интерактивная лаборатория.' },
      href: '/learn',
      cta: { uz: 'Kurslarni ochish', ru: 'Открыть курсы' },
    },
  },
  {
    key: 'practice',
    label: { uz: 'Mashq', ru: 'Практика' },
    href: '/problems',
    Icon: TargetIcon,
    links: [
      {
        href: '/problems',
        title: { uz: 'Mashq arenasi', ru: 'Арена практики' },
        desc: { uz: 'Mavzular boʻyicha masalalar, yulduzlar va kombo', ru: 'Задачи по темам, звёзды и комбо' },
        Icon: TargetIcon,
      },
      {
        href: '/challenges',
        title: { uz: 'Kod masalalari', ru: 'Задачи на код' },
        desc: { uz: 'Python va SQL: brauzerda yozing va sinang', ru: 'Python и SQL: пишите и проверяйте в браузере' },
        Icon: CodeIcon,
      },
      {
        href: '/labs',
        title: { uz: 'Vizual laboratoriya', ru: 'Визуальная лаборатория' },
        desc: { uz: 'Fishing, parollar, tarmoq, shifrlash: jonli', ru: 'Фишинг, пароли, сеть, шифрование вживую' },
        Icon: FlaskIcon,
      },
    ],
    feature: {
      title: { uz: 'Bugungi missiya', ru: 'Миссия дня' },
      body: { uz: 'Har kuni yangi besh masala. Ketma-ket toʻgʻri javob kombo beradi.', ru: 'Каждый день пять новых задач. Верные ответы подряд дают комбо.' },
      href: '/problems',
      cta: { uz: 'Arenaga kirish', ru: 'Войти на арену' },
    },
  },
  {
    key: 'labs',
    label: { uz: 'Laboratoriya', ru: 'Лаборатории' },
    href: '/labs',
    Icon: FlaskIcon,
    fresh: true,
  },
  {
    key: 'trials',
    label: { uz: 'Sinov', ru: 'Испытания' },
    href: '/assessments',
    Icon: ChatIcon,
    links: [
      {
        href: '/assessments',
        title: { uz: 'Nazorat testlari', ru: 'Контрольные тесты' },
        desc: { uz: 'Bilimingizni vaqt bilan tekshiring', ru: 'Проверьте знания на время' },
        Icon: TargetIcon,
      },
      {
        href: '/interviews',
        title: { uz: 'Intervyu', ru: 'Интервью' },
        desc: { uz: 'Sizga moslashadigan suhbat: “nega?” savollari bilan', ru: 'Собеседование, которое подстраивается под вас' },
        Icon: ChatIcon,
      },
    ],
    feature: {
      title: { uz: 'Intervyuer sizni tinglaydi', ru: 'Интервьюер слушает вас' },
      body: { uz: 'Toʻgʻri javobdan keyin savol qiyinlashadi, keyin “nega?” deb soʻraydi.', ru: 'После верного ответа вопрос сложнее, а потом звучит «почему?».' },
      href: '/interviews',
      cta: { uz: 'Intervyuga tayyorlanish', ru: 'Подготовиться к интервью' },
    },
  },
  {
    key: 'progress',
    label: { uz: 'Natijalar', ru: 'Прогресс' },
    href: '/profile',
    Icon: UserIcon,
    links: [
      {
        href: '/profile',
        title: { uz: 'Mening natijalarim', ru: 'Мои результаты' },
        desc: { uz: 'Daraja, seriya, nishonlar va koʻnikmalar', ru: 'Уровень, серия, значки и навыки' },
        Icon: UserIcon,
      },
      {
        href: '/leaderboard',
        title: { uz: 'Reyting', ru: 'Рейтинг' },
        desc: { uz: 'Hafta yetakchilari va seriya chempionlari', ru: 'Лидеры недели и чемпионы серий' },
        Icon: TrophyIcon,
      },
    ],
    feature: {
      title: { uz: 'Shohsupaga chiqing', ru: 'Поднимитесь на пьедестал' },
      body: { uz: 'Har bir yechim ball beradi, har kuni seriyani uzaytiradi.', ru: 'Каждое решение даёт очки, каждый день продлевает серию.' },
      href: '/leaderboard',
      cta: { uz: 'Reytingni koʻrish', ru: 'Смотреть рейтинг' },
    },
  },
];

export const HOME_TAB = { href: '/', label: { uz: 'Bosh sahifa', ru: 'Главная' }, Icon: HomeIcon };

export { activeGroup, inGroup, onLink } from '@/lib/navMatch';
