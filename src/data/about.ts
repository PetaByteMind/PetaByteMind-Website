import type { InquiryType, Region } from '@/lib/contracts';
import type { Language, Localized, Project, ProjectStatus, SkillId, SkillNode, WorkspaceId } from '@/types';

/** Empty until public/cv/mohammed-falah-cv.pdf exists at build time (see next.config.mjs). */
export const CV_URL = process.env.NEXT_PUBLIC_CV_URL ?? '';

export const pick = (text: Localized, lang: Language) => (typeof text === 'string' ? text : text[lang]);

export const SKILLS: readonly SkillNode[] = [
  {
    id: 'frontend',
    index: '01',
    code: 'FRONTEND // UI',
    title: { en: 'Web interfaces', ar: 'واجهات الويب' },
    summary: {
      en: 'Fast, accessible interfaces that read naturally in English and in Arabic, from the layout grid down to how the letters join.',
      ar: 'واجهات سريعة وسهلة الاستخدام، طبيعية القراءة بالعربية والإنجليزية، من شبكة التخطيط حتى اتصال الحروف.',
    },
    tools: ['Next.js App Router', 'React.js', 'Tailwind CSS', 'TypeScript', { en: 'RTL / bilingual systems', ar: 'أنظمة ثنائية اللغة وRTL' }],
    linkedTo: ['backend', 'media'],
    projects: ['platform'],
    position: { x: 22, y: 16 },
  },
  {
    id: 'backend',
    index: '02',
    code: 'BACKEND // EDGE',
    title: { en: 'Services at the edge', ar: 'خدمات على الحافة' },
    summary: {
      en: 'APIs, data and real-time connections that run on the Cloudflare network, close to the visitor. The live numbers on this page come from them.',
      ar: 'واجهات برمجية وبيانات واتصالات لحظية تعمل على شبكة Cloudflare بالقرب من الزائر، ومنها تأتي الأرقام الحية في هذه الصفحة.',
    },
    tools: ['Cloudflare Workers & Pages', 'Durable Objects', 'D1', 'Python', 'C#', 'REST / WebSockets'],
    linkedTo: ['frontend', 'systems'],
    projects: ['platform'],
    position: { x: 78, y: 16 },
  },
  {
    id: 'systems',
    index: '03',
    code: 'SYSTEMS // 5G',
    title: { en: 'Networks and control', ar: 'الشبكات وأنظمة التحكم' },
    summary: {
      en: 'Where software meets hardware: private 5G networks divided into slices for different kinds of traffic, and digital controllers for moving machines.',
      ar: 'حيث تلتقي البرمجيات بالعتاد: شبكات جيل خامس خاصة مقسّمة إلى شرائح حسب نوع الاتصال، ومتحكمات رقمية للآلات المتحركة.',
    },
    tools: [
      { en: '5G private networks', ar: 'شبكات 5G الخاصة' },
      { en: 'Network slicing', ar: 'تقطيع الشبكة' },
      'URLLC / mMTC / eMBB',
      { en: 'Digital control systems', ar: 'أنظمة التحكم الرقمي' },
    ],
    linkedTo: ['backend', 'ai'],
    projects: ['private-5g', 'control-research'],
    position: { x: 78, y: 54 },
  },
  {
    id: 'ai',
    index: '04',
    code: 'AI // VISION',
    title: { en: 'Computer vision', ar: 'الرؤية الحاسوبية' },
    summary: {
      en: 'Teaching machines to recognise what is in a picture, with both deep networks and classic image features, and using AI tools as part of everyday engineering.',
      ar: 'تعليم الآلة التعرف على محتوى الصور بالشبكات العميقة وخصائص الصورة التقليدية، والاستعانة بأدوات الذكاء الاصطناعي في العمل الهندسي اليومي.',
    },
    tools: ['ResNet-50', 'PCA', 'HOG', 'HSV', 'YOLOv8', { en: 'AI-assisted engineering', ar: 'هندسة بمساعدة الذكاء الاصطناعي' }],
    linkedTo: ['systems', 'media'],
    projects: ['dog-retrieval', 'control-research'],
    position: { x: 50, y: 86 },
  },
  {
    id: 'media',
    index: '05',
    code: 'MEDIA // 32-BIT',
    title: { en: 'Video and brand', ar: 'الفيديو والهوية البصرية' },
    summary: {
      en: 'Explaining engineering on camera, from the iPhone recording to the colour grade, and directing the 32-bit look you see across PetaByteMind.',
      ar: 'شرح الهندسة أمام الكاميرا، من التصوير بالآيفون حتى تصحيح الألوان، وتوجيه هوية 32-بت التي تراها في كل أنحاء PetaByteMind.',
    },
    tools: ['DaVinci Resolve', 'iPhone 15 Pro', 'Apple Log', 'Rec. 709 LUTs', { en: '32-bit retro-tech brand direction', ar: 'توجيه هوية 32-بت' }],
    linkedTo: ['frontend', 'ai'],
    projects: ['platform'],
    position: { x: 22, y: 54 },
  },
];

