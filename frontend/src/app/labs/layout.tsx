import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Vizual laboratoriya',
  description: 'Kiberxavfsizlik vizual laboratoriyasi: fishing simulyatori, parol, fayrvol, shifrlash, tarmoq xaritasi, hujum simulyatori va qochish xonasi. Hammasi brauzerda.',
};

export default function LabsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
