'use client';
import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useApp } from '@/context/AppContext';
import type { LabId } from '@/lib/blocks';
import { markLabSolved } from '@/lib/labs/progress';
import { Skeleton } from '@/components/ui';
import { CheckIcon, ContentIcon, RefreshIcon } from '@/components/icons';
import { LABS } from './meta';
import type { LabProps } from './parts';

const loading = () => <Skeleton className="h-64 w-full" />;
const VIEW: Record<LabId, React.ComponentType<LabProps>> = {
  terminal: dynamic(() => import('./TerminalLab'), { loading }),
  permissions: dynamic(() => import('./PermissionsLab'), { loading }),
  phishing: dynamic(() => import('./PhishingLab'), { loading }),
  logs: dynamic(() => import('./LogsLab'), { loading }),
  firewall: dynamic(() => import('./FirewallLab'), { loading }),
  sqli: dynamic(() => import('./SqlLab'), { loading }),
  hash: dynamic(() => import('./HashLab'), { loading }),
  password: dynamic(() => import('./PasswordLab'), { loading }),
  subnet: dynamic(() => import('./SubnetLab'), { loading }),
  twofa: dynamic(() => import('./TwoFactorLab'), { loading }),
  social: dynamic(() => import('./SocialLab'), { loading }),
  attack: dynamic(() => import('./AttackLab'), { loading }),
  malware: dynamic(() => import('./MalwareLab'), { loading }),
  cipher: dynamic(() => import('./CipherLab'), { loading }),
  network: dynamic(() => import('./NetworkLab'), { loading }),
  escape: dynamic(() => import('./EscapeLab'), { loading }),
};

/** One lab with its heading, solved state and restart. Used on /labs and
 *  inside lessons; each lab loads its own code only when shown. */
export default function LabPanel({ id, onSolved, heading = true }: { id: LabId; onSolved?: () => void; heading?: boolean }) {
  const { lang } = useApp();
  const [solved, setSolved] = useState(false);
  const [run, setRun] = useState(0);
  const meta = LABS[id];
  const View = VIEW[id];

  return (
    <section aria-label={meta.title[lang]} className={`not-prose overflow-hidden rounded-lg border bg-surface-900 transition-colors duration-500 ${solved ? 'border-success/50' : 'border-border-light'}`}>
      <div className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
        <ContentIcon name={meta.icon} size={20} className="shrink-0 text-cyan-300" />
        <p className="min-w-0 flex-1 text-base font-bold text-text-primary">{heading ? meta.title[lang] : meta.goal[lang]}</p>
        {solved && <span className="pop-in inline-flex items-center gap-1.5 text-sm font-semibold text-success"><CheckIcon size={16} />{lang === 'en' ? 'Solved' : lang === 'ru' ? 'Решено' : 'Yechildi'}</span>}
        <button type="button" onClick={() => { setRun(run + 1); setSolved(false); }} aria-label={lang === 'en' ? 'Start over' : lang === 'ru' ? 'Начать заново' : 'Qaytadan boshlash'} className="grid h-9 w-9 place-items-center rounded-md text-text-muted transition-colors hover:bg-surface-800 hover:text-text-primary">
          <RefreshIcon size={17} />
        </button>
      </div>
      <div className="p-4 sm:p-5">
        {heading && <p className="mb-4 max-w-[70ch] text-sm leading-relaxed text-text-secondary">{meta.goal[lang]}</p>}
        <View
          key={`${run}-${lang}`}
          lang={lang}
          onSolved={() => {
            setSolved(true);
            markLabSolved(id);
            onSolved?.();
          }}
        />
      </div>
    </section>
  );
}
