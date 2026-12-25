import { notFound } from 'next/navigation';
import { LandingPage } from '@/components/landing/LandingPage';
import { isLanguage } from '@/lib/i18n';

export default async function HomePage({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return <LandingPage lang={lang} />;
}