export const PROJECTS: readonly Project[] = [
  {
    id: 'platform',
    index: '01',
    status: 'live',
    kind: { en: 'Full-stack platform', ar: 'منصة ويب متكاملة' },
    title: { en: 'PetaByteMind Platform', ar: 'منصة PetaByteMind' },
    summary: {
      en: 'The site you are on: a bilingual home for tech knowledge, engineering projects and community questions at petabytemind.com.',
      ar: 'الموقع الذي تتصفحه الآن: منصة ثنائية اللغة للمعرفة التقنية والمشاريع الهندسية وأسئلة المجتمع على petabytemind.com.',
    },
    points: {
      en: ['English and Arabic, each with its own direction and type', 'Live visitor count held by a Durable Object', 'Collaboration requests checked by Turnstile and stored in D1'],
      ar: ['عربي وإنجليزي، لكل لغة اتجاهها وخطوطها', 'عدد الزوار المباشر يديره Durable Object', 'طلبات التعاون يتحقق منها Turnstile وتُحفظ في D1'],
    },
    stack: ['Next.js', 'Tailwind CSS', 'Cloudflare Workers', 'Durable Objects', 'D1', 'Turnstile'],
    repoUrl: 'https://github.com/PetaByteMind',
  },
  {
    id: 'private-5g',
    index: '02',
    status: 'progress',
    kind: { en: 'Senior graduation project', ar: 'مشروع التخرج' },
    title: { en: '5G Private Network with Network Slicing', ar: 'شبكة 5G خاصة مع تقطيع الشبكة' },
    summary: {
      en: 'A 5G Standalone core for Industry 4.0, with one private network split into separate slices for smart factory automation.',
      ar: 'نواة 5G مستقلة (Standalone) للصناعة 4.0: شبكة خاصة واحدة مقسّمة إلى شرائح منفصلة لأتمتة المصانع الذكية.',
    },
    points: {
      en: ['URLLC: control signals that cannot arrive late', 'mMTC: large numbers of small sensors', 'eMBB: high-bandwidth traffic such as video'],
      ar: ['شريحة URLLC: إشارات تحكم لا تحتمل التأخير', 'شريحة mMTC: أعداد كبيرة من الحساسات الصغيرة', 'شريحة eMBB: بيانات عالية السعة مثل الفيديو'],
    },
    stack: ['5G Standalone', 'URLLC', 'mMTC', 'eMBB', { en: 'Industry 4.0', ar: 'الصناعة 4.0' }],
    split: { hardware: 60, software: 40 },
  },
  {
    id: 'dog-retrieval',
    index: '03',
    status: 'code',
    kind: { en: 'Course project // COM404', ar: 'مشروع مادة // COM404' },
    title: { en: 'Computer Vision Dog Breed Retrieval', ar: 'استرجاع صور سلالات الكلاب بالرؤية الحاسوبية' },
    summary: {
      en: 'Give it one photo of a dog and it finds the most similar photos of the same breed in the Stanford Dogs dataset.',
      ar: 'أعطه صورة واحدة لكلب، فيبحث في مجموعة Stanford Dogs عن أكثر الصور شبهًا من السلالة نفسها.',
    },
    points: {
      en: ['Deep features from ResNet-50', 'Classic features: HSV colour histograms and HOG descriptors', 'PCA to shrink the features, with both approaches compared'],
      ar: ['خصائص عميقة من ResNet-50', 'خصائص تقليدية: مدرجات ألوان HSV وواصفات HOG', 'تقليص الأبعاد بطريقة PCA، مع مقارنة الأسلوبين'],
    },
    stack: ['Python', 'ResNet-50', 'PCA', 'HSV', 'HOG', 'Stanford Dogs'],
    repoUrl: 'https://github.com/M11F20/COM404-CV026-Mohammed-Falah-Jasir',
  },
  {
    id: 'control-research',
    index: '04',
    status: 'research',
    kind: { en: 'Technical modeling', ar: 'نمذجة تقنية' },
    title: { en: 'Intelligent Control & Vision Research', ar: 'أبحاث التحكم الذكي والرؤية' },
    summary: {
      en: 'Two studies of machines that have to react in real time: a high-speed maglev train and a traffic signal that learns.',
      ar: 'دراستان عن آلات عليها أن تستجيب لحظيًا: قطار مغناطيسي فائق السرعة، وإشارة مرور تتعلم.',
    },
    points: {
      en: ['Maglev digital control: electrodynamic suspension (EDS), active damping and voltage stabilization', 'Smart traffic signals: YOLOv8 to see the road, Q-learning to choose the signal'],
      ar: ['التحكم الرقمي بقطار Maglev: التعليق الكهروديناميكي (EDS) والتخميد النشط وتثبيت الجهد', 'إشارات مرور ذكية: YOLOv8 لرؤية الطريق، وQ-learning لاختيار الإشارة'],
    },
    stack: ['Maglev EDS', { en: 'Digital control', ar: 'التحكم الرقمي' }, 'YOLOv8', 'Q-learning'],
  },
];

