'use client';
import { useApp } from '@/context/AppContext';
import Dashboard from '@/components/home/Dashboard';
import Landing from '@/components/home/Landing';

export default function HomePage() {
  const { user } = useApp();
  return user ? <Dashboard /> : <Landing />;
}
