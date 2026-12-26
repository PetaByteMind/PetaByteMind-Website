import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import '../globals.css';
import '../motion.css';
import { fontVariables } from '../fonts';
import { StartAtTop } from '@/components/system/StartAtTop';
import { WebVitalsReporter } from '@/components/system/WebVitalsReporter';
import { THEME_COLOR } from '@/lib/brand';
import { LANGUAGES, SITE_META, SITE_URL, isLanguage, pageMetadata } from '@/lib/i18n';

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
  return {
    metadataBase: new URL(SITE_URL),
    applicationName: 'PetaByteMind',
    // src/app/favicon.ico (32 and 48px) is linked by Next automatically.
    icons: {
      icon: [
        { url: '/brand/icon-48.png', sizes: '48x48', type: 'image/png' },
        { url: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
        { url: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
      apple: [{ url: '/brand/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    },
    ...pageMetadata(lang, SITE_META[lang]),
  };
}

export default async function LangLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();

  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} className={fontVariables}>
      <body className="bg-ground text-ink font-sans antialiased selection:bg-accent selection:text-ground">
        <StartAtTop />
        <WebVitalsReporter />
        {children}
      </body>
    </html>
  );
}
