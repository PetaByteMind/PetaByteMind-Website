import { notFound } from 'next/navigation';
import { isLanguage } from '@/lib/i18n';
import { Providers } from './providers';

/** The IDE's live contexts (presence socket, polling, clock) mount here, so the homepage never opens them. */
export default async function IdeLayout({ children, params }: LayoutProps<'/[lang]/ide'>) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return <Providers language={lang}>{children}</Providers>;
}
