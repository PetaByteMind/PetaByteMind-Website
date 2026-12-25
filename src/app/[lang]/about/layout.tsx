import { notFound } from 'next/navigation';
import { isLanguage } from '@/lib/i18n';
import { Providers } from './providers';

/** The dossier's live contexts (presence socket, polling, clock) mount here, so the homepage never opens them. */
export default async function AboutLayout({ children, params }: LayoutProps<'/[lang]/about'>) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return <Providers language={lang}>{children}</Providers>;
}
