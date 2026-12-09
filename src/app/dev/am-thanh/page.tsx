import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DevAudioMixerClient } from '@/components/audio/DevAudioMixerClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Bàn Thử Âm Thanh (Nội Bộ)',
  robots: {
    index: false,
    follow: false,
  },
};

export default function DevAudioTestPage() {
  if (process.env.NODE_ENV !== 'development') {
    notFound();
  }
  return <DevAudioMixerClient />;
}
