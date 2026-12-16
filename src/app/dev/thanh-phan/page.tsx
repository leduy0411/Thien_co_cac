import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DevComponentsShowcaseClient } from '@/components/ui/DevComponentsShowcaseClient';

export const metadata: Metadata = {
  title: 'Thư Viện Thành Phần (Nội Bộ)',
  robots: { index: false, follow: false },
};

export default function DevComponentsPage() {
  if (process.env.NODE_ENV !== 'development') {
    notFound();
  }
  return <DevComponentsShowcaseClient />;
}
