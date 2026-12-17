import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Laboratoriyalar',
  description: 'Brauzerda ishlaydigan kiber xavfsizlik laboratoriyalari: terminal, fishing, SQL-inyeksiya, loglar va boshqalar.',
};

export default function LabsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
