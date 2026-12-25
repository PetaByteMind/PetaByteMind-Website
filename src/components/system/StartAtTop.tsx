'use client';

// Without a #hash, every load and reload starts at the top instead of the old scroll position. Runs before first paint.
const SCRIPT = "if(!location.hash&&'scrollRestoration' in history)history.scrollRestoration='manual'";

export function StartAtTop() {
  return (
    <script
      // Only the server's copy should run. React warns about runnable scripts it creates itself, as on a language switch.
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: SCRIPT }}
    />
  );
}
