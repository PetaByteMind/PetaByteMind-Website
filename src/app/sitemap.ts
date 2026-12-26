import type { MetadataRoute } from 'next';
import { INFO_PATH } from '@/data/contact';
import { PORTAL_PATH } from '@/data/portal';
import { LANGUAGES, SITE_URL } from '@/lib/i18n';

const PAGES = [
  { path: '', priority: 1 },
  { path: '/about', priority: 0.8 },
  { path: PORTAL_PATH, priority: 0.7 },
  { path: INFO_PATH, priority: 0.6 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap(({ path, priority }) =>
    LANGUAGES.map((lang) => ({
      url: `${SITE_URL}/${lang}${path}`,
      changeFrequency: 'weekly' as const,
      priority: lang === 'en' ? priority : priority - 0.1,
      alternates: { languages: { en: `${SITE_URL}/en${path}`, ar: `${SITE_URL}/ar${path}` } },
    })),
  );
}
