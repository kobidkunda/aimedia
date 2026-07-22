'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { ChevronLeft, Cloud, MoreHorizontal, Redo2, Share2, Undo2 } from 'lucide-react';

import { BrandMark } from '@/components/brand/BrandMark';

export interface EditorShellProps {
  children: ReactNode;
  /** Optional project label shown in the topbar. */
  projectName?: string;
  /** Optional save state shown beside the project name. */
  saveState?: 'idle' | 'saving' | 'saved' | 'error';
}

/**
 * EditorShell — deep-navy workspace used by /app/editor/[projectId].
 * Three-column layout with media rail, canvas and inspector; multitrack
 * timeline is rendered inside `children` so each studio can compose its own.
 */
export function EditorShell({ children, projectName = 'Untitled project', saveState = 'saved' }: EditorShellProps) {
  const saveLabel: Record<NonNullable<EditorShellProps['saveState']>, string> = {
    idle: 'Up to date',
    saving: 'Saving...',
    saved: 'All changes saved',
    error: 'Save failed',
  };
  const saveTone: Record<NonNullable<EditorShellProps['saveState']>, 'good' | 'warn' | 'bad' | 'neutral'> = {
    idle: 'neutral',
    saving: 'warn',
    saved: 'good',
    error: 'bad',
  };

  return (
    <div className="editorShell" data-surface="dark">
      <a className="editorShell__skip" href="#content">
        Skip to content
      </a>

      <header className="editorShell__topbar">
        <Link href="/app/projects" className="editorShell__back" aria-label="Back to projects">
          <ChevronLeft size={16} />
        </Link>
        <Link href="/app" className="editorShell__brand">
          <BrandMark variant="dark" size="sm" />
        </Link>
        <span className="editorShell__project" aria-label="Project">
          {projectName}
        </span>
        <span className={`ui-badge ui-badge--${saveTone[saveState]} editorShell__saveState`} aria-live="polite">
          <span className="ui-pill__dot" /> {saveLabel[saveState]}
        </span>
        <div className="editorShell__topbarActions">
          <button type="button" className="ui-icon-btn ui-icon-btn--ghost" aria-label="Undo">
            <Undo2 size={18} />
          </button>
          <button type="button" className="ui-icon-btn ui-icon-btn--ghost" aria-label="Redo">
            <Redo2 size={18} />
          </button>
          <button type="button" className="ui-icon-btn ui-icon-btn--ghost" aria-label="More options">
            <MoreHorizontal size={18} />
          </button>
          <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm">
            <Share2 size={15} /> Share
          </button>
          <Link href="/app/exports" className="ui-btn ui-btn--primary ui-btn--sm">
            <Cloud size={15} /> Export
          </Link>
        </div>
      </header>

      <div className="editorShell__body">
        {children}
      </div>
    </div>
  );
}
