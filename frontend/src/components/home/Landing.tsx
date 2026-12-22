'use client';
import { useApp } from '@/context/AppContext';
import { makeT, pick } from '@/lib/i18n';
import { isUnder13 } from '@/lib/ageGroups';
import LabPanel from '@/components/labs/LabPanel';
import WifiDemo from '@/components/home/WifiDemo';
import { ButtonLink } from '@/components/ui';
import { ArrowRightIcon } from '@/components/icons';

/**
 * The signed-out home. It has one job: show a newcomer, in the first screen,
 * what they will be able to do, and get them into the one-minute plan. Proof
 * first (the Wi-Fi demo plays by itself), then the month ahead, then a lab
 * they can try without an account.
 */

export default function Landing() {
  const { lang, ageGroup } = useApp();
  const tr = makeT(lang);
  const t = pick(lang);

  const month = [
    {
      when: t('1-kun', 'День 1', 'Day 1'),
      what: t('Firibgar SMS va havolani haqiqiysidan ajratasiz.', 'Отличаете мошенническое SMS и ссылку от настоящих.', 'Tell a scam SMS or link from the real thing.'),
    },
    {
      when: t('1-hafta', 'Неделя 1', 'Week 1'),
      what: t('Hisoblaringizni ikki bosqichli kirish bilan, Wi-Fi’ingizni kuchli parol bilan qulflaysiz.', 'Закрываете аккаунты двухэтапным входом, а Wi-Fi надёжным паролем.', 'Lock your accounts with two-step sign-in and your Wi-Fi with a strong password.'),
    },
    {
      when: t('2-hafta', 'Неделя 2', 'Week 2'),
      what: t('Internet, DNS va Wi-Fi ichidan qanday ishlashini koʻrasiz.', 'Видите, как изнутри работают интернет, DNS и Wi-Fi.', 'See how the internet, DNS and Wi-Fi work from the inside.'),
    },
    {
      when: t('1-oy', 'Месяц 1', 'Month 1'),
      what: t('SQL injection ni oʻz koʻzingiz bilan koʻrasiz va loglardan hujumni topasiz.', 'Своими глазами видите SQL-инъекцию и находите атаку в логах.', 'Watch an SQL injection happen and find an attack in the logs.'),
    },
  ];

  return (
    <div className="flex flex-col gap-20 lg:gap-28">
      <section className="grid grid-cols-1 items-center gap-10 pt-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14 lg:pt-8">
        <div className="flex min-w-0 flex-col items-start gap-6">
          <h1 className="display text-balance">
            {t('Xakerlar qanday ishlashini oʻrganing va ulardan himoyalaning', 'Узнайте, как действуют хакеры, и защититесь от них', 'Learn how hackers work, and how to stop them')}
          </h1>
          <p className="max-w-[46ch] text-lg leading-relaxed text-text-secondary text-pretty">
            {t(
              'Oʻzbek tilida, noldan. Kuniga 10 daqiqa: bir oyda firibgarlikni bir qarashda taniysiz, hisoblaringiz va Wi-Fi’ingizni qulflaysiz, hujum qanday ishlashini oʻz koʻzingiz bilan koʻrasiz.',
              'С нуля, на понятном языке. 10 минут в день: через месяц вы с одного взгляда узнаёте мошенников, закрываете аккаунты и Wi-Fi и своими глазами видите, как работает атака.',
              "From zero, in plain words. 10 minutes a day: in a month you'll spot scams at a glance, lock down your accounts and Wi-Fi, and see with your own eyes how an attack works.",
            )}
          </p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            <ButtonLink href="/start" size="lg" className="max-sm:w-full">
              {t('Rejamni tuzish', 'Составить мой план', 'Build my plan')}
              <span className="font-normal opacity-80">· {t('1 daqiqa', '1 минута', '1 min')}</span>
              <ArrowRightIcon size={18} />
            </ButtonLink>
            <ButtonLink href="/auth" size="lg" variant="secondary" className="max-sm:w-full">
              {t('Hisobim bor', 'У меня есть аккаунт', 'I have an account')}
            </ButtonLink>
          </div>
          <p className="text-sm text-text-muted">{t('Bepul. Oʻzbek, rus va ingliz tilida.', 'Бесплатно. На узбекском, русском и английском.', 'Free. In Uzbek, Russian and English.')}</p>
        </div>
        <div className="min-w-0">
          <WifiDemo />
        </div>
      </section>

      <section aria-labelledby="month-h">
        <h2 id="month-h" className="text-balance text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          {t('Bir oydan keyin nimalarni qila olasiz', 'Что вы сможете через месяц', "What you'll be able to do in a month")}
        </h2>
        <p className="mt-2 max-w-[60ch] text-base text-text-secondary">
          {t('Kuniga 10 daqiqa bilan. Reja javoblaringizga qarab moslashadi.', 'При 10 минутах в день. План подстраивается под ваши ответы.', 'At 10 minutes a day. Your plan adapts to your answers.')}
        </p>
        <ol className="relative mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <span aria-hidden="true" className="absolute inset-x-0 top-[0.6875rem] hidden h-px bg-gradient-to-r from-cyan-400 via-cyan-500/40 to-border lg:block" />
          {month.map((m, i) => (
            <li key={m.when} className="relative flex gap-4 lg:flex-col lg:gap-3">
              <span aria-hidden="true" className={`relative z-10 mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ring-4 ring-bg ${i === 0 ? 'bg-cyan-400' : 'border border-border-light bg-surface-800'}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${i === 0 ? 'bg-text-inverse' : 'bg-cyan-300'}`} />
              </span>
              <span>
                <span className="block text-sm font-semibold text-cyan-300">{m.when}</span>
                <span className="mt-1 block max-w-[34ch] text-base leading-relaxed text-text-primary">{m.what}</span>
              </span>
            </li>
          ))}
        </ol>
        <ButtonLink href="/start" size="lg" variant="secondary" className="mt-8 max-sm:w-full">
          {t('Oʻz rejamni koʻrish', 'Посмотреть мой план', 'See my own plan')} <ArrowRightIcon size={18} />
        </ButtonLink>
      </section>

      <section aria-labelledby="try-h">
        <h2 id="try-h" className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">{tr('landTryLab')}</h2>
        <p className="mb-6 mt-2 max-w-[60ch] text-base text-text-secondary">{tr('labsSubtitle')}</p>
        <LabPanel id="phishing" />
      </section>

      <section aria-labelledby="in-h">
        <h2 id="in-h" className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">{tr('landInside')}</h2>
        <dl className="mt-6 divide-y divide-border border-y border-border">
          {[
            [tr('landDeep'), tr('landDeepBody'), '/learn', tr('navLearn')],
            [tr('labsTitle'), tr('landLabsBody'), '/labs', tr('labOpen')],
            ...(isUnder13(ageGroup) ? [] : [[tr('hmInterviews'), tr('landIvBody'), '/interviews', tr('labOpen')]]),
          ].map(([name, body, href, action]) => (
            <div key={name} className="grid gap-x-8 gap-y-2 py-6 sm:grid-cols-[16rem_minmax(0,1fr)_auto] sm:items-center">
              <dt className="text-lg font-bold text-text-primary">{name}</dt>
              <dd className="max-w-[58ch] text-base leading-relaxed text-text-secondary">{body}</dd>
              <dd><ButtonLink href={href} size="sm" variant="ghost" aria-label={`${action}: ${name}`}>{action} <ArrowRightIcon size={16} /></ButtonLink></dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
