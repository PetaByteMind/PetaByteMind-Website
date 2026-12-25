import React from 'react';

const TONES = {
  spark: 'bg-spark text-ground border-spark',
  outline: 'bg-ground text-accent-soft border-accent',
} as const;

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: keyof typeof TONES;
}

export function Badge({ tone = 'outline', className = '', ...props }: BadgeProps) {
  return <span className={`type-label inline-flex items-center gap-2 border-2 px-2 py-0.5 ${TONES[tone]} ${className}`} {...props} />;
}
