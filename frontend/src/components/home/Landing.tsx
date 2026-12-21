'use client';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { makeT } from '@/lib/i18n';
import { isUnder13 } from '@/lib/ageGroups';
import AgePicker from '@/components/AgePicker';
import LabPanel from '@/components/labs/LabPanel';
import { FlowBlock } from '@/components/LessonBlocks';
import { ButtonLink } from '@/components/ui';
import { ArrowRightIcon } from '@/components/icons';

/** A short real diagram in the same format lessons use. */
const DEMO = {
  uz: `title: Ikki bosqichli kirish parol oʻgʻirlansa ham himoya qiladi
actors: Hujumchi, Sayt, Telefoningiz
1x>2: Oʻgʻirlangan parol | Hujumchi parolni sizib chiqqan bazadan topdi va kiritdi.
2->3: Kirishni tasdiqlaysizmi? | Parol toʻgʻri, lekin sayt ikkinchi belgini soʻraydi.
3=>2: Rad etildi | Siz kirmagansiz, shuning uchun «yoʻq» deysiz.
2->1: Kirish taqiqlandi | Bitta parol yetarli boʻlmadi. Endi parolni almashtiring.`,
  ru: `title: Двухэтапный вход спасает, даже если пароль украли
actors: Злоумышленник, Сайт, Ваш телефон
1x>2: Украденный пароль | Злоумышленник нашёл пароль в утёкшей базе и ввёл его.
2->3: Подтвердить вход? | Пароль верный, но сайт просит второе подтверждение.
3=>2: Отклонено | Вы не входили, поэтому нажимаете «нет».
2->1: Вход запрещён | Одного пароля не хватило. Теперь смените его.`,
  en: `title: Two-step sign-in protects you even if your password is stolen
actors: Attacker, Website, Your phone
1x>2: Stolen password | The attacker found the password in a leaked database and typed it in.
2->3: Approve this sign-in? | The password is right, but the site asks for a second confirmation.
3=>2: Denied | You did not try to sign in, so you tap “no”.
2->1: Sign-in blocked | One password was not enough. Now change it.`,
};

export default function Landing() {
  const { lang, ageGroup, setAgeGroup } = useApp();
  const tr = makeT(lang);
  const router = useRouter();

  return (
    <div className="flex flex-col gap-20 lg:gap-28">
      <section className="grid grid-cols-1 items-center gap-10 pt-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14 lg:pt-10">
        <div className="flex min-w-0 flex-col items-start gap-6">
          <h1 className="display">{tr('heroTitle')}</h1>
          <p className="max-w-[46ch] text-lg leading-relaxed text-text-secondary text-pretty">{tr('heroBody')}</p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/auth" size="lg">{tr('ctaStart')} <ArrowRightIcon size={18} /></ButtonLink>
            <ButtonLink href="/labs" size="lg" variant="secondary">{tr('labsTitle')}</ButtonLink>
          </div>
        </div>
        <div className="min-w-0"><FlowBlock key={lang} source={DEMO[lang]} /></div>
      </section>

      <section aria-labelledby="try-h">
        <h2 id="try-h" className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">{tr('landTryLab')}</h2>
        <p className="mb-6 mt-2 max-w-[60ch] text-base text-text-secondary">{tr('labsSubtitle')}</p>
        <LabPanel id="phishing" />
      </section>

      <section aria-labelledby="age-h">
        <h2 id="age-h" className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">{tr('agePickTitle')}</h2>
        <p className="mb-6 mt-2 max-w-[60ch] text-base text-text-secondary">{tr('agePickSubtitle')}</p>
        <AgePicker
          value={ageGroup}
          onChange={g => {
            setAgeGroup(g);
            router.push('/learn');
          }}
        />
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
