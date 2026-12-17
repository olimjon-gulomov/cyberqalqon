'use client';
import { useState } from 'react';
import { Button } from '@/components/ui';
import { CheckIcon } from '@/components/icons';
import { Note, pick, type LabProps } from './parts';

interface Part { text: string; sign?: string }
interface Mail { from: Part; subject: Part; body: Part[]; phishing: boolean; verdict: string }

export default function PhishingLab({ lang, onSolved }: LabProps) {
  const t = pick(lang);
  const mails: Mail[] = [
    {
      phishing: true,
      from: { text: t('Pochta Xizmati <info@pochta-uz.delivery-pay.example>', 'Служба доставки <info@pochta-uz.delivery-pay.example>'), sign: t('Domen oxiridan oʻqiladi: bu delivery-pay.example, pochta emas.', 'Домен читают с конца: это delivery-pay.example, а не почта.') },
      subject: { text: t('Posilkangiz ushlab qolindi', 'Ваша посылка задержана') },
      body: [
        { text: t('Hurmatli mijoz!', 'Уважаемый клиент!'), sign: t('Umumiy murojaat: haqiqiy xizmat ismingizni yoki buyurtma raqamini yozadi.', 'Безличное обращение: настоящая служба укажет имя или номер заказа.') },
        { text: t('Posilkangiz omborda. Yetkazish uchun 12 000 soʻm toʻlang.', 'Посылка на складе. Для доставки оплатите 12 000 сум.') },
        { text: t('2 soat ichida toʻlamasangiz, u qaytariladi.', 'Если не оплатить за 2 часа, она уедет обратно.'), sign: t('Shoshiltirish: oʻylashga vaqt qoldirmaslik uchun.', 'Спешка: чтобы у вас не было времени подумать.') },
        { text: 'http://pochta-uz.delivery-pay.example/karta', sign: t('Havola karta maʼlumotini soʻraydigan begona saytga olib boradi.', 'Ссылка ведёт на чужой сайт, который попросит данные карты.') },
      ],
      verdict: t('Kichik summa va shoshilinchlik karta maʼlumotini olish uchun. Posilkani xizmatning oʻz ilovasidan tekshiring.', 'Маленькая сумма и спешка нужны, чтобы получить данные карты. Проверяйте посылку в приложении самой службы.'),
    },
    {
      phishing: false,
      from: { text: 'GitHub <noreply@github.com>' },
      subject: { text: t('Hisobingizga yangi SSH kalit qoʻshildi', 'В ваш аккаунт добавлен новый SSH-ключ') },
      body: [
        { text: t('Salom, aziza-dev!', 'Здравствуйте, aziza-dev!') },
        { text: t('Hisobingizga «laptop-2» nomli SSH kalit qoʻshildi.', 'В ваш аккаунт добавлен SSH-ключ «laptop-2».') },
        { text: t('Bu siz boʻlsangiz, hech narsa qilish shart emas. Aks holda sozlamalarda kalitni oʻchiring.', 'Если это вы, ничего делать не нужно. Если нет, удалите ключ в настройках.') },
      ],
      verdict: t('Oddiy xabarnoma: domen toʻgʻri, ism bor, shoshiltirish ham, havola ham yoʻq. Baribir saytni oʻzingiz ochib tekshirish yaxshi odat.', 'Обычное уведомление: домен верный, есть имя, нет спешки и ссылки. Открыть сайт самому и проверить - всё равно хорошая привычка.'),
    },
    {
      phishing: true,
      from: { text: t('IT-boʻlim <support@cornpany.example>', 'IT-отдел <support@cornpany.example>'), sign: t('cornpany: «m» oʻrniga «rn» yozilgan.', 'cornpany: вместо «m» стоят буквы «rn».') },
      subject: { text: t('Parolingiz muddati bugun tugaydi', 'Срок вашего пароля истекает сегодня') },
      body: [
        { text: t('Salom, Aziza!', 'Здравствуйте, Азиза!') },
        { text: t('Parolni saqlab qolish uchun ilovadagi shaklni toʻldiring.', 'Чтобы сохранить пароль, заполните форму во вложении.'), sign: t('IT-boʻlim parolni hech qachon shakl yoki xat orqali soʻramaydi.', 'IT-отдел никогда не просит пароль через форму или письмо.') },
        { text: 'parol_forma.html', sign: t('HTML ilova: kompyuteringizda soxta kirish sahifasini ochadi.', 'HTML-вложение откроет у вас поддельную страницу входа.') },
      ],
      verdict: t('Ism toʻgʻri boʻlishi ishonch belgisi emas: uni ijtimoiy tarmoqdan olish oson. IT-boʻlimga oʻzingiz bilgan raqam orqali qoʻngʻiroq qiling.', 'Верное имя ничего не доказывает: его легко взять из соцсетей. Позвоните в IT-отдел по номеру, который знаете сами.'),
    },
    {
      phishing: true,
      from: { text: t('Direktor <dilshod.director@mail.example>', 'Директор <dilshod.director@mail.example>'), sign: t('Direktor shaxsiy pochtadan yozyapti, ish manzilidan emas.', 'Директор пишет с личной почты, а не с рабочего адреса.') },
      subject: { text: t('Maxfiy: tezkor toʻlov', 'Конфиденциально: срочный платёж') },
      body: [
        { text: t('Aziza, majlisdaman, qoʻngʻiroq qila olmayman.', 'Азиза, я на совещании, позвонить не могу.'), sign: t('Boshqa yoʻl bilan tekshirishga toʻsiq qoʻyilyapti.', 'Вам заранее мешают проверить просьбу другим способом.') },
        { text: t('Yangi hamkorga 45 mln soʻm oʻtkazing, rekvizitlar ilovada.', 'Переведите новому партнёру 45 млн сум, реквизиты во вложении.') },
        { text: t('Hozircha bu haqda hech kimga aytmang.', 'Пока никому об этом не говорите.'), sign: t('Sir saqlash talabi: yolgʻon tekshiruvda ochilib qoladi.', 'Требование тайны: обман раскрылся бы при первой проверке.') },
      ],
      verdict: t('Bu BEC hujumi: havola ham, virus ham yoʻq, faqat bosim. Pul oʻtkazmalarini doim ikkinchi kanal orqali tasdiqlang.', 'Это BEC-атака: ни ссылки, ни вируса, только давление. Платежи всегда подтверждайте по второму каналу.'),
    },
  ];
  const [i, setI] = useState(0);
  const [marked, setMarked] = useState<Set<number>>(new Set());
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const [judged, setJudged] = useState<Record<number, boolean>>({});
  const m = mails[i];
  const parts = [m.from, m.subject, ...m.body];
  const signs = parts.filter(p => p.sign).length;
  const found = parts.filter((p, k) => p.sign && marked.has(k)).length;
  const right = verdict === m.phishing;
  const count = Object.values(judged).filter(Boolean).length;

  function judge(v: boolean) {
    setVerdict(v);
    const next = { ...judged, [i]: v === m.phishing };
    setJudged(next);
    if (mails.every((_, k) => next[k])) onSolved();
  }
  const open = (k: number) => { setI(k); setMarked(new Set()); setVerdict(null); };

  const part = (k: number, p: Part, cls = '') => {
    const on = marked.has(k);
    const shown = verdict !== null;
    const tone = shown
      ? p.sign ? 'bg-danger/15 text-text-primary' : on ? 'bg-surface-700' : ''
      : on ? 'bg-warning/20' : 'hover:bg-surface-800';
    return (
      <span key={k} className="block">
        <button type="button" disabled={shown} aria-pressed={on} onClick={() => { const n = new Set(marked); if (on) n.delete(k); else n.add(k); setMarked(n); }} className={`-mx-1.5 rounded-sm px-1.5 py-1 text-left transition-colors [overflow-wrap:anywhere] ${tone} ${cls}`}>
          {p.text}
        </button>
        {shown && p.sign && <span className="rise-in mb-1 block text-sm text-danger">{p.sign}</span>}
      </span>
    );
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <ul className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible" aria-label={t('Kiruvchi xatlar', 'Входящие')}>
        {mails.map((x, k) => (
          <li key={k} className="w-44 shrink-0 lg:w-auto">
            <button type="button" onClick={() => open(k)} aria-current={k === i ? 'true' : undefined} className={`flex w-full items-start gap-2 rounded-md px-3 py-2.5 text-left transition-colors ${k === i ? 'bg-surface-700' : 'hover:bg-surface-800'}`}>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-text-primary">{x.from.text.split('<')[0]}</span>
                <span className="block truncate text-sm text-text-muted">{x.subject.text}</span>
              </span>
              {judged[k] && <CheckIcon size={15} className="mt-1 shrink-0 text-success" />}
            </button>
          </li>
        ))}
      </ul>
      <div className="min-w-0">
        <p className="text-sm text-text-muted">{t('Shubhali joylarni bosib belgilang, keyin hukm chiqaring.', 'Нажмите на подозрительные места, затем вынесите вердикт.')} <span className="num">{count}/4</span></p>
        <div className="mt-3 rounded-md bg-surface-950 p-5 text-base leading-relaxed text-text-secondary">
          <div className="border-b border-border pb-3">
            {part(0, m.from, 'text-sm')}
            {part(1, m.subject, 'text-lg font-bold text-text-primary')}
          </div>
          <div className="mt-3 flex flex-col gap-1">{m.body.map((p, k) => part(k + 2, p))}</div>
        </div>
        {verdict === null ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="danger" onClick={() => judge(true)}>{t('Bu fishing', 'Это фишинг')}</Button>
            <Button variant="secondary" onClick={() => judge(false)}>{t('Xat xavfsiz', 'Письмо безопасное')}</Button>
          </div>
        ) : (
          <div className="mt-4 flex flex-col items-start gap-3">
            <Note tone={right ? 'good' : 'bad'}>
              <strong>{right ? t('Toʻgʻri.', 'Верно.') : t('Notoʻgʻri.', 'Неверно.')}</strong>{' '}
              {signs > 0 && t(`Topilgan belgilar: ${found}/${signs}. `, `Найдено признаков: ${found} из ${signs}. `)}{m.verdict}
            </Note>
            {right
              ? i < mails.length - 1 && <Button size="sm" onClick={() => open(i + 1)}>{t('Keyingi xat', 'Следующее письмо')}</Button>
              : <Button size="sm" variant="secondary" onClick={() => open(i)}>{t('Qayta tekshirish', 'Проверить ещё раз')}</Button>}
          </div>
        )}
      </div>
    </div>
  );
}
