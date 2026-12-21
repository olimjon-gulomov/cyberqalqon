'use client';
import { useEffect, useState } from 'react';
import { bits, parseIp, subnet } from '@/lib/labs/net';
import { localeOf } from '@/lib/i18n';
import { inputClass, pick, Tasks, type LabProps } from './parts';

export default function SubnetLab({ lang, onSolved }: LabProps) {
  const t = pick(lang);
  const [ipText, setIp] = useState('192.168.10.77');
  const [prefix, setPrefix] = useState(24);
  const [half, setHalf] = useState(false);
  const [fifty, setFifty] = useState(false);
  const ip = parseIp(ipText);
  const s = ip === null ? null : subnet(ip, prefix);

  useEffect(() => {
    if (!s) return;
    if (prefix === 25) setHalf(true);
    if (prefix === 26) setFifty(true);
  }, [prefix, s]);
  useEffect(() => {
    if (half && fifty) onSolved();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [half, fifty]);

  const rows = s && [
    [t('Niqob', 'Маска', 'Mask'), s.mask],
    [t('Tarmoq manzili', 'Адрес сети', 'Network address'), `${s.network}/${prefix}`],
    [t('Xostlar', 'Хосты', 'Hosts'), `${s.first} - ${s.last}`],
    [t('Broadcast', 'Broadcast', 'Broadcast'), s.broadcast],
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="flex min-w-0 flex-col gap-5">
        <div className="grid gap-4 sm:grid-cols-[14rem_minmax(0,1fr)] sm:items-end">
          <label className="text-sm font-medium text-text-secondary">
            {t('IP manzil', 'IP-адрес', 'IP address')}
            <input value={ipText} onChange={e => setIp(e.target.value)} inputMode="decimal" autoComplete="off" aria-invalid={ip === null} className={`${inputClass} mt-1.5`} />
          </label>
          <label className="text-sm font-medium text-text-secondary">
            <span className="flex justify-between">{t('Prefiks', 'Префикс', 'Prefix')} <span className="num text-base font-bold text-text-primary">/{prefix}</span></span>
            <input type="range" min={8} max={30} value={prefix} onChange={e => setPrefix(Number(e.target.value))} className="mt-3 h-6 w-full accent-[rgb(var(--cyan-400))]" />
          </label>
        </div>
        {ip === null || !rows || !s ? (
          <p role="alert" className="text-sm text-danger">{t('Toʻrtta 0-255 oraligʻidagi son kerak, masalan 192.168.10.77', 'Нужны четыре числа от 0 до 255, например 192.168.10.77', 'Four numbers from 0 to 255 are needed, for example 192.168.10.77')}</p>
        ) : (
          <>
            <div aria-hidden="true">
              <div className="flex flex-wrap gap-x-3 gap-y-2">
                {[0, 1, 2, 3].map(o => (
                  <div key={o} className="flex gap-0.5">
                    {bits(ip).slice(o * 8, o * 8 + 8).split('').map((b, i) => {
                      const net = o * 8 + i < prefix;
                      return <span key={i} className={`grid h-7 w-[1.15rem] place-items-center rounded-xs font-mono text-xs font-bold transition-colors duration-200 sm:w-5 ${net ? 'bg-cyan-400 text-text-inverse' : 'bg-surface-700 text-text-primary'}`}>{b}</span>;
                    })}
                  </div>
                ))}
              </div>
              <p className="mt-2.5 flex flex-wrap gap-x-5 text-sm text-text-muted">
                <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-xs bg-cyan-400" />{t('tarmoq qismi', 'часть сети', 'network part')}: {prefix}</span>
                <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-xs bg-surface-700" />{t('xost qismi', 'часть хоста', 'host part')}: {32 - prefix}</span>
              </p>
            </div>
            <dl className="divide-y divide-border rounded-md bg-surface-950 px-4">
              {rows.map(([k, v]) => (
                <div key={k} className="flex flex-wrap justify-between gap-x-4 py-2.5 text-sm">
                  <dt className="text-text-secondary">{k}</dt>
                  <dd className="num font-semibold text-text-primary">{v}</dd>
                </div>
              ))}
              <div className="flex flex-wrap justify-between gap-x-4 py-2.5 text-sm">
                <dt className="text-text-secondary">{t('Qurilmalar uchun manzillar', 'Адресов для устройств', 'Addresses for devices')}</dt>
                <dd className="num font-bold text-cyan-300">2<sup>{32 - prefix}</sup> - 2 = {s.hosts.toLocaleString(localeOf(lang))}</dd>
              </div>
            </dl>
          </>
        )}
      </div>
      <Tasks
        label={t('Topshiriqlar', 'Задания', 'Tasks')}
        items={[
          { done: half, text: t('/24 tarmoqni teng ikkiga boʻling', 'Разделите сеть /24 ровно пополам', 'Split the /24 network exactly in half') },
          { done: fifty, text: t('50 ta qurilma sigʻadigan eng kichik tarmoqni toping', 'Найдите самую маленькую сеть, куда войдут 50 устройств', 'Find the smallest network that fits 50 devices') },
        ]}
      />
    </div>
  );
}