/** Each group opens the matching node on the skill map. */
export const STACK_GROUPS: ReadonlyArray<{ skill: SkillId; title: Record<Language, string>; items: readonly Localized[] }> = [
  { skill: 'frontend', title: { en: 'Web', ar: 'الويب' }, items: ['Next.js', 'React', 'Tailwind CSS', 'JavaScript', 'TypeScript'] },
  { skill: 'backend', title: { en: 'Code and cloud', ar: 'البرمجة والسحابة' }, items: ['Python', 'C#', 'Git / GitHub', 'Cloudflare'] },
  { skill: 'media', title: { en: 'Video', ar: 'الفيديو' }, items: ['DaVinci Resolve', 'Apple Log'] },
];

/** The video kit, in the order footage moves through it. */
export const MEDIA_PIPELINE: ReadonlyArray<{ tool: string; step: Record<Language, string> }> = [
  { tool: 'iPhone 15 Pro', step: { en: 'Record in Apple Log', ar: 'التصوير بصيغة Apple Log' } },
  { tool: 'DaVinci Resolve', step: { en: 'Edit and grade', ar: 'المونتاج وتصحيح الألوان' } },
  { tool: 'Rec. 709', step: { en: 'Finish with a LUT', ar: 'الإخراج النهائي عبر LUT' } },
];

