import type { Language } from '@/types';

export const WHATSAPP_URL = 'https://wa.me/9647712299299';
export const X_COMPOSE_URL = 'https://x.com/intent/post';

/** Official profiles, in display order. */
export const SOCIAL_LINKS: ReadonlyArray<{ href: string; label: Record<Language, string> }> = [
  { href: 'https://www.linkedin.com/company/petabytemind', label: { en: 'LinkedIn', ar: 'لينكدإن' } },
  { href: 'https://github.com/PetaByteMind', label: { en: 'GitHub', ar: 'جيت هاب' } },
  { href: 'https://www.youtube.com/@PetaByteMind', label: { en: 'YouTube', ar: 'يوتيوب' } },
  { href: 'https://www.instagram.com/PetaByteMind', label: { en: 'Instagram', ar: 'إنستغرام' } },
  { href: 'https://tiktok.com/@PetaByteMind', label: { en: 'TikTok', ar: 'تيك توك' } },
  { href: 'https://x.com/PetaByteMind', label: { en: 'X', ar: 'X' } },
  { href: 'https://www.facebook.com/profile.php?id=61597877556614', label: { en: 'Facebook', ar: 'فيسبوك' } },
  { href: WHATSAPP_URL, label: { en: 'WhatsApp', ar: 'واتساب' } },
];

type Tone = 'accent' | 'spark' | 'hp';

interface Stat {
  label: string;
  value: string;
  tone: Tone;
  /** How full the bar is, in percent. */
  fill: number;
}

interface LandingCopy {
  skip: string;
  nav: NavCopy;
  stages: StageCopy;
  hero: { stage: string; title: string; lead: string; ask: string; explore: string };
  host: { name: string; role: string; portraitAlt: string; dossier: string; stats: readonly Stat[] };
  hub: {
    title: string;
    lead: string;
    cards: ReadonlyArray<{ sprite: string; title: string; body: string; link: string; href: string }>;
  };
  ask: AskCopy;
  social: string;
}

export interface NavCopy {
  label: string;
  content: string;
  ask: string;
  follow: string;
  about: string;
  /** Accessible name of the floating emblem button. */
  menu: string;
  home: string;
  top: string;
}

export interface StageCopy {
  label: string;
  /** Hero, content, ask and links, in page order. */
  names: readonly [string, string, string, string];
}

export interface AskCopy {
  title: string;
  lead: string;
  label: string;
  placeholder: string;
  /** Shown when a send button is pressed with no question. */
  empty: string;
  whatsapp: string;
  x: string;
  note: string;
  /** Opens the WhatsApp message, before the visitor's question. */
  greeting: string;
}

const INSTAGRAM = 'https://www.instagram.com/PetaByteMind';
const CODE = 'https://github.com/M11F20';

