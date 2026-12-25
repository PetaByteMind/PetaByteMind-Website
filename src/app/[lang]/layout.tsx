import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import '../globals.css';
import { fontVariables } from '../fonts';
import { Providers } from '../providers';
import { THEME_COLOR } from '@/lib/brand';
import { LANGUAGES, SITE_META, SITE_URL, isLanguage } from '@/lib/i18n';

export const dynamicParams = false;

export function generateStaticParams() {
  return LANGUAGES.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) return {};
  const meta = SITE_META[lang];
  return {
    metadataBase: new URL(SITE_URL),
    title: meta.title,
    description: meta.description,
    icons: { icon: '/brand/icon-48.png', apple: '/brand/icon-192.png' },
    alternates: {
      canonical: `/${lang}`,
      languages: { en: '/en', ar: '/ar', 'x-default': '/en' },
    },
    openGraph: {
      type: 'website',
      url: `/${lang}`,
      siteName: 'PetaByteMind',
      title: meta.title,
      description: meta.description,
      locale: lang === 'ar' ? 'ar_IQ' : 'en_US',
      alternateLocale: lang === 'ar' ? ['en_US'] : ['ar_IQ'],
      images: [{ url: '/brand/og.png', width: 1200, height: 630, alt: 'PetaByteMind' }],
    },
    twitter: { card: 'summary_large_image', title: meta.title, description: meta.description, images: ['/brand/og.png'] },
  };
}

export default async function LangLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();

  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} className={fontVariables}>
      <body className="bg-ground text-ink font-sans antialiased selection:bg-accent selection:text-ground">
        <Providers language={lang}>{children}</Providers>
      </body>
    </html>
  );
}
