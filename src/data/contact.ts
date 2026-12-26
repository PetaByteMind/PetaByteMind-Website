import type { Language } from '@/types';

export const INFO_PATH = '/info';

/** PetaByteMind's public addresses. Cloudflare Email Routing forwards them; never write where to in this repository. */
export const EMAILS = {
  info: 'info@petabytemind.com',
  support: 'support@petabytemind.com',
  personal: 'Mohammed@petabytemind.com',
} as const;

interface ContactCopy {
  email: string;
  support: string;
  copy: string;
  /** Accessible name of a copy button. The address follows it. */
  copyAddress: string;
  copied: string;
  copyFailed: string;
  /** Link to the Info page. */
  info: string;
  supportNote: { title: string; body: string; link: string };
}

export const CONTACT: Record<Language, ContactCopy> = {
  en: {
    email: 'Email',
    support: 'Support',
    copy: 'Copy',
    copyAddress: 'Copy the address',
    copied: 'Copied!',
    copyFailed: 'Could not copy',
    info: 'Info & contact',
    supportNote: {
      title: 'Something not working?',
      body: 'If a page or this form gives you trouble, write to support and say what happened.',
      link: 'All contact addresses',
    },
  },
  ar: {
    email: 'البريد الإلكتروني',
    support: 'الدعم الفني',
    copy: 'نسخ',
    copyAddress: 'انسخ العنوان',
    copied: 'تم النسخ!',
    copyFailed: 'تعذّر النسخ',
    info: 'معلومات وتواصل',
    supportNote: {
      title: 'هل واجهتك مشكلة؟',
      body: 'إذا تعطلت صفحة أو تعذّر إرسال النموذج، راسل الدعم الفني واشرح ما حدث.',
      link: 'كل عناوين التواصل',
    },
  },
};