export const LANDING: Record<Language, LandingCopy> = {
  en: {
    skip: 'Skip to content',
    nav: { label: 'Main', content: 'Hub', ask: 'Ask', follow: 'Follow', about: 'About', menu: 'PetaByteMind menu', home: 'Home',
      top: 'Back to top' },
    stages: { label: 'Stages', names: ['Hero', 'Content', 'Ask', 'Links'] },
    hero: {
      stage: 'Stage 01 // PetaByteMind',
      title: 'Where engineering meets infinite curiosity',
      lead: "PetaByteMind is Mohammed Falah's hub for tech knowledge, engineering projects and video answers to questions from the community.",
      ask: 'Ask a question',
      explore: 'Explore the hub',
    },
    host: {
      name: 'Mohammed Falah',
      role: 'Chief Engineer',
      portraitAlt: 'Pixel-art portrait of Mohammed Falah in a blue engineering vest, smiling and holding an orange phone',
      dossier: 'Open Engineer Dossier',
      stats: [
        { label: 'Level', value: '99', tone: 'spark', fill: 99 },
        { label: 'HP', value: '100/100', tone: 'hp', fill: 100 },
        { label: 'INT', value: '5/5', tone: 'spark', fill: 100 },
        { label: 'Tech skill', value: '99/99', tone: 'accent', fill: 100 },
        { label: 'Data', value: '1 petabyte', tone: 'accent', fill: 100 },
        { label: 'Curiosity', value: 'MAX', tone: 'spark', fill: 100 },
      ],
    },
    hub: {
      title: 'Explore the hub',
      lead: 'Three ways in, depending on whether you want to learn, build or ask.',
      cards: [
        {
          sprite: 'circuit-block',
          title: 'Tech content',
          body: 'Data, software and new technology, explained the way one engineer explains it to another.',
          link: 'See posts on Instagram',
          href: INSTAGRAM,
        },
        {
          sprite: 'microchip',
          title: 'Engineering projects',
          body: 'Engineering builds and experiments from the workbench, with the code there to read and reuse.',
          link: 'Browse code on GitHub',
          href: CODE,
        },
        {
          sprite: 'video-monitor',
          title: 'Community Q&A videos',
          body: 'Questions from the community, read off the orange phone and answered on video, wherever the day is happening.',
          link: 'Send your question',
          href: '#ask',
        },
      ],
    },
    ask: {
      title: 'The orange phone is on',
      lead: 'Stuck on a query, a circuit or a career choice? Write it here and Mohammed could answer it in an upcoming video.',
      label: 'Your question',
      placeholder: 'Why is my SQL query so slow?',
      empty: 'Write your question first, then press send.',
      whatsapp: 'Send on WhatsApp',
      x: 'Post on X',
      note: 'This opens the app with your question filled in. WhatsApp is private; a post on X is public.',
      greeting: 'Hi PetaByteMind, my question: ',
    },
    social: 'Social profiles',
  },
  ar: {
    skip: 'انتقل إلى المحتوى',
    nav: { label: 'الرئيسية', content: 'المحتوى', ask: 'اسأل', follow: 'تابعنا', about: 'من أنا', menu: 'قائمة PetaByteMind', home: 'الرئيسية',
      top: 'العودة إلى الأعلى' },
    stages: { label: 'المراحل', names: ['البداية', 'المحتوى', 'اسأل', 'الروابط'] },
    hero: {
      stage: 'المرحلة 01 // بيتابايت مايند',
      title: 'حيث تلتقي الهندسة بفضول لا حدود له',
      lead: 'PetaByteMind منصة محمد فلاح للمعرفة التقنية والمشاريع الهندسية والإجابة عن أسئلة المجتمع بالفيديو.',
      ask: 'اطرح سؤالك',
      explore: 'استكشف المنصة',
    },
    host: {
      name: 'محمد فلاح',
      role: 'كبير المهندسين',
      portraitAlt: 'صورة بكسل لمحمد فلاح يرتدي سترة هندسية زرقاء ويبتسم وفي يده هاتف برتقالي',
      dossier: 'ملف المهندس التفاعلي',
      stats: [
        { label: 'المستوى', value: '99', tone: 'spark', fill: 99 },
        { label: 'الطاقة', value: '100/100', tone: 'hp', fill: 100 },
        { label: 'الذكاء', value: '5/5', tone: 'spark', fill: 100 },
        { label: 'المهارة', value: '99/99', tone: 'accent', fill: 100 },
        { label: 'البيانات', value: '1 بيتابايت', tone: 'accent', fill: 100 },
        { label: 'الفضول', value: 'بلا حد', tone: 'spark', fill: 100 },
      ],
    },
    hub: {
      title: 'استكشف المنصة',
      lead: 'ثلاثة مداخل: لتتعلم، أو لتبني، أو لتسأل.',
      cards: [
        {
          sprite: 'circuit-block',
          title: 'محتوى تقني',
          body: 'البيانات والبرمجيات والتقنيات الجديدة، بشرح مهندس لمهندس.',
          link: 'شاهد المنشورات على إنستغرام',
          href: INSTAGRAM,
        },
        {
          sprite: 'microchip',
          title: 'مشاريع هندسية',
          body: 'مشاريع وتجارب هندسية من طاولة العمل، مع شيفرة يمكنك قراءتها وإعادة استخدامها.',
          link: 'تصفح الشيفرة على GitHub',
          href: CODE,
        },
        {
          sprite: 'video-monitor',
          title: 'أسئلة المجتمع بالفيديو',
          body: 'أسئلة المجتمع تصل إلى الهاتف البرتقالي، ونجيب عنها في فيديوهات أينما كنا.',
          link: 'أرسل سؤالك',
          href: '#ask',
        },
      ],
    },
    ask: {
      title: 'الهاتف البرتقالي بانتظارك',
      lead: 'هل تواجهك مشكلة برمجية أو سؤال تقني أو قرار مهني؟ اكتب سؤالك هنا، وقد يجيب عنه محمد في أحد الفيديوهات القادمة.',
      label: 'سؤالك',
      placeholder: 'لماذا استعلام SQL عندي بطيء؟',
      empty: 'اكتب سؤالك أولًا، ثم اضغط إرسال.',
      whatsapp: 'أرسل عبر واتساب',
      x: 'انشر على X',
      note: 'يفتح التطبيق وسؤالك مكتوب فيه. رسالة واتساب خاصة، أما المنشور على X فيراه الجميع.',
      greeting: 'مرحبًا PetaByteMind، سؤالي: ',
    },
    social: 'حساباتنا',
  },
};
