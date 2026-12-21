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
      from: { text: t('Pochta Xizmati <info@pochta-uz.delivery-pay.example>', 'Служба доставки <info@pochta-uz.delivery-pay.example>', 'Delivery Service <info@pochta-uz.delivery-pay.example>'), sign: t('Domen oxiridan oʻqiladi: bu delivery-pay.example, pochta emas.', 'Домен читают с конца: это delivery-pay.example, а не почта.', 'Read a domain from the end: this is delivery-pay.example, not the post office.') },
      subject: { text: t('Posilkangiz ushlab qolindi', 'Ваша посылка задержана', 'Your parcel has been held') },
      body: [
        { text: t('Hurmatli mijoz!', 'Уважаемый клиент!', 'Dear customer!'), sign: t('Umumiy murojaat: haqiqiy xizmat ismingizni yoki buyurtma raqamini yozadi.', 'Безличное обращение: настоящая служба укажет имя или номер заказа.', 'Impersonal greeting: a real service would use your name or order number.') },
        { text: t('Posilkangiz omborda. Yetkazish uchun 12 000 soʻm toʻlang.', 'Посылка на складе. Для доставки оплатите 12 000 сум.', 'Your parcel is at the warehouse. Pay 12 000 soum for delivery.') },
        { text: t('2 soat ichida toʻlamasangiz, u qaytariladi.', 'Если не оплатить за 2 часа, она уедет обратно.', 'If you do not pay within 2 hours, it will be sent back.'), sign: t('Shoshiltirish: oʻylashga vaqt qoldirmaslik uchun.', 'Спешка: чтобы у вас не было времени подумать.', 'Rush: so you have no time to think.') },
        { text: 'http://pochta-uz.delivery-pay.example/karta', sign: t('Havola karta maʼlumotini soʻraydigan begona saytga olib boradi.', 'Ссылка ведёт на чужой сайт, который попросит данные карты.', 'The link goes to a foreign site that will ask for your card details.') },
      ],
      verdict: t('Kichik summa va shoshilinchlik karta maʼlumotini olish uchun. Posilkani xizmatning oʻz ilovasidan tekshiring.', 'Маленькая сумма и спешка нужны, чтобы получить данные карты. Проверяйте посылку в приложении самой службы.', 'The small amount and the rush are there to get your card details. Check your parcel in the service\'s own app.'),
    },
    {
      phishing: false,
      from: { text: 'GitHub <noreply@github.com>' },
      subject: { text: t('Hisobingizga yangi SSH kalit qoʻshildi', 'В ваш аккаунт добавлен новый SSH-ключ', 'A new SSH key was added to your account') },
      body: [
        { text: t('Salom, aziza-dev!', 'Здравствуйте, aziza-dev!', 'Hello, aziza-dev!') },
        { text: t('Hisobingizga «laptop-2» nomli SSH kalit qoʻshildi.', 'В ваш аккаунт добавлен SSH-ключ «laptop-2».', 'The SSH key "laptop-2" was added to your account.') },
        { text: t('Bu siz boʻlsangiz, hech narsa qilish shart emas. Aks holda sozlamalarda kalitni oʻchiring.', 'Если это вы, ничего делать не нужно. Если нет, удалите ключ в настройках.', 'If this was you, you do not need to do anything. If not, remove the key in settings.') },
      ],
      verdict: t('Oddiy xabarnoma: domen toʻgʻri, ism bor, shoshiltirish ham, havola ham yoʻq. Baribir saytni oʻzingiz ochib tekshirish yaxshi odat.', 'Обычное уведомление: домен верный, есть имя, нет спешки и ссылки. Открыть сайт самому и проверить - всё равно хорошая привычка.', 'A normal notification: the domain is correct, it uses your name, and there is no rush and no link. Opening the site yourself to check is still a good habit.'),
    },
    {
      phishing: true,
      from: { text: t('IT-boʻlim <support@cornpany.example>', 'IT-отдел <support@cornpany.example>', 'IT Department <support@cornpany.example>'), sign: t('cornpany: «m» oʻrniga «rn» yozilgan.', 'cornpany: вместо «m» стоят буквы «rn».', 'cornpany: the letters "rn" stand in place of "m".') },
      subject: { text: t('Parolingiz muddati bugun tugaydi', 'Срок вашего пароля истекает сегодня', 'Your password expires today') },
      body: [
        { text: t('Salom, Aziza!', 'Здравствуйте, Азиза!', 'Hello, Aziza!') },
        { text: t('Parolni saqlab qolish uchun ilovadagi shaklni toʻldiring.', 'Чтобы сохранить пароль, заполните форму во вложении.', 'To keep your password, fill in the form in the attachment.'), sign: t('IT-boʻlim parolni hech qachon shakl yoki xat orqali soʻramaydi.', 'IT-отдел никогда не просит пароль через форму или письмо.', 'The IT department never asks for your password through a form or an email.') },
        { text: 'parol_forma.html', sign: t('HTML ilova: kompyuteringizda soxta kirish sahifasini ochadi.', 'HTML-вложение откроет у вас поддельную страницу входа.', 'The HTML attachment would open a fake login page on your computer.') },
      ],
      verdict: t('Ism toʻgʻri boʻlishi ishonch belgisi emas: uni ijtimoiy tarmoqdan olish oson. IT-boʻlimga oʻzingiz bilgan raqam orqali qoʻngʻiroq qiling.', 'Верное имя ничего не доказывает: его легко взять из соцсетей. Позвоните в IT-отдел по номеру, который знаете сами.', 'A correct name proves nothing: it is easy to take from social media. Call the IT department on a number you know yourself.'),
    },
    {
      phishing: true,
      from: { text: t('Direktor <dilshod.director@mail.example>', 'Директор <dilshod.director@mail.example>', 'Director <dilshod.director@mail.example>'), sign: t('Direktor shaxsiy pochtadan yozyapti, ish manzilidan emas.', 'Директор пишет с личной почты, а не с рабочего адреса.', 'The director is writing from a personal email, not a work address.') },
      subject: { text: t('Maxfiy: tezkor toʻlov', 'Конфиденциально: срочный платёж', 'Confidential: urgent payment') },
      body: [
        { text: t('Aziza, majlisdaman, qoʻngʻiroq qila olmayman.', 'Азиза, я на совещании, позвонить не могу.', 'Aziza, I am in a meeting and cannot call.'), sign: t('Boshqa yoʻl bilan tekshirishga toʻsiq qoʻyilyapti.', 'Вам заранее мешают проверить просьбу другим способом.', 'You are being stopped in advance from checking the request another way.') },
        { text: t('Yangi hamkorga 45 mln soʻm oʻtkazing, rekvizitlar ilovada.', 'Переведите новому партнёру 45 млн сум, реквизиты во вложении.', 'Transfer 45 million soum to a new partner, the details are in the attachment.') },
        { text: t('Hozircha bu haqda hech kimga aytmang.', 'Пока никому об этом не говорите.', 'Do not tell anyone about this for now.'), sign: t('Sir saqlash talabi: yolgʻon tekshiruvda ochilib qoladi.', 'Требование тайны: обман раскрылся бы при первой проверке.', 'A demand for secrecy: the lie would come out at the first check.') },
      ],
      verdict: t('Bu BEC hujumi: havola ham, virus ham yoʻq, faqat bosim. Pul oʻtkazmalarini doim ikkinchi kanal orqali tasdiqlang.', 'Это BEC-атака: ни ссылки, ни вируса, только давление. Платежи всегда подтверждайте по второму каналу.', 'This is a BEC attack: no link, no virus, only pressure. Always confirm payments through a second channel.'),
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
      <ul className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible" aria-label={t('Kiruvchi xatlar', 'Входящие', 'Inbox')}>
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
        <p className="text-sm text-text-muted">{t('Shubhali joylarni bosib belgilang, keyin hukm chiqaring.', 'Нажмите на подозрительные места, затем вынесите вердикт.', 'Click the suspicious parts, then give your verdict.')} <span className="num">{count}/4</span></p>
        <div className="mt-3 rounded-md bg-surface-950 p-5 text-base leading-relaxed text-text-secondary">
          <div className="border-b border-border pb-3">
            {part(0, m.from, 'text-sm')}
            {part(1, m.subject, 'text-lg font-bold text-text-primary')}
          </div>
          <div className="mt-3 flex flex-col gap-1">{m.body.map((p, k) => part(k + 2, p))}</div>
        </div>
        {verdict === null ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="danger" onClick={() => judge(true)}>{t('Bu fishing', 'Это фишинг', 'This is phishing')}</Button>
            <Button variant="secondary" onClick={() => judge(false)}>{t('Xat xavfsiz', 'Письмо безопасное', 'The email is safe')}</Button>
          </div>
        ) : (
          <div className="mt-4 flex flex-col items-start gap-3">
            <Note tone={right ? 'good' : 'bad'}>
              <strong>{right ? t('Toʻgʻri.', 'Верно.', 'Correct.') : t('Notoʻgʻri.', 'Неверно.', 'Wrong.')}</strong>{' '}
              {signs > 0 && t(`Topilgan belgilar: ${found}/${signs}. `, `Найдено признаков: ${found} из ${signs}. `, `Signs found: ${found} of ${signs}. `)}{m.verdict}
            </Note>
            {right
              ? i < mails.length - 1 && <Button size="sm" onClick={() => open(i + 1)}>{t('Keyingi xat', 'Следующее письмо', 'Next email')}</Button>
              : <Button size="sm" variant="secondary" onClick={() => open(i)}>{t('Qayta tekshirish', 'Проверить ещё раз', 'Check again')}</Button>}
          </div>
        )}
      </div>
    </div>
  );
}
