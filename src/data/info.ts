import type { Language } from '@/types';

interface InfoCopy {
  skip: string;
  stage: string;
  title: string;
  lead: string;
  general: { title: string; body: string; write: string };
  support: { body: string };
  personal: { title: string; body: string; links: string };
  about: { title: string; points: ReadonlyArray<{ title: string; body: string }> };
  explore: string;
}

export const INFO: Record<Language, InfoCopy> = {
  en: {
    skip: 'Skip to the email addresses',
    stage: 'Info desk',
    title: 'Info & contact',
    lead: 'Three addresses. Pick the one that fits, and write in English or Arabic.',
    general: {
      title: 'General inquiries',
      body: 'Questions, partnerships, media, and anything without a better address below.',
      write: 'Email us',
    },
    support: { body: 'A page is broken or something is unclear. Say which page and what happened.' },
    personal: { title: 'Mohammed directly', body: 'Straight to Mohammed Falah, founder of PetaByteMind.', links: 'Personal links' },
    about: {
      title: 'About PetaByteMind',
      points: [
        { title: 'The platform', body: 'A home for tech knowledge, engineering projects and video answers to questions from the community.' },
        { title: 'Two languages', body: 'Every page is written in both English and Arabic, and the switch keeps you on the same page.' },
        { title: 'Engineering first', body: 'Data, software, networks and hardware, explained the way one engineer explains it to another.' },
      ],
    },
    explore: 'Keep exploring',
  },
  ar: {
    skip: 'انتقل إلى عناوين البريد',
    stage: 'مكتب المعلومات',
    title: 'معلومات وتواصل',
    lead: 'ثلاثة عناوين. اختر ما يناسبك، واكتب بالعربية أو الإنجليزية.',
    general: {
      title: 'الاستفسارات العامة',
      body: 'للأسئلة والشراكات والإعلام، ولكل ما ليس له عنوان أنسب في الأسفل.',
      write: 'راسلنا',
    },
    support: { body: 'صفحة لا تعمل أو شيء غير واضح؟ اذكر الصفحة وما حدث.' },
    personal: { title: 'محمد مباشرة', body: 'إلى محمد فلاح، مؤسس PetaByteMind.', links: 'الروابط الشخصية' },
    about: {
      title: 'عن PetaByteMind',
      points: [
        { title: 'المنصة', body: 'مكان للمعرفة التقنية والمشاريع الهندسية والإجابة عن أسئلة المجتمع بالفيديو.' },
        { title: 'بلغتين', body: 'كل صفحة مكتوبة بالعربية والإنجليزية، وتبديل اللغة يبقيك في الصفحة نفسها.' },
        { title: 'الهندسة أولًا', body: 'البيانات والبرمجيات والشبكات والعتاد، بشرح مهندس لمهندس.' },
      ],
    },
    explore: 'تابع الاستكشاف',
  },
};
