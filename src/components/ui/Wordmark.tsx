/** Text wordmark, used until the standalone emblem file is available. */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span dir="ltr" className={`font-brand ${className}`}>
      <span className="text-accent">PETABYTE</span>
      <span className="text-action">MIND</span>
    </span>
  );
}
