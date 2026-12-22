import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Rejangizni tuzing',
  description: 'Uchta savol va bir daqiqa: CyberQalqon sizga shaxsiy kiber xavfsizlik rejasini tuzadi.',
};

export default function StartLayout({ children }: { children: React.ReactNode }) {
  return children;
}
