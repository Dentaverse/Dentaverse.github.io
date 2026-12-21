export type ChapterLink = { label: string; href: string };

export type Chapter = {
    id: string;
    ar: string;
    en: string;
    aliases: string[];
    summary: boolean;
    pages?: number;
    links: ChapterLink[];
};

export type Book = {
    name: string;
    author: string;
    licence: string;
    badge: 'free' | 'external';
    note: string;
    href: string;
};

export type Subject = {
    key: string;
    name: string;
    meta: string;
    live: boolean;
    to?: string;
};

/** First-year subjects. Only Histology is wired to real content in this preview. */
export const subjects: Subject[] = [
    { key: 'histology', name: 'Histology', meta: '3 كتب · 12 فصل · شرح كامل', live: true, to: '/histology' },
    { key: 'anatomy', name: 'Anatomy', meta: 'فهرس 15 وحدة وملاحظات عظمية', live: false, to: '/subject/anatomy' },
    { key: 'biology', name: 'Biology', meta: 'فهرس 16 موضوع', live: false, to: '/subject/biology' },
    { key: 'physiology', name: 'Physiology', meta: 'فهرس 7 وحدات نظري و9 تجارب', live: false, to: '/subject/physiology' },
    { key: 'biochemistry', name: 'Biochemistry', meta: 'فهرس 6 فصول · الجزء الأول', live: false, to: '/subject/biochemistry' },
    { key: 'hospital', name: 'Hospital Management', meta: 'فهرس 7 فصول', live: false, to: '/subject/hospital-management' },
];

export const histologyBooks: Book[] = [
    {
        name: 'Open Histology – Body Systems',
        author: 'University of Galway · remix of OpenStax Anatomy & Physiology',
        licence: 'CC BY 4.0',
        badge: 'free',
        note: 'مجاني بالكامل، وينفع تحمّله وتحتفظ بيه.',
        href: 'https://openpress.universityofgalway.ie/openhistology3/',
    },
    {
        name: 'Histology and Embryology for Dental Hygiene',
        author: 'Laird C. Sheldahl · Open Oregon',
        licence: 'CC BY-NC-SA 4.0',
        badge: 'external',
        note: 'أقرب كتاب لطب الأسنان. ممنوع نستضيفه، بنفتحه من موقعه.',
        href: 'https://openoregon.pressbooks.pub/histologyandembryology/',
    },
    {
        name: 'Digital Histology',
        author: 'John W. Bigbee · Virginia Commonwealth University',
        licence: 'CC BY-NC-SA 4.0',
        badge: 'external',
        note: 'أطلس شرائح بالصور. بنفتحه من موقعه.',
        href: 'https://digitalhistology.org/',
    },
];

