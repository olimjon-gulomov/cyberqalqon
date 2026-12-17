'use client';
import { useState } from 'react';
import { loginSafe, loginUnsafe, unsafeSql, type LoginResult } from '@/lib/labs/sql';
import { Button } from '@/components/ui';
import { inputClass, Note, pick, Tasks, type LabProps } from './parts';

export default function SqlLab({ lang, onSolved }: LabProps) {
  const t = pick(lang);
  const [safe, setSafe] = useState(false);
  const [name, setName] = useState('admin');
  const [pass, setPass] = useState('');
  const [res, setRes] = useState<LoginResult | null>(null);
  const [broke, setBroke] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const looksInjected = /'/.test(name + pass);

  function login() {
    const r = safe ? loginSafe(name, pass) : loginUnsafe(name, pass);
    setRes(r);
    const nowBroke = broke || (!safe && r.kind === 'in' && looksInjected);
    const nowBlocked = blocked || (safe && broke && r.kind === 'denied' && looksInjected);
    setBroke(nowBroke);
    setBlocked(nowBlocked);
    if (nowBroke && nowBlocked && !blocked) onSolved();
  }

  const mark = (v: string) => <mark className={`rounded-xs px-0.5 ${looksInjected && !safe ? 'bg-danger/25 text-danger' : 'bg-cyan-500/20 text-cyan-300'}`}>{v}</mark>;
  const [a, b, c] = unsafeSql('\u0000', '\u0001').split(/\u0000|\u0001/);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="flex min-w-0 flex-col gap-4">
        <div role="radiogroup" aria-label={t('Server kodi', 'Код сервера')} className="grid grid-cols-2 gap-1 rounded-md bg-surface-950 p-1 text-sm font-semibold">
          {[false, true].map(v => (
            <button
              key={String(v)}
              type="button"
              role="radio"
              aria-checked={safe === v}
              onClick={() => { setSafe(v); setRes(null); }}
              className={`rounded-sm px-3 py-2 transition-colors ${safe === v ? 'bg-surface-700 text-text-primary' : 'text-text-muted hover:text-text-primary'}`}
            >
              {v ? t('Parametrli soʻrov', 'Запрос с параметрами') : t('Matnni ulash', 'Склейка строк')}
            </button>
          ))}
        </div>

        <form
          onSubmit={e => { e.preventDefault(); login(); }}
          className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        >
          <label className="text-sm font-medium text-text-secondary">
            {t('Login', 'Логин')}
            <input value={name} onChange={e => { setName(e.target.value); setRes(null); }} maxLength={60} autoComplete="off" autoCapitalize="off" spellCheck={false} className={`${inputClass} mt-1.5`} />
          </label>
          <label className="text-sm font-medium text-text-secondary">
            {t('Parol', 'Пароль')}
            <input value={pass} onChange={e => { setPass(e.target.value); setRes(null); }} maxLength={60} autoComplete="off" autoCapitalize="off" spellCheck={false} className={`${inputClass} mt-1.5`} />
          </label>
          <Button type="submit">{t('Kirish', 'Войти')}</Button>
        </form>

        <div>
          <p className="mb-1.5 text-sm text-text-muted">{t('Bazaga ketadigan soʻrov', 'Запрос, который уйдёт в базу')}</p>
          <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-md bg-surface-950 p-4 font-mono text-sm leading-relaxed text-text-secondary">
            {safe ? (
              <>SELECT * FROM users WHERE name = $1 AND pass = $2{'\n'}$1 = {mark(JSON.stringify(name))}{'\n'}$2 = {mark(JSON.stringify(pass))}</>
            ) : (
              <>{a}{mark(name)}{b}{mark(pass)}{c}</>
            )}
          </pre>
        </div>

        {res?.kind === 'in' && looksInjected && (
          <Note tone="bad">{t(`Siz ${res.user} nomidan parolsiz kirdingiz. Tirnoq satrni yopdi, qolgan matn esa SQL buyrugʻiga aylandi.`, `Вы вошли как ${res.user} без пароля. Кавычка закрыла строку, а остальной текст стал частью команды SQL.`)}</Note>
        )}
        {res?.kind === 'in' && !looksInjected && <Note tone="info">{t('Oddiy kirish: login va parol toʻgʻri.', 'Обычный вход: логин и пароль верные.')}</Note>}
        {res?.kind === 'denied' && (
          <Note tone={safe && looksInjected ? 'good' : 'info'}>
            {safe && looksInjected
              ? t('Hujum ishlamadi: baza kiritilgan matnni buyruq emas, oddiy qiymat deb koʻrdi.', 'Атака не сработала: база увидела ввод как обычное значение, а не как команду.')
              : t('Kirish rad etildi. Bitta tirnoq soʻrovni qanday oʻzgartirishini kuzating.', 'Вход отклонён. Посмотрите, как одна кавычка меняет запрос.')}
          </Note>
        )}
        {res?.kind === 'error' && <Note tone="info"><span className="font-mono">SQL: {res.message}</span>. {t('Xato ham belgi: kiritilgan matn soʻrov tuzilishini buzdi.', 'Ошибка - тоже признак: ваш ввод сломал структуру запроса.')}</Note>}
      </div>
      <div className="flex flex-col gap-4">
        <Tasks
          label={t('Topshiriqlar', 'Задания')}
          items={[
            { done: broke, text: <>{t('Parolni bilmasdan admin boʻlib kiring. Maslahat: login maydoniga', 'Войдите как admin, не зная пароля. Подсказка: в поле логина')} <code>admin&apos; --</code></> },
            { done: blocked, text: t('«Parametrli soʻrov»ga oʻting va oʻsha hujumni takrorlang', 'Переключитесь на «Запрос с параметрами» и повторите ту же атаку') },
          ]}
        />
        <p className="text-sm leading-relaxed text-text-muted">{t('Bu yerda haqiqiy baza yoʻq: hammasi shu sahifada hisoblanadi. Boshqa saytlarda ruxsatsiz sinash qonunga zid.', 'Настоящей базы здесь нет: всё считается на этой странице. Проверять так чужие сайты без разрешения незаконно.')}</p>
      </div>
    </div>
  );
}