interface AboutCopy {
  nav: Record<WorkspaceId, { code: string; label: string; short: string }>;
  shell: {
    commands: string;
    openPalette: string;
    online: string;
  };
  /** The way back to the homepage. */
  rewind: { button: string; action: string; status: string; hint: string };
  palette: {
    title: string;
    placeholder: string;
    close: string;
    empty: string;
    hints: readonly [string, string, string];
    groups: Record<'tab' | 'skill' | 'site' | 'language', string>;
    tabs: Record<WorkspaceId, string>;
    skillHint: string;
    ask: { label: string; hint: string };
    links: { label: string; hint: string };
    info: { label: string; hint: string };
    english: string;
    arabic: string;
    languageHint: string;
  };
  overview: {
    badge: string;
    name: string;
    intro: string;
    missionLabel: string;
    mission: string;
    jumpLabel: string;
    jumps: Record<Exclude<WorkspaceId, 'cmd'>, string>;
    portraitAlt: string;
  };
  map: { title: string; hint: string; group: string };
  inspector: { title: string; tools: string; linked: string; usedIn: string; live: string; vitals: string };
  vault: {
    title: string;
    lead: string;
    status: Record<ProjectStatus, string>;
    stack: string;
    hardware: string;
    software: string;
    repo: string;
    discuss: string;
  };
  dossier: {
    title: string;
    lead: string;
    education: { title: string; degree: string; school: string; year: string; graduation: string };
    certifications: { title: string; items: readonly string[] };
    stack: { title: string; open: string };
    media: { title: string };
    cv: { title: string; ready: string; pending: string; download: string; request: string };
  };
  network: {
    title: string;
    lead: string;
    phone: { title: string; body: string; link: string };
    formTitle: string;
    privacy: string;
    presence: { title: string; connecting: string; offline: string; countries: string; locations: string; recent: string; waiting: string };
    spotlights: { title: string; project: string; repo: string };
  };
  form: {
    inquiry: string;
    inquiries: Record<InquiryType, string>;
    handle: string;
    handleHint: string;
    email: string;
    region: string;
    regions: Record<Region, string>;
    next: string;
    submit: string;
    sending: string;
    challenge: string;
    /** Shown in place of the verification when it cannot run. An email address follows it. */
    blocked: string;
    /** An email address follows `verification` and `unavailable`. */
    errors: Record<'invalid' | 'rate_limited' | 'captcha' | 'verification' | 'unavailable' | 'network', string>;
    done: { title: string; body: string };
    duplicate: { title: string; body: string };
    again: string;
  };
}

