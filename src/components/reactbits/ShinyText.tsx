import { type ReactNode } from 'react';

export type ShinyTextProps = {
  children: ReactNode;
  variant?: 'dark' | 'light';
  className?: string;
};

/**
 * Adapted from ReactBits ShinyText — warm golden foil shimmer across cocoa text.
 */
export function ShinyText({
  children,
  variant = 'dark',
  className = '',
}: ShinyTextProps) {
  const baseClass =
    variant === 'light' ? 'shiny-foil-text-light' : 'shiny-foil-text';
  return <span className={`${baseClass} ${className}`}>{children}</span>;
}
