import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { audio } from '../audio/AudioEngine';

type Variant = 'primary' | 'ghost' | 'plain';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
  full?: boolean;
}

export function Button({ variant = 'ghost', full, className = '', children, onClick, ...rest }: ButtonProps) {
  const variantClass = variant === 'primary' ? 'btn-primary' : variant === 'ghost' ? 'btn-ghost' : '';
  return (
    <button
      type="button"
      className={`btn ${variantClass} ${full ? 'w-full' : ''} ${className}`}
      onClick={(e) => {
        audio.click();
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
