import React from 'react';

const VARIANTS = {
  primary: 'bg-action text-ground border-ground shadow-pixel hover:bg-spark',
  secondary: 'bg-ground text-ink border-edge hover:border-accent-soft hover:bg-panel-high',
} as const;

type Variant = keyof typeof VARIANTS;

/** The button look, for links that should read as buttons. */
export function buttonClass(variant: Variant = 'secondary', className = '') {
  return `type-label inline-flex min-h-11 items-center gap-2 border-2 px-3 py-2 transition-colors duration-100 disabled:opacity-50 ${VARIANTS[variant]} ${className}`;
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({ variant, type = 'button', className, ...props }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}
