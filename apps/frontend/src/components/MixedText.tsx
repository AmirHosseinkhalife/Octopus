'use client';

import { ReactNode } from 'react';

interface MixedTextProps {
  children: ReactNode;
  className?: string;
}

/**
 * کامپوننت برای نمایش خودکار فونت فارسی و انگلیسی
 * حروف فارسی با IRANSans و حروف انگلیسی با JetBrains Mono نمایش داده می‌شوند
 */
export function MixedText({ children, className = '' }: MixedTextProps) {
  return (
    <span className={`font-mixed ${className}`}>
      {children}
    </span>
  );
}