export const ABOUT: Record<Language, AboutCopy> = {
  en: {
    nav: {
      cmd: { code: '01 CMD', label: 'Overview', short: 'About' },
      vault: { code: '02 VAULT', label: 'Projects', short: 'Projects' },
      dossier: { code: '03 DOSSIER', label: 'CV & Stack', short: 'CV' },
      network: { code: '04 NETWORK', label: 'Work & Collab', short: 'Collab' },
    },
    shell: {
      commands: 'Commands',
      openPalette: 'Commands: open the palette (Ctrl+K)',
      online: 'Online now',
    },
    rewind: {
      button: 'Hub',
      action: 'Rewind to Hub',
      status: 'Rewinding to Hub',
      hint: 'Back to the PetaByteMind homepage (Alt+H)',
    },
    palette: {
      title: 'Command palette',
      placeholder: 'Jump to a tab, skill or page',
      close: 'Close the command palette',
      empty: 'Nothing matches that. Try "projects" or "5G".',
      hints: ['↑↓ MOVE', 'ENTER OPEN', 'ESC CLOSE'],
      groups: { tab: 'TAB', skill: 'SKILL', site: 'SITE', language: 'LANGUAGE' },
      tabs: {
        cmd: 'Who Mohammed Falah is, and the interactive skill map',
        vault: 'Four engineering projects, with stacks and code',
        dossier: 'Education, certifications, tools and CV',
        network: 'Collaborations, projects, consulting and sponsorships',
      },
      skillHint: 'Show on the skill map',
      ask: { label: 'Ask the Orange Phone', hint: 'Send a question for an upcoming video' },
      links: { label: 'Personal links (@M11F20)', hint: "Mohammed's own accounts and direct chat" },
      info: { label: 'Info & contact', hint: 'Email addresses, support and about PetaByteMind' },
      english: 'Switch to English',
      arabic: 'التبديل إلى العربية',
      languageHint: 'Read this page in the other language',
    },
    overview: {
      badge: 'Class of 2027',
      name: 'Mohammed Falah',
      intro:
        'Mohammed Falah is a 4th-year Computer Engineering student at Al-Farabi University, a full-stack developer, and the founder of PetaByteMind.',
      missionLabel: 'Mission',
      mission: 'Bridge systems engineering, full-stack web architecture and visual tech content.',
      jumpLabel: 'Quick jump',
      jumps: { vault: 'See the projects', dossier: 'Read the CV', network: 'Work together' },
      portraitAlt: 'Pixel-art portrait of Mohammed Falah in a blue engineering vest, holding an orange phone',
    },
    map: { title: 'Engineering skill map', hint: 'Pick a node to see its tools', group: 'Skills' },
    inspector: {
      title: 'Skill inspector',
      tools: 'Tools and topics',
      linked: 'Connects to',
      usedIn: 'Used in',
      live: 'Your connection to this site',
      vitals: 'Site speed for real visitors, last 7 days',
    },
    vault: {
      title: 'Engineering projects',
      lead: 'Platforms, networks, vision and control: what each one does, how it is built, and the code where it is public.',
      status: { live: 'Live', progress: 'In progress', code: 'Code public', research: 'Research' },
      stack: 'Stack',
      hardware: 'Hardware',
      software: 'Software',
      repo: 'View on GitHub',
      discuss: 'Ask about this project',
    },
    dossier: {
      title: 'CV & stack',
      lead: 'Education, certifications and the tools behind the projects and the videos.',
      education: {
        title: 'Education',
        degree: 'B.Sc. in Computer Engineering',
        school: 'Al-Farabi University, Baghdad',
        year: '4th year',
        graduation: 'Expected graduation 2027',
      },
      certifications: { title: 'Certifications', items: ['Web Development', 'Software Engineering'] },
      stack: { title: 'Stack', open: 'Show on the skill map' },
      media: { title: 'Video pipeline' },
      cv: {
        title: 'CV as PDF',
        ready: 'The full CV, ready to save or print.',
        pending: 'The PDF is not online yet. Ask for it and it will be sent to your email.',
        download: 'Open the CV',
        request: 'Request CV via Network tab',
      },
    },
    network: {
      title: 'Work & collaboration',
      lead: 'For engineering collaborations, projects, consulting and sponsorships.',
      phone: {
        title: 'Got a question for a video?',
        body: 'Community questions go to the Orange Phone on the homepage, not this form.',
        link: 'Go to the Orange Phone',
      },
      formTitle: 'Start a request',
      privacy: 'Only used to reply to you. Protected by Turnstile.',
      presence: {
        title: 'On this page right now',
        connecting: 'Connecting to the live counter…',
        offline: 'The live counter is offline. It retries when you come back to this tab.',
        countries: 'By country',
        locations: 'Edge locations',
        recent: 'Just arrived',
        waiting: 'Waiting for the next visitor…',
      },
      spotlights: { title: 'Collaborators', project: 'Project', repo: 'Repo' },
    },
    form: {
      inquiry: 'What is it about?',
      inquiries: {
        collaboration: 'Engineering collaboration',
        project: 'Build a project',
        consulting: 'Consulting',
        sponsorship: 'Sponsorship',
        cv_request: 'CV or hiring',
      },
      handle: 'Your username',
      handleHint: 'GitHub, LinkedIn or X',
      email: 'Your email',
      region: 'Where are you?',
      regions: { MENA_TO_NA: 'Middle East & North Africa', NA_TO_GLOBAL: 'Rest of the world' },
      next: 'No long brief needed. Mohammed picks up the details with you by email.',
      submit: 'Send request',
      sending: 'Sending…',
      challenge: 'Complete the verification above first, then send again.',
      blocked: 'The verification did not load, so this form cannot send right now. Email us instead:',
      errors: {
        invalid: 'Check the username and email, then send again.',
        rate_limited: 'Too many requests. Wait a minute, then send again.',
        captcha: 'The verification did not pass. Complete it again, then send.',
        verification: 'The verification is down on our side, so your request was not sent. Email us instead:',
        unavailable: 'Your request was not saved. Try again in a few minutes, or email us:',
        network: 'No connection. Check your internet, then send again.',
      },
      done: { title: 'Request received', body: 'Saved under {handle}. The reply will come to your email.' },
      duplicate: { title: 'Already received', body: 'There is already a request under {handle}. The reply will come to the email on that request.' },
      again: 'Send another request',
    },
  },
  ar: {
    nav: {
      cmd: { code: '01 CMD', label: 'من أنا', short: 'من أنا' },
      vault: { code: '02 VAULT', label: 'المشاريع', short: 'المشاريع' },
      dossier: { code: '03 DOSSIER', label: 'السيرة والعدة', short: 'السيرة' },
      network: { code: '04 NETWORK', label: 'التعاون والأعمال', short: 'التعاون' },
    },
    shell: {
      commands: 'الأوامر',
      openPalette: 'افتح لوحة الأوامر (Ctrl+K)',
      online: 'متصلون الآن',
    },
    rewind: {
      button: 'الرئيسية',
      action: 'الرجوع إلى الرئيسية',
      status: 'جاري الرجوع للرئيسية',
      hint: 'العودة إلى صفحة PetaByteMind الرئيسية (Alt+H)',
    },
    palette: {
      title: 'لوحة الأوامر',
      placeholder: 'انتقل إلى قسم أو مهارة أو صفحة',
      close: 'أغلق لوحة الأوامر',
      empty: 'لا توجد نتيجة مطابقة. جرّب «المشاريع» أو «5G».',
      hints: ['↑↓ تنقل', 'ENTER فتح', 'ESC إغلاق'],
      groups: { tab: 'قسم', skill: 'مهارة', site: 'الموقع', language: 'اللغة' },
      tabs: {
        cmd: 'من هو محمد فلاح، وخريطة المهارات التفاعلية',
        vault: 'أربعة مشاريع هندسية مع تقنياتها وشيفرتها',
        dossier: 'التعليم والشهادات والأدوات والسيرة الذاتية',
        network: 'التعاون والمشاريع والاستشارات والرعاية',
      },
      skillHint: 'اعرضها على خريطة المهارات',
      ask: { label: 'اسأل الهاتف البرتقالي', hint: 'أرسل سؤالًا لفيديو قادم' },
      links: { label: 'الروابط الشخصية (M11F20)', hint: 'حسابات محمد الشخصية والمحادثة المباشرة' },
      info: { label: 'معلومات وتواصل', hint: 'عناوين البريد والدعم الفني وعن PetaByteMind' },
      english: 'Switch to English',
      arabic: 'التبديل إلى العربية',
      languageHint: 'اقرأ هذه الصفحة باللغة الأخرى',
    },
    overview: {
      badge: 'دفعة 2027',
      name: 'محمد فلاح',
      intro: 'محمد فلاح طالب في المرحلة الرابعة بقسم هندسة الحاسوب في جامعة الفارابي، ومطور ويب متكامل، ومؤسس PetaByteMind.',
      missionLabel: 'المهمة',
      mission: 'الربط بين هندسة النظم ومعمارية الويب المتكاملة والمحتوى التقني المرئي.',
      jumpLabel: 'انتقال سريع',
      jumps: { vault: 'شاهد المشاريع', dossier: 'اقرأ السيرة', network: 'لنعمل معًا' },
      portraitAlt: 'صورة بكسل لمحمد فلاح يرتدي سترة هندسية زرقاء وفي يده هاتف برتقالي',
    },
    map: { title: 'خريطة المهارات الهندسية', hint: 'اختر عقدة لترى أدواتها', group: 'المهارات' },
    inspector: {
      title: 'تفاصيل المهارة',
      tools: 'الأدوات والمجالات',
      linked: 'ترتبط بـ',
      usedIn: 'استُخدمت في',
      live: 'اتصالك بهذا الموقع',
      vitals: 'سرعة الموقع لدى الزوار الفعليين، آخر 7 أيام',
    },
    vault: {
      title: 'المشاريع الهندسية',
      lead: 'منصات وشبكات ورؤية حاسوبية وتحكم: ماذا يفعل كل مشروع، وكيف بُني، وأين شيفرته إن كانت متاحة.',
      status: { live: 'يعمل الآن', progress: 'قيد التنفيذ', code: 'الشيفرة متاحة', research: 'بحث' },
      stack: 'التقنيات',
      hardware: 'العتاد',
      software: 'البرمجيات',
      repo: 'شاهده على GitHub',
      discuss: 'اسأل عن هذا المشروع',
    },
    dossier: {
      title: 'السيرة والعدة',
      lead: 'التعليم والشهادات والأدوات التي تقف خلف المشاريع والفيديوهات.',
      education: {
        title: 'التعليم',
        degree: 'بكالوريوس هندسة الحاسوب',
        school: 'جامعة الفارابي، بغداد',
        year: 'المرحلة الرابعة',
        graduation: 'التخرج المتوقع 2027',
      },
      certifications: { title: 'الشهادات', items: ['تطوير الويب', 'هندسة البرمجيات'] },
      stack: { title: 'التقنيات', open: 'اعرضها على خريطة المهارات' },
      media: { title: 'مسار إنتاج الفيديو' },
      cv: {
        title: 'السيرة الذاتية PDF',
        ready: 'السيرة الذاتية كاملة، جاهزة للحفظ أو الطباعة.',
        pending: 'ملف PDF غير متاح على الموقع بعد. اطلبه ليصلك على بريدك الإلكتروني.',
        download: 'افتح السيرة الذاتية',
        request: 'اطلب السيرة عبر قسم التعاون',
      },
    },
    network: {
      title: 'التعاون والأعمال',
      lead: 'للتعاون الهندسي والمشاريع والاستشارات والرعاية.',
      phone: {
        title: 'عندك سؤال لفيديو؟',
        body: 'أسئلة المجتمع مكانها الهاتف البرتقالي في الصفحة الرئيسية، لا هذا النموذج.',
        link: 'اذهب إلى الهاتف البرتقالي',
      },
      formTitle: 'ابدأ طلبك',
      privacy: 'نستخدم بياناتك للرد عليك فقط. النموذج محمي عبر Turnstile.',
      presence: {
        title: 'على هذه الصفحة الآن',
        connecting: 'جارٍ الاتصال بالعداد المباشر…',
        offline: 'العداد المباشر غير متصل. سيحاول مجددًا عند عودتك إلى هذه الصفحة.',
        countries: 'حسب الدولة',
        locations: 'مواقع الحافة',
        recent: 'وصلوا للتو',
        waiting: 'بانتظار الزائر التالي…',
      },
      spotlights: { title: 'المتعاونون', project: 'المشروع', repo: 'الشيفرة' },
    },
    form: {
      inquiry: 'ما موضوع طلبك؟',
      inquiries: {
        collaboration: 'تعاون هندسي',
        project: 'تنفيذ مشروع',
        consulting: 'استشارة',
        sponsorship: 'رعاية',
        cv_request: 'السيرة الذاتية أو التوظيف',
      },
      handle: 'اسم المستخدم',
      handleHint: 'على GitHub أو LinkedIn أو X',
      email: 'بريدك الإلكتروني',
      region: 'أين أنت؟',
      regions: { MENA_TO_NA: 'الشرق الأوسط وشمال أفريقيا', NA_TO_GLOBAL: 'بقية العالم' },
      next: 'لا حاجة إلى شرح طويل، سيتابع محمد التفاصيل معك عبر البريد.',
      submit: 'أرسل الطلب',
      sending: 'جارٍ الإرسال…',
      challenge: 'أكمل التحقق أعلاه أولًا، ثم أرسل مجددًا.',
      blocked: 'لم يعمل التحقق، لذلك لا يمكن إرسال النموذج الآن. راسلنا عبر البريد:',
      errors: {
        invalid: 'تأكد من اسم المستخدم والبريد، ثم أرسل مجددًا.',
        rate_limited: 'طلبات كثيرة. انتظر دقيقة، ثم أرسل مجددًا.',
        captcha: 'لم ينجح التحقق. أكمله مجددًا، ثم أرسل.',
        verification: 'التحقق متوقف لخلل عندنا، فلم يُرسل طلبك. راسلنا عبر البريد:',
        unavailable: 'لم يُحفظ طلبك. حاول بعد بضع دقائق، أو راسلنا عبر البريد:',
        network: 'لا يوجد اتصال. تأكد من الإنترنت، ثم أرسل مجددًا.',
      },
      done: { title: 'وصل طلبك', body: 'حُفظ الطلب باسم {handle}، وسيصلك الرد على بريدك الإلكتروني.' },
      duplicate: { title: 'طلبك مسجل لدينا', body: 'يوجد طلب سابق باسم {handle}، وسيصل الرد إلى البريد المرفق به.' },
      again: 'أرسل طلبًا آخر',
    },
  },
};