export const chapters: Chapter[] = [
    {
        id: 'microscopy',
        ar: 'المجهر وتقنيات التحضير',
        en: 'Microscopy & Microtechniques',
        aliases: ['microscopy', 'microtechniques', 'microscope', 'microtome', 'fixation', 'staining', 'h&e', 'مجهر', 'ميكروسكوب', 'تحضير', 'صبغ', 'تثبيت'],
        summary: true,
        links: [{ label: 'Digital Histology — Introduction', href: 'https://digitalhistology.org/' }],
    },
    {
        id: 'cell',
        ar: 'الخلية',
        en: 'Cell',
        aliases: ['cell', 'cells', 'organelles', 'nucleus', 'mitochondria', 'خلية', 'خلايا', 'عضيات', 'نواة', 'ميتوكوندريا'],
        summary: true,
        links: [{ label: 'Digital Histology — Cell', href: 'https://digitalhistology.org/cells/cell/' }],
    },
    {
        id: 'epithelium',
        ar: 'النسيج الطلائي',
        en: 'Epithelium',
        aliases: ['epithelium', 'epithelial', 'epithelial tissue', 'epithelia', 'طلائي', 'انسجة طلائية', 'نسيج طلائي', 'ظهارة'],
        summary: true,
        links: [
            { label: 'Digital Histology — Epithelium', href: 'https://digitalhistology.org/tissues/epithelium/' },
            { label: 'Oral mucosa — Histology and Embryology for Dental Hygiene', href: 'https://openoregon.pressbooks.pub/histologyandembryology/chapter/chapter-3-histology-of-the-oral-mucosa/' },
        ],
    },
    {
        id: 'connective',
        ar: 'النسيج الضام',
        en: 'Connective tissue',
        aliases: ['connective', 'connective tissue', 'areolar', 'adipose', 'ضام', 'نسيج ضام', 'دهني', 'رخو'],
        summary: true,
        links: [{ label: 'Digital Histology — Connective', href: 'https://digitalhistology.org/tissues/connective/' }],
    },
    {
        id: 'cartilage',
        ar: 'الغضاريف',
        en: 'Cartilage',
        aliases: ['cartilage', 'hyaline', 'elastic cartilage', 'fibrocartilage', 'chondrocyte', 'غضروف', 'غضاريف', 'زجاجي', 'مرن', 'ليفي'],
        summary: true,
        links: [{ label: 'Digital Histology — Cartilage', href: 'https://digitalhistology.org/tissues/connective/cartilage/' }],
    },
    {
        id: 'bone',
        ar: 'العظام',
        en: 'Bone',
        aliases: ['bone', 'osteon', 'osteocyte', 'osteoblast', 'osteoclast', 'haversian', 'عضم', 'عظام', 'خلايا عظمية'],
        summary: true,
        links: [{ label: 'Digital Histology — Bone and bone marrow', href: 'https://digitalhistology.org/tissues/connective/bone-and-bone-marrow/' }],
    },
    {
        id: 'blood',
        ar: 'الدم',
        en: 'Blood',
        aliases: ['blood', 'rbc', 'wbc', 'platelets', 'hemopoiesis', 'دم', 'كريات', 'صفائح'],
        summary: true,
        links: [{ label: 'Digital Histology — Blood', href: 'https://digitalhistology.org/tissues/connective/20436-2/blood/' }],
    },
    {
        id: 'muscular',
        ar: 'النسيج العضلي',
        en: 'Muscular tissue',
        aliases: ['muscle', 'muscular', 'muscular tissue', 'skeletal', 'cardiac', 'smooth', 'عضلي', 'عضلات', 'قلبي', 'ملساء'],
        summary: true,
        links: [{ label: 'Digital Histology — Muscle', href: 'https://digitalhistology.org/tissues/muscle/' }],
    },
    {
        id: 'nervous',
        ar: 'النسيج العصبي',
        en: 'Nervous tissue',
        aliases: ['nervous', 'nervous tissue', 'neuron', 'glia', 'nerve', 'عصبي', 'اعصاب', 'عصبون', 'خلايا دبقية'],
        summary: true,
        links: [{ label: 'Digital Histology — Nervous', href: 'https://digitalhistology.org/tissues/nervous/' }],
    },
    {
        id: 'circulatory',
        ar: 'الجهاز الدوري',
        en: 'Circulatory system',
        aliases: ['circulatory', 'cardiovascular', 'artery', 'vein', 'capillary', 'heart', 'دوري', 'شرايين', 'اوردة', 'شعيرات', 'قلب'],
        summary: true,
        links: [{ label: 'Digital Histology — Cardiovascular', href: 'https://digitalhistology.org/organs-systems/cardiovascular/' }],
    },
    {
        id: 'skin',
        ar: 'الجلد',
        en: 'Skin',
        aliases: ['skin', 'epidermis', 'dermis', 'integument', 'جلد', 'بشرة', 'ادمة'],
        summary: true,
        links: [{ label: 'Digital Histology — Skin', href: 'https://digitalhistology.org/organs-systems/skin/' }],
    },
    {
        id: 'lymphatic',
        ar: 'الجهاز اللمفاوي',
        en: 'Lymphatic System',
        aliases: ['lymphatic', 'lymph', 'lymph node', 'spleen', 'thymus', 'tonsil', 'لمفاوي', 'لمف', 'طحال', 'غدة لمفاوية'],
        summary: true,
        links: [{ label: 'Histology of glands, lymphatics and sinuses — Histology and Embryology for Dental Hygiene', href: 'https://openoregon.pressbooks.pub/histologyandembryology/chapter/chapter-5-histology-of-glands-lymphatics-and-sinuses/' }],
    },
];

