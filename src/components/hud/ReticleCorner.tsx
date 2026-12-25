import React from 'react';

interface ReticleCornerProps {
  label?: string;
  className?: string;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

export function ReticleCorner({
  label,
  className = '',
  position = 'top-left',
}: ReticleCornerProps) {
  const isEnd = position.endsWith('right');
  const positionClasses = {
    'top-left': 'top-0 start-0',
    'top-right': 'top-0 end-0',
    'bottom-left': 'bottom-0 start-0',
    'bottom-right': 'bottom-0 end-0',
  }[position];

  return (
    <div
      className={`absolute pointer-events-none w-3 h-3 bg-accent border-4 border-action z-20 ${positionClasses} ${className}`}
    >
      {label && (
        // Positioned by a non-mono wrapper: the global `.font-mono { direction: ltr }` rule would otherwise
        // resolve `start`/`end` against LTR and push RTL labels outside their compartment.
        <span className={`absolute -top-1 ${isEnd ? 'hidden sm:block end-[12px]' : 'start-[12px]'} leading-3 whitespace-nowrap select-none`}>
          <span className="block text-[10px] leading-3 font-mono text-muted uppercase">{label}</span>
        </span>
      )}
    </div>
  );
}

export function CrosshairReticle({ className = '' }: { className?: string }) {
  return (
    <div className={`relative pointer-events-none flex items-center justify-center ${className}`}>
      <div className="w-4 h-[1px] bg-accent absolute" />
      <div className="h-4 w-[1px] bg-accent absolute" />
      <div className="w-1.5 h-1.5 border border-accent absolute" />
    </div>
  );
}
