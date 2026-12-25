/** Text wordmark, shown beside the emblem. */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span dir="ltr" className={`font-brand ${className}`}>
      <span className="text-accent">PETABYTE</span>
      <span className="text-action">MIND</span>
    </span>
  );
}
