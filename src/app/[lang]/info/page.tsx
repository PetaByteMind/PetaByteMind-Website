import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { InfoPage } from '@/components/info/InfoPage';
import { INFO_PATH } from '@/data/contact';
import { INFO_META, isLanguage, pageMetadata } from '@/lib/i18n';

export async function generateMetadata({ params }: PageProps<'/[lang]/info'>): Promise<Metadata> {
  const { lang } = await params;
  return isLanguage(lang) ? pageMetadata(lang, INFO_META[lang], INFO_PATH) : {};
}

export default async function InfoRoute({ params }: PageProps<'/[lang]/info'>) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return <InfoPage lang={lang} />;
}
