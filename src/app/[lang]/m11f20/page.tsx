import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PortalPage } from '@/components/portal/PortalPage';
import { PORTAL_PATH } from '@/data/portal';
import { PORTAL_META, isLanguage, pageMetadata } from '@/lib/i18n';

export async function generateMetadata({ params }: PageProps<'/[lang]/m11f20'>): Promise<Metadata> {
  const { lang } = await params;
  return isLanguage(lang) ? pageMetadata(lang, PORTAL_META[lang], PORTAL_PATH) : {};
}

export default async function PersonalLinksPage({ params }: PageProps<'/[lang]/m11f20'>) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return <PortalPage lang={lang} />;
}
