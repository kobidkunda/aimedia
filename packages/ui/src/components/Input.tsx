import React, { type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes, type ReactNode } from 'react';

import { cx } from '../utils/cx';

export interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}

export function Field({ id, label, hint, error, required, children }: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  // Wire ariaDescribedBy identifiers to the child input component.
  const ariaDescribedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  let child = children;
  if (React.isValidElement(child)) {
    const props: Record<string, any> = { id };
    const childProps = child.props as Record<string, any> | undefined;
    props['aria-describedby'] = childProps?.['aria-describedby'] || ariaDescribedBy;
    child = React.cloneElement(child, props);
  }

  return (
    <div className="ui-field">
      <label className="ui-field__label" htmlFor={id}>
        {label}
        {required ? <span className="ui-field__req" aria-hidden="true"> *</span> : null}
      </label>
      {hint ? (
        <p id={hintId} className="ui-field__hint">
          {hint}
        </p>
      ) : null}
      {child}
      {error ? (
        <p id={errorId} className="ui-field__error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export function Input({ invalid, className, ...rest }: InputProps) {
  return <input className={cx('ui-input', invalid && 'ui-input--invalid', className)} aria-invalid={invalid || undefined} {...rest} />;
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export function Textarea({ invalid, className, ...rest }: TextareaProps) {
  return <textarea className={cx('ui-input', 'ui-textarea', invalid && 'ui-input--invalid', className)} aria-invalid={invalid || undefined} {...rest} />;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export function Select({ invalid, className, children, ...rest }: SelectProps) {
  return (
    <select className={cx('ui-input', 'ui-select', invalid && 'ui-input--invalid', className)} aria-invalid={invalid || undefined} {...rest}>
      {children}
    </select>
  );
}