export const extraReading: ChapterLink[] = [
    { label: 'Oral mucosa — Histology of the oral mucosa', href: 'https://openoregon.pressbooks.pub/histologyandembryology/chapter/chapter-3-histology-of-the-oral-mucosa/' },
    { label: 'Teeth and periodontium — Histology of tooth and periodontal tissues', href: 'https://openoregon.pressbooks.pub/histologyandembryology/chapter/chapter-4-histology-of-the-teeth-and-periodontal-tissue/' },
];

/** Contents of the Epithelial Tissue summary, with the page each section starts on. */
export const epitheliumContents: { ar: string; en: string; page: number }[] = [
    { ar: 'تعريف النسيج الطلائي وخصائصه العامة', en: 'Definition and general characters', page: 2 },
    { ar: 'وظائف النسيج الطلائي', en: 'Functions', page: 2 },
    { ar: 'تصنيف الأنسجة الطلائية', en: 'Classification', page: 3 },
    { ar: 'الأنسجة الطلائية البسيطة', en: 'Simple epithelia', page: 4 },
    { ar: 'الأنسجة الطلائية المطبقة', en: 'Stratified epithelia', page: 8 },
    { ar: 'النسيج الطلائي الانتقالي', en: 'Transitional epithelium', page: 10 },
    { ar: 'الروابط الخلوية', en: 'Cell junctions', page: 12 },
    { ar: 'التخصصات السطحية', en: 'Surface specialisations', page: 13 },
    { ar: 'النسيج الطلائي في تجويف الفم', en: 'Oral cavity epithelium', page: 16 },
    { ar: 'أخطاء شائعة في الامتحان', en: 'Common exam traps', page: 19 },
    { ar: '20 سؤال اختيار من متعدد', en: '20 MCQs', page: 21 },
    { ar: 'الإجابات والتفسيرات', en: 'Answers and explanations', page: 22 },
    { ar: 'ملخص الفصل بالإنجليزي', en: 'English summary', page: 23 },
    { ar: 'أهم المصادر', en: 'Key references', page: 24 },
];

/** Normalises Arabic and Latin text so search ignores hamza forms, ta marbuta and diacritics. */
export function normalise(value: string): string {
    return value
        .toLowerCase()
        .replace(/[\u064B-\u0652\u0640]/g, '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ء/g, '')
        .replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه')
        .replace(/ؤ/g, 'و')
        .replace(/ئ/g, 'ي')
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Crude Arabic stemming: drop the definite article and the long vowels, so
 * "النسيج" matches "الأنسجة" and "عضم" matches "عظام". Latin words pass through.
 */
function stems(value: string): string[] {
    return normalise(value)
        .split(' ')
        .map((word) => word.replace(/^ال/, '').replace(/[اوي]/g, ''))
        .filter((word) => word.length >= 2);
}

/**
 * A query word matches a word of the chapter only when they share a beginning:
 * identical words always match, and a longer word may extend a shorter one.
 * Two-letter words must match exactly, so "الدم" no longer pulls in "الجلد".
 */
function wordMatches(word: string, token: string): boolean {
    if (word === token) return true;
    if (token.length >= 3 && word.startsWith(token)) return true;
    if (word.length >= 3 && token.startsWith(word)) return true;
    return false;
}

export function searchChapters(query: string): Chapter[] {
    const wanted = stems(query);
    if (wanted.length === 0) return [];
    return chapters.filter((chapter) => {
        const haystack = stems([chapter.ar, chapter.en, ...chapter.aliases].join(' '));
        return wanted.every((token) => haystack.some((word) => wordMatches(word, token)));
    });
}

/** A subject whose name the query matches, for saying plainly that it is not live yet. */
export function matchSubject(query: string): Subject | undefined {
    const wanted = stems(query);
    if (wanted.length === 0) return undefined;
    return subjects.find((subject) => {
        const haystack = stems(subject.name);
        return wanted.every((token) => haystack.some((word) => word.includes(token)));
    });
}
