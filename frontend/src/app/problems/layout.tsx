import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Mashq',
  description:
    'Kiberxavfsizlik, Python va SQL boʻyicha masalalar: mavzuni tanlang, yeching va yulduz yigʻing.',
};

export default function ProblemsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
