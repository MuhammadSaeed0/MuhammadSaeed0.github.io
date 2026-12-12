import type { Locale } from '../content/types';

export const locales: Locale[] = ['en', 'ar'];
export const defaultLocale: Locale = 'en';

export const localeMeta: Record<Locale, { dir: 'ltr' | 'rtl'; label: string; ogLocale: string }> = {
  en: { dir: 'ltr', label: 'English', ogLocale: 'en_US' },
  ar: { dir: 'rtl', label: 'العربية', ogLocale: 'ar_EG' },
};

/** Interface strings. Portfolio content lives in src/content, not here. */
const strings = {
  en: {
    'meta.title': 'Mohamed Saeed · Full-Stack .NET & Angular Developer',
    'meta.description':
      'Portfolio of Mohamed Saeed: four years of SQL Server experience, building bilingual full-stack products with ASP.NET Core and Angular.',
    'skip': 'Skip to content',
    'nav.label': 'Main',
    'nav.about': 'About',
    'nav.skills': 'Skills',
    'nav.experience': 'Experience',
    'nav.projects': 'Projects',
    'nav.education': 'Education',
    'nav.cv': 'CV',
    'nav.contact': 'Contact',
    'nav.menu': 'Menu',
    'nav.close': 'Close menu',
    'theme.toggle': 'Switch colour theme',
    'theme.dark': 'Dark theme',
    'theme.light': 'Light theme',
    'lang.switch': 'العربية',
    'lang.switchLabel': 'اقرأ الموقع بالعربية',
    'hero.eyebrow': 'Portfolio',
    'hero.cta.projects': 'See my projects',
    'hero.cta.contact': 'Get in touch',
    'about.title': 'About me',
    'about.kicker': 'From data to full stack',
    'skills.title': 'Technical skills',
    'skills.kicker': 'What I work with',
    'experience.title': 'Experience',
    'experience.kicker': 'Where I have worked',
    'experience.present': 'Present',
    'projects.title': 'Projects',
    'projects.kicker': 'Selected work',
    'projects.intro': 'Complete applications I designed, built and documented. Every one is open source.',
    'projects.search': 'Search projects',
    'projects.searchPlaceholder': 'Search by name or technology',
    'projects.filter': 'Filter by category',
    'projects.all': 'All',
    'projects.featuredOnly': 'Featured',
    'projects.featured': 'Featured',
    'projects.count': '{n} of {total} projects',
    'projects.empty': 'No project matches your search.',
    'projects.reset': 'Clear filters',
    'projects.details': 'Case study',
    'projects.code': 'Source code',
    'projects.demo': 'Live demo',
    'projects.back': 'All projects',
    'projects.features': 'Highlights',
    'projects.stack': 'Built with',
    'projects.gallery': 'Screenshots',
    'projects.year': 'Year',
    'projects.category': 'Category',
    'projects.next': 'Next project',
    'cat.fullstack': 'Full stack',
    'cat.frontend': 'Front end',
    'cat.tools': 'Tools',
    'cat.ai': 'AI',
    'education.title': 'Education & certifications',
    'education.kicker': 'Learning',
    'education.empty':
      'Details of my education and certifications are in my CV. I am happy to send it on request.',
    'education.certs': 'Certifications',
    'education.degrees': 'Education',
    'education.verify': 'Verify',
    'cv.title': 'CV',
    'cv.kicker': 'Résumé',
    'cv.text': 'A one-page summary of my experience, skills and projects.',
    'cv.download': 'Download CV',
    'cv.downloadLang': 'Download CV ({lang})',
    'cv.updated': 'Updated {date}',
    'cv.request': 'Request my CV by email',
    'cv.requestText': 'My CV is sent on request so it is always the latest version.',
    'cv.requestSubject': 'CV request from your portfolio',
    'contact.title': 'Contact',
    'contact.kicker': "Let's talk",
    'contact.text': 'Hiring for a .NET or Angular role, or want to talk about one of my projects? Email is the fastest way to reach me.',
    'contact.email': 'Send an email',
    'contact.copy': 'Copy address',
    'contact.copied': 'Copied',
    'contact.elsewhere': 'Find me on',
    'footer.built': 'Built with Astro. Hosted on GitHub Pages.',
    'footer.source': 'Source',
    'footer.top': 'Back to top',
    '404.title': 'Page not found',
    '404.text': 'The page you are looking for does not exist or has moved.',
    '404.home': 'Go to the home page',
    'external': '(opens in a new tab)',
  },
  ar: {
    'meta.title': 'محمد سعيد · مطوّر Full-Stack باستخدام ‎.NET وAngular',
    'meta.description':
      'الموقع الشخصي لمحمد سعيد: أربع سنوات من الخبرة في SQL Server، وبناء منتجات متكاملة ثنائية اللغة باستخدام ASP.NET Core وAngular.',
    'skip': 'انتقل إلى المحتوى',
    'nav.label': 'القائمة الرئيسية',
    'nav.about': 'نبذة',
    'nav.skills': 'المهارات',
    'nav.experience': 'الخبرات',
    'nav.projects': 'المشاريع',
    'nav.education': 'التعليم',
    'nav.cv': 'السيرة الذاتية',
    'nav.contact': 'تواصل',
    'nav.menu': 'القائمة',
    'nav.close': 'إغلاق القائمة',
    'theme.toggle': 'تبديل المظهر',
    'theme.dark': 'الوضع الداكن',
    'theme.light': 'الوضع الفاتح',
    'lang.switch': 'English',
    'lang.switchLabel': 'Read this site in English',
    'hero.eyebrow': 'الملف المهني',
    'hero.cta.projects': 'شاهد مشاريعي',
    'hero.cta.contact': 'تواصل معي',
    'about.title': 'نبذة عني',
    'about.kicker': 'من البيانات إلى التطوير المتكامل',
    'skills.title': 'المهارات التقنية',
    'skills.kicker': 'ما أعمل به',
    'experience.title': 'الخبرات العملية',
    'experience.kicker': 'أين عملت',
    'experience.present': 'حتى الآن',
    'projects.title': 'المشاريع',
    'projects.kicker': 'أعمال مختارة',
    'projects.intro': 'تطبيقات متكاملة صمّمتها وبنيتها ووثّقتها بنفسي، وجميعها مفتوحة المصدر.',
    'projects.search': 'ابحث في المشاريع',
    'projects.searchPlaceholder': 'ابحث بالاسم أو التقنية',
    'projects.filter': 'تصفية حسب التصنيف',
    'projects.all': 'الكل',
    'projects.featuredOnly': 'المميّزة',
    'projects.featured': 'مميّز',
    'projects.count': '{n} من {total} مشاريع',
    'projects.empty': 'لا يوجد مشروع يطابق بحثك.',
    'projects.reset': 'مسح عوامل التصفية',
    'projects.details': 'تفاصيل المشروع',
    'projects.code': 'الكود المصدري',
    'projects.demo': 'نسخة تجريبية حيّة',
    'projects.back': 'كل المشاريع',
    'projects.features': 'أبرز المزايا',
    'projects.stack': 'التقنيات المستخدمة',
    'projects.gallery': 'لقطات الشاشة',
    'projects.year': 'السنة',
    'projects.category': 'التصنيف',
    'projects.next': 'المشروع التالي',
    'cat.fullstack': 'تطوير متكامل',
    'cat.frontend': 'واجهات أمامية',
    'cat.tools': 'أدوات',
    'cat.ai': 'ذكاء اصطناعي',
    'education.title': 'التعليم والشهادات',
    'education.kicker': 'التعلّم',
    'education.empty': 'تفاصيل تعليمي وشهاداتي موجودة في سيرتي الذاتية، ويسعدني إرسالها عند الطلب.',
    'education.certs': 'الشهادات',
    'education.degrees': 'التعليم',
    'education.verify': 'التحقق',
    'cv.title': 'السيرة الذاتية',
    'cv.kicker': 'ملخّص مهني',
    'cv.text': 'ملخّص من صفحة واحدة لخبراتي ومهاراتي ومشاريعي.',
    'cv.download': 'تنزيل السيرة الذاتية',
    'cv.downloadLang': 'تنزيل السيرة الذاتية ({lang})',
    'cv.updated': 'آخر تحديث {date}',
    'cv.request': 'اطلب سيرتي الذاتية بالبريد',
    'cv.requestText': 'أرسل سيرتي الذاتية عند الطلب لتصلك دائمًا أحدث نسخة.',
    'cv.requestSubject': 'طلب السيرة الذاتية من موقعك الشخصي',
    'contact.title': 'تواصل معي',
    'contact.kicker': 'لنتحدث',
    'contact.text': 'تبحث عن مطوّر ‎.NET أو Angular، أو تريد الحديث عن أحد مشاريعي؟ البريد الإلكتروني أسرع طريقة للوصول إليّ.',
    'contact.email': 'أرسل بريدًا إلكترونيًا',
    'contact.copy': 'نسخ العنوان',
    'contact.copied': 'تم النسخ',
    'contact.elsewhere': 'تجدني أيضًا على',
    'footer.built': 'بُني باستخدام Astro، ومستضاف على GitHub Pages.',
    'footer.source': 'الكود المصدري',
    'footer.top': 'العودة للأعلى',
    '404.title': 'الصفحة غير موجودة',
    '404.text': 'الصفحة التي تبحث عنها غير موجودة أو نُقلت.',
    '404.home': 'الذهاب إلى الصفحة الرئيسية',
    'external': '(تُفتح في نافذة جديدة)',
  },
} as const;

