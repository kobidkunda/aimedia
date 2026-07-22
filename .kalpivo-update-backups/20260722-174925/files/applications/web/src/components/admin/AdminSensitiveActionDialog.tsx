'use client';

import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export interface AdminSensitiveActionDialogProps {
  open: boolean;
  title: string;
  effect: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: (reason: string) => Promise<void> | void;
  onCancel: () => void;
}

export function AdminSensitiveActionDialog({
  open,
  title,
  effect,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}: AdminSensitiveActionDialogProps) {
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;
  return (
    <div className="ui-overlay" role="dialog" aria-modal="true" aria-label={title}>
      <div className="ui-dialog ui-dialog--sm adminDialog">
        <header>
          <span className="adminDialog__icon" aria-hidden="true">
            <AlertTriangle size={20} />
          </span>
          <h2 className="ui-title">{title}</h2>
        </header>
        <p className="ui-muted">{effect}</p>
        <label className="ui-field">
          <span className="ui-field__label">Reason (required for audit)</span>
          <textarea
            className="ui-textarea"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain why this change is being made."
          />
        </label>
        <footer>
          <button type="button" className="ui-btn ui-btn--ghost ui-btn--md" onClick={onCancel}>
            <X size={14} /> {cancelLabel}
          </button>
          <button
            type="button"
            className="ui-btn ui-btn--danger ui-btn--md"
            disabled={reason.trim().length < 4 || submitting}
            onClick={async () => {
              setSubmitting(true);
              try {
                await onConfirm(reason.trim());
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {submitting ? 'Working...' : confirmLabel}
          </button>
        </footer>
      </div>
    </div>
  );
}
