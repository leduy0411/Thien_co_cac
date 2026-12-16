'use client';

import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Input({
  label,
  hint,
  error,
  id,
  className = '',
  ...rest
}: InputProps) {
  return (
    <label htmlFor={id} className="block space-y-2">
      {label ? <span className="tcc-label">{label}</span> : null}
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        className={`tcc-input touch-target px-3 py-2 ${
          error ? 'border-cinnabar-text/70' : ''
        } ${className}`}
        {...rest}
      />
      {error ? (
        <span role="alert" className="block text-xs text-cinnabar-text">
          {error}
        </span>
      ) : hint ? (
        <span className="block text-xs text-text-muted">{hint}</span>
      ) : null}
    </label>
  );
}

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Select({
  label,
  hint,
  error,
  id,
  className = '',
  children,
  ...rest
}: SelectProps) {
  return (
    <label htmlFor={id} className="block space-y-2">
      {label ? <span className="tcc-label">{label}</span> : null}
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        className={`tcc-input touch-target px-3 py-2 ${
          error ? 'border-cinnabar-text/70' : ''
        } ${className}`}
        {...rest}
      >
        {children}
      </select>
      {error ? (
        <span role="alert" className="block text-xs text-cinnabar-text">
          {error}
        </span>
      ) : hint ? (
        <span className="block text-xs text-text-muted">{hint}</span>
      ) : null}
    </label>
  );
}

export type DatePickerProps = Omit<InputProps, 'type'>;

export function DatePicker(props: DatePickerProps) {
  return <Input type="date" min="1900-01-01" max="2100-12-31" {...props} />;
}
