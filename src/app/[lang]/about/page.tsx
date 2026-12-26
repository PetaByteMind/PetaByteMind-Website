import type { Metadata } from 'next';
import { AboutShell } from '@/components/shell/AboutShell';
import { ABOUT_META, isLanguage, pageMetadata } from '@/lib/i18n';

export async function generateMetadata({ params }: PageProps<'/[lang]/about'>): Promise<Metadata> {
  const { lang } = await params;
  return isLanguage(lang) ? pageMetadata(lang, ABOUT_META[lang], '/about') : {};
}

export default function AboutPage() {
  return <AboutShell />;
}
