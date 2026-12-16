'use client';

import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'jade-plaque-btn sword-sheen text-moon font-heading font-semibold active:translate-y-px disabled:opacity-45 disabled:pointer-events-none',
  secondary:
    'tcc-btn-secondary font-body font-medium active:translate-y-px disabled:opacity-45 disabled:pointer-events-none',
  ghost:
    'rounded-[var(--radius-md)] border border-transparent bg-transparent text-text-muted hover:text-moon hover:bg-surface-raised/60 hover:border-jade/20 active:bg-surface-raised/90 transition-colors disabled:opacity-45 disabled:pointer-events-none',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-2 text-xs gap-1.5',
  md: 'px-5 py-2.5 text-sm sm:text-base gap-2',
  lg: 'px-6 py-3 text-base sm:text-lg gap-2',
};

/**
 * Nút hành động chuẩn Dạ Tiên Giới (touch-target >= 44px, đủ hover / focus-visible / active / disabled).
 */
export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`touch-target inline-flex items-center justify-center cursor-pointer transition-[border-color,background-color,color,box-shadow,transform] duration-[var(--duration-fast)] ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
