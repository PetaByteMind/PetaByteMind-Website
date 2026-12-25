import type { Language, Localized } from '@/types';
import { pick } from '@/data/about';

/** Small tool or technology name. Arabic names use the reading font, Latin ones the code font. */
export function Tag({ text, lang }: { text: Localized; lang: Language }) {
  const label = pick(text, lang);
  const font = /[\u0621-\u064a]/.test(label) ? 'font-sans' : 'font-mono';
  return <li className={`border border-edge bg-panel px-2 py-1 text-xs text-ink ${font}`}>{label}</li>;
}

export function TagList({ items, lang, className = '' }: { items: readonly Localized[]; lang: Language; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`}>
      {items.map((item) => (
        <Tag key={pick(item, 'en')} text={item} lang={lang} />
      ))}
    </ul>
  );
}
