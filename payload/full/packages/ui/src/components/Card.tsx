import type { HTMLAttributes, ReactNode } from 'react';

import { cx } from '../utils/cx';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'panel' | 'raised' | 'ghost';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({ variant = 'panel', padding = 'md', className, children, ...rest }: CardProps) {
  return (
    <div className={cx('ui-card', `ui-card--${variant}`, `ui-card--${padding}`, className)} {...rest}>
      {children}
    </div>
  );
}

export interface CardSectionProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  eyebrow?: string;
  actions?: ReactNode;
}

export function CardSection({ title, eyebrow, actions, className, children, ...rest }: CardSectionProps) {
  return (
    <section className={cx('ui-card__section', className)} {...rest}>
      {(eyebrow || title || actions) && (
        <header className="ui-card__head">
          <div>
            {eyebrow ? <p className="ui-eyebrow">{eyebrow}</p> : null}
            {title ? <h2 className="ui-card__title">{title}</h2> : null}
          </div>
          {actions ? <div className="ui-card__actions">{actions}</div> : null}
        </header>
      )}
      {children}
    </section>
  );
}
