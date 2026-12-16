import React from 'react';

export type BadgeTone = 'default' | 'jade' | 'gold' | 'cinnabar';

export interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  default: 'border-jade/22 bg-bg-deep/85 text-moon',
  jade: 'border-jade/45 bg-jade-deep/35 text-jade',
  gold: 'border-spirit-gold/45 bg-spirit-gold/10 text-spirit-gold',
  cinnabar: 'border-cinnabar-text/45 bg-cinnabar/18 text-cinnabar-text',
};

export function Badge({
  children,
  tone = 'default',
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-semibold leading-normal ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
