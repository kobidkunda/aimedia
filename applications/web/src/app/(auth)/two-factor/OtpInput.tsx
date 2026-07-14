'use client';

import { useEffect, useRef } from 'react';

export function OtpInput({
  value,
  onChange,
  length = 6,
  autoFocus = false,
}: {
  value: string;
  onChange: (next: string) => void;
  length?: number;
  autoFocus?: boolean;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (autoFocus && refs.current[0]) {
      refs.current[0]?.focus();
    }
  }, [autoFocus]);

  const chars = value.padEnd(length, ' ').split('').slice(0, length);

  const handleChange = (index: number, char: string) => {
    const digit = char.replace(/\D/g, '').slice(0, 1);
    const next = chars.map((c, i) => (i === index ? digit : c === ' ' ? '' : c));
    const joined = next.join('').slice(0, length);
    onChange(joined);
    if (digit && refs.current[index + 1]) {
      refs.current[index + 1]?.focus();
    }
  };

  const handleKey = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !chars[index]?.trim() && refs.current[index - 1]) {
      refs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && refs.current[index - 1]) {
      refs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && refs.current[index + 1]) {
      refs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (pasted) {
      e.preventDefault();
      onChange(pasted);
      const last = Math.min(pasted.length, length) - 1;
      refs.current[last]?.focus();
    }
  };

  return (
    <div className="otpInput" role="group" aria-label="One-time code">
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={1}
          className="otpInput__cell"
          value={chars[i]?.trim() || ''}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKey(i, e)}
          onPaste={handlePaste}
          aria-label={`Digit ${i + 1}`}
        />
      ))}
    </div>
  );
}
