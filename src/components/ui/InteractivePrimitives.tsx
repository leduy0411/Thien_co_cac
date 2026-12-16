'use client';

import React, { useEffect, useId, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

export interface TabsProps {
  items: readonly TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  className?: string;
}

export function Tabs({
  items,
  activeId,
  onChange,
  ariaLabel,
  className = '',
}: TabsProps) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`tcc-seg-group flex flex-wrap sm:inline-flex ${className}`}
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`tcc-seg-btn touch-target inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm cursor-pointer ${
              active ? 'tcc-seg-btn-active' : ''
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

export interface AccordionProps {
  items: readonly AccordionItem[];
  defaultOpenId?: string | null;
  className?: string;
}

export function Accordion({
  items,
  defaultOpenId = null,
  className = '',
}: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId);
  const baseId = useId();

  return (
    <div className={`space-y-2 ${className}`}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `${baseId}-panel-${item.id}`;
        const triggerId = `${baseId}-trigger-${item.id}`;
        return (
          <div key={item.id} className="tcc-subcard overflow-hidden">
            <button
              id={triggerId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="touch-target w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-sm sm:text-base font-heading font-bold text-moon hover:text-jade transition-colors cursor-pointer"
            >
              <span>{item.title}</span>
              <ChevronDown
                className={`w-4 h-4 text-jade shrink-0 transition-transform duration-[var(--duration-base)] ${
                  isOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen ? (
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className="px-4 pb-4 pt-1 border-t border-jade/12 text-sm text-text-muted leading-relaxed"
              >
                {item.content}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export interface TooltipProps {
  label: string;
  children: React.ReactNode;
  className?: string;
}

export function Tooltip({ label, children, className = '' }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const tipId = useId();

  return (
    <span
      className={`relative inline-flex items-center ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <span aria-describedby={open ? tipId : undefined}>{children}</span>
      {open ? (
        <span
          id={tipId}
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-[var(--z-dropdown)] whitespace-nowrap rounded-[var(--radius-sm)] border border-jade/30 bg-bg-deep px-3 py-1.5 text-xs text-moon shadow-[var(--shadow-md)]"
        >
          {label}
        </span>
      ) : null}
    </span>
  );
}

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function Modal({ open, onClose, title, children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-[var(--z-modal)] bg-black/80 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="tcc-panel max-w-lg w-full p-6 space-y-4 border-jade/35 shadow-[var(--shadow-lg)]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-jade/16 pb-3">
          <h3 className="type-h3 font-bold text-moon">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="tcc-btn-secondary touch-target inline-flex items-center justify-center px-3 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <div className="type-small text-moon/92">{children}</div>
      </div>
    </div>
  );
}

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function BottomSheet({
  open,
  onClose,
  title,
  children,
}: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-[var(--z-modal)] bg-black/80 flex flex-col justify-end"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-h-[82vh] overflow-y-auto rounded-t-[var(--radius-xl)] border-t border-jade/30 bg-surface p-6 space-y-4 safe-bottom shadow-[var(--shadow-lg)]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-jade/16 pb-3">
          <h3 className="type-h3 font-bold text-moon">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng chi tiết"
            className="tcc-btn-secondary touch-target inline-flex items-center justify-center px-3 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}

export function Skeleton({ className = 'h-4 w-full' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-[var(--radius-sm)] bg-surface-raised/85 border border-jade/10 ${className}`}
    />
  );
}

export interface ToastProps {
  open: boolean;
  message: string;
  tone?: 'jade' | 'cinnabar';
  onClose?: () => void;
}

export function Toast({
  open,
  message,
  tone = 'jade',
  onClose,
}: ToastProps) {
  if (!open) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 right-6 z-[var(--z-toast)] max-w-sm rounded-[var(--radius-md)] border px-4 py-3 text-sm text-moon shadow-[var(--shadow-lg)] flex items-center gap-3 ${
        tone === 'cinnabar'
          ? 'border-cinnabar-text/45 bg-bg-deep'
          : 'border-jade/45 bg-surface'
      }`}
    >
      <span>{message}</span>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng thông báo"
          className="text-text-muted hover:text-moon cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
