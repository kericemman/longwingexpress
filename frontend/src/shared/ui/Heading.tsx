import type { ReactNode } from 'react';
import { headingClassName } from '@longwing/shared';
export function Heading({
  level = 2,
  children,
  id,
  className = '',
}: {
  level?: 1 | 2 | 3;
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  const Tag = `h${level}` as 'h1' | 'h2' | 'h3';
  return (
    <Tag
      id={id}
      className={`${headingClassName} font-medium leading-snug tracking-tight ${className}`}
    >
      {children}
    </Tag>
  );
}