export type UiKey = keyof (typeof strings)['en'];

export function useTranslations(locale: Locale) {
  return function t(key: UiKey, vars?: Record<string, string | number>): string {
    let s: string = strings[locale][key] ?? strings.en[key];
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
    return s;
  };
}

/** Arabic-Indic digits for Arabic pages. */
export function formatNumber(n: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-US').format(n);
}

/** Build an internal URL that respects the configured base path. */
export function url(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = path.replace(/^\//, '');
  return `${base}/${clean}`.replace(/\/{2,}/g, '/');
}

export function localeUrl(locale: Locale, path = ''): string {
  const p = path.replace(/^\//, '');
  return url(`${locale}/${p}`);
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Escape text and, on Arabic pages, isolate every Latin run (product names,
 * technologies, numbers with dots) in <bdi dir="ltr"> so it keeps its order
 * inside right-to-left sentences.
 */
export function bidi(text: string, locale: Locale): string {
  const cleaned = text.replace(/‎/g, '');
  if (locale !== 'ar') return escapeHtml(cleaned);
  const latinRun = /[A-Za-z.#][A-Za-z0-9.#+_\-/&]*(?:[ ][A-Za-z0-9.#+&][A-Za-z0-9.#+_\-/&]*)*/g;
  let out = '';
  let last = 0;
  for (const m of cleaned.matchAll(latinRun)) {
    const start = m.index ?? 0;
    // Sentence punctuation after a Latin word belongs to the Arabic sentence.
    const run = m[0].replace(/[.\-/&]+$/, '');
    out += escapeHtml(cleaned.slice(last, start));
    // A lone "." is punctuation, not a Latin run.
    out += /[A-Za-z0-9]/.test(run) ? `<bdi dir="ltr">${escapeHtml(run)}</bdi>` : escapeHtml(run);
    last = start + run.length;
  }
  return out + escapeHtml(cleaned.slice(last));
}
