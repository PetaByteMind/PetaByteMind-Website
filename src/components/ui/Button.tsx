import React from 'react';

const VARIANTS = {
  primary: 'bg-action text-ground border-ground shadow-pixel hover:bg-spark',
  secondary: 'bg-ground text-ink border-edge hover:border-accent-soft hover:bg-panel-high',
  selected: 'bg-accent text-ground border-accent shadow-pixel',
} as const;

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS;
}

export function Button({ variant = 'secondary', type = 'button', className = '', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`type-label inline-flex items-center gap-2 border-2 px-3 py-2 transition-colors duration-100 disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
