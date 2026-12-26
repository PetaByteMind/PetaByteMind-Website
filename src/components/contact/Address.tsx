import { EMAILS } from '@/data/contact';

/** An address, always left to right. Where it does not fit one line it breaks after the @. */
export function Address({ of, className }: { of: keyof typeof EMAILS; className: string }) {
  const [name, domain] = EMAILS[of].split('@');
  return (
    <bdi dir="ltr" className={className}>
      {name}@<wbr />
      {domain}
    </bdi>
  );
}
