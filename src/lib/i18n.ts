import type { Metadata } from 'next';
import type { Language } from '@/types';

export const LANGUAGES: readonly Language[] = ['en', 'ar'] as const;
export const SITE_URL = 'https://petabytemind.com';

export function isLanguage(value: string): value is Language {
  return (LANGUAGES as readonly string[]).includes(value);
}

interface PageMeta {
  title: string;
  description: string;
}

export const SITE_META: Record<Language, PageMeta> = {
  en: {
    title: 'PetaByteMind | Where engineering meets infinite curiosity',
    description:
      "PetaByteMind is Mohammed Falah's hub for tech knowledge, engineering projects and video answers to questions from the community.",
  },
  ar: {
    title: 'PetaByteMind | حيث تلتقي الهندسة بفضول لا حدود له',
    description: 'PetaByteMind منصة محمد فلاح للمعرفة التقنية والمشاريع الهندسية والإجابة عن أسئلة المجتمع بالفيديو.',
  },
};

export const IDE_META: Record<Language, PageMeta> = {
  en: {
    title: 'PetaByteMind // Cinematic IDE & Systems Portfolio',
    description:
      'Systems architecture studies, annotated kernel-level code, live edge telemetry, and a MENA ↔ North America engineering network — presented as a cinematic IDE.',
  },
  ar: {
    title: 'PetaByteMind // بيئة تطوير سينمائية ومحفظة هندسة النظم',
    description:
      'دراسات معمارية للنظم، شفرات برمجية موثقة على مستوى النواة، قياسات حية من الحافة، وشبكة هندسية تربط الشرق الأوسط وشمال أفريقيا بأمريكا الشمالية.',
  },
};

/** Title, canonical/hreflang links and share cards for one page. `path` is what follows the language, e.g. `/ide`. */
export function pageMetadata(lang: Language, { title, description }: PageMeta, path = ''): Metadata {
  const image = { url: '/brand/og.png', width: 1200, height: 630, alt: 'PetaByteMind circuit-brain emblem' };
  return {
    title,
    description,
    alternates: {
      canonical: `/${lang}${path}`,
      languages: { en: `/en${path}`, ar: `/ar${path}`, 'x-default': `/en${path}` },
    },
    openGraph: {
      type: 'website',
      url: `/${lang}${path}`,
      siteName: 'PetaByteMind',
      title,
      description,
      locale: lang === 'ar' ? 'ar_IQ' : 'en_US',
      alternateLocale: lang === 'ar' ? ['en_US'] : ['ar_IQ'],
      images: [image],
    },
    twitter: { card: 'summary_large_image', site: '@PetaByteMind', title, description, images: [image] },
  };
}
