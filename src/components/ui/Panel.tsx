import React from 'react';

/** Framed section on the page background. Holds ReticleCorner blocks, so it is always positioned. */
export function Panel({ className = '', ...props }: React.HTMLAttributes<HTMLElement>) {
  return <section className={`relative bg-ground border-2 border-edge ${className}`} {...props} />;
}
