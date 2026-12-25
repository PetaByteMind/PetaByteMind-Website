import type { IconName } from '@/components/landing/PixelIcon';
import type { Language } from '@/types';

export const PORTAL_PATH = '/m11f20';
export const HANDLE = '@M11F20';

interface PersonalLink {
  id: IconName;
  href: string;
  label: Record<Language, string>;
  /** The address on that site, or what the link does. */
  detail: string | Record<Language, string>;
  tone: 'accent' | 'spark' | 'action';
}

/** Mohammed's own accounts, in display order. PetaByteMind's are SOCIAL_LINKS in landing.ts. */
export const PERSONAL_LINKS: readonly PersonalLink[] = [
  { id: 'x', href: 'https://x.com/M11f20', label: { en: 'X (Twitter)', ar: 'X (تويتر)' }, detail: '@M11f20', tone: 'accent' },
  { id: 'github', href: 'https://github.com/M11F20', label: { en: 'GitHub', ar: 'جيت هاب' }, detail: '@M11F20', tone: 'spark' },
  { id: 'linkedin', href: 'https://www.linkedin.com/in/m11f20', label: { en: 'LinkedIn', ar: 'لينكدإن' }, detail: 'in/m11f20', tone: 'spark' },
  { id: 'facebook', href: 'https://www.facebook.com/m11f20', label: { en: 'Facebook', ar: 'فيسبوك' }, detail: 'm11f20', tone: 'accent' },
  { id: 'instagram', href: 'https://www.instagram.com/m11f20', label: { en: 'Instagram', ar: 'إنستغرام' }, detail: '@m11f20', tone: 'accent' },
  { id: 'tiktok', href: 'https://www.tiktok.com/@m11f20', label: { en: 'TikTok', ar: 'تيك توك' }, detail: '@m11f20', tone: 'spark' },
  { id: 'whatsapp', href: 'https://wa.me/9647763715460', label: { en: 'WhatsApp', ar: 'واتساب' }, detail: { en: 'Direct chat', ar: 'محادثة مباشرة' }, tone: 'action' },
];

interface PortalCopy {
  skip: string;
  stage: string;
  name: string;
  /** Accessible name of Mohammed's name wherever it links here. */
  open: string;
  role: string;
  portraitAlt: string;
  lead: string;
  handle: string;
  copy: string;
  copyLabel: string;
  copied: string;
  copyFailed: string;
  xp: string;
  dossier: string;
  hub: string;
  links: string;
  newTab: string;
  block: string;
  coin: string;
}

export const PORTAL: Record<Language, PortalCopy> = {
  en: {
    skip: 'Skip to the links',
    stage: 'Player profile',
    name: 'Mohammed Falah',
    open: 'Mohammed Falah — Open personal links portal',
    role: 'Founder of PetaByteMind',
    portraitAlt: 'Pixel-art portrait of Mohammed Falah',
    lead: "Mohammed's personal accounts, all on one screen.",
    handle: 'Handle',
    copy: 'Copy',
    copyLabel: 'Copy the handle @M11F20',
    copied: 'Copied!',
    copyFailed: 'Could not copy',
    xp: 'Session XP',
    dossier: 'Engineer Dossier',
    hub: 'PetaByteMind Hub',
    links: 'Personal links',
    newTab: '(opens in a new tab)',
    block: 'Mystery block: collect 50 XP',
    coin: 'Gold coin: collect 50 XP',
  },
  ar: {
    skip: 'انتقل إلى الروابط',
    stage: 'ملف اللاعب',
    name: 'محمد فلاح',
    open: 'محمد فلاح — فتح صفحة الروابط الشخصية',
    role: 'مؤسس PetaByteMind',
    portraitAlt: 'صورة محمد فلاح بأسلوب البكسل',
    lead: 'حسابات محمد الشخصية كلها في شاشة واحدة.',
    handle: 'المعرّف',
    copy: 'نسخ',
    copyLabel: 'انسخ المعرّف @M11F20',
    copied: 'تم النسخ!',
    copyFailed: 'تعذّر النسخ',
    xp: 'نقاط الجلسة XP',
    dossier: 'ملف المهندس',
    hub: 'منصة PetaByteMind',
    links: 'الروابط الشخصية',
    newTab: '(يفتح في تبويب جديد)',
    block: 'صندوق غامض: اجمع 50 نقطة XP',
    coin: 'عملة ذهبية: اجمع 50 نقطة XP',
  },
};
