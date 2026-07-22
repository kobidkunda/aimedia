import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'glass' | 'solid' | 'gradient-border' | 'interactive';
  glow?: boolean;
  glowColor?: 'cyan' | 'purple' | 'emerald' | 'amber';
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  variant = 'glass',
  glow = false,
  glowColor = 'cyan',
  ...props
}) => (
  <div
    className={[
      'kalpivoCard',
      `kalpivoCard--${variant}`,
      glow ? `kalpivoCard--glow-${glowColor}` : '',
      className,
    ]
      .filter(Boolean)
      .join(' ')}
    {...props}
  >
    {children}
  </div>
);

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className = '',
  ...props
}) => (
  <div className={['kalpivoCard__header', className].filter(Boolean).join(' ')} {...props}>
    {children}
  </div>
);

export const CardBody: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className = '',
  ...props
}) => (
  <div className={['kalpivoCard__body', className].filter(Boolean).join(' ')} {...props}>
    {children}
  </div>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className = '',
  ...props
}) => (
  <div className={['kalpivoCard__footer', className].filter(Boolean).join(' ')} {...props}>
    {children}
  </div>
);

export default Card;
