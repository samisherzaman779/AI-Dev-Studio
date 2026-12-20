import { ArrowUpRight } from 'lucide-react';
import type { MouseEventHandler, ReactNode } from 'react';

interface SplitButtonProps {
  href: string;
  children: string;
  variant?: 'primary' | 'dark' | 'outline-dark' | 'outline-light';
  className?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  icon?: ReactNode;
  ariaLabel?: string;
}

export function SplitButton({
  href,
  children,
  variant = 'primary',
  className = '',
  onClick,
  icon,
  ariaLabel,
}: SplitButtonProps) {
  return (
    <a
      href={href}
      onClick={onClick}
      aria-label={ariaLabel}
      className={`btn btn-${variant} ${className}`.trim()}
    >
      <span className="btn-label-window">
        <span className="btn-label btn-label-front">{children}</span>
        <span className="btn-label btn-label-back" aria-hidden="true">
          {children}
        </span>
      </span>
      {icon ?? <ArrowUpRight className="btn-arrow" aria-hidden="true" />}
    </a>
  );
}
