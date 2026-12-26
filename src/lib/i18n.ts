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

export const ABOUT_META: Record<Language, PageMeta> = {
  en: {
    title: 'Mohammed Falah | Engineer Dossier | PetaByteMind',
    description:
      'Meet Mohammed Falah, Computer Engineering student, full-stack developer and founder of PetaByteMind: interactive skill map, engineering projects, CV and collaboration requests.',
  },
  ar: {
    title: 'محمد فلاح | ملف المهندس التفاعلي | PetaByteMind',
    description:
      'تعرّف على محمد فلاح، طالب هندسة الحاسوب ومطور الويب المتكامل ومؤسس PetaByteMind: خريطة مهارات تفاعلية ومشاريع هندسية وسيرة ذاتية وطلبات التعاون.',
  },
};

export const PORTAL_META: Record<Language, PageMeta> = {
  en: {
    title: 'Mohammed Falah (@M11F20) | Personal Links | PetaByteMind',
    description: "All of Mohammed Falah's personal accounts in one place: X, GitHub, LinkedIn, Facebook, Instagram, TikTok and WhatsApp.",
  },
  ar: {
    title: 'محمد فلاح (@M11F20) | الروابط الشخصية | PetaByteMind',
    description: 'كل حسابات محمد فلاح الشخصية في مكان واحد: إكس وجيت هاب ولينكدإن وفيسبوك وإنستغرام وتيك توك وواتساب.',
  },
};

export const INFO_META: Record<Language, PageMeta> = {
  en: {
    title: 'Info & Contact | PetaByteMind',
    description: 'Contact PetaByteMind: general inquiries, technical support and Mohammed Falah directly. Plus what the platform is about, in English and Arabic.',
  },
  ar: {
    title: 'معلومات وتواصل | PetaByteMind',
    description: 'تواصل مع PetaByteMind: الاستفسارات العامة والدعم الفني ومحمد فلاح مباشرة، مع نبذة عن المنصة بالعربية والإنجليزية.',
  },
};

/** Title, canonical/hreflang links and share cards for one page. `path` is what follows the language, e.g. `/about`. */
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
