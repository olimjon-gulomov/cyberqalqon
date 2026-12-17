import type { Metadata } from 'next';
import AgeGate from '@/components/AgeGate';

export const metadata: Metadata = {
  title: 'Kasbga tayyorgarlik',
  description: 'Bitta rol uchun darslar, laboratoriyalar, kod masalalari, testlar va sinov intervyusi bitta rejada.',
};

export default function KitLayout({ children }: { children: React.ReactNode }) {
  return <AgeGate rule="no-code">{children}</AgeGate>;
}
