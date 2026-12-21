/** The books shelf: what each subject's faculty book is, and the legal open copy that replaces it. */

export type BookEntry = {
    /** Title exactly as it appears on the cover. */
    title: string;
    author: string;
    kind: 'faculty' | 'open';
    licence?: string;
    /** The one line that says what this book is and what you can do with it. */
    status: string;
    download?: { href: string; label: string; note?: string };
    read?: { href: string; label: string; internal?: boolean };
};

export type SubjectShelf = {
    key: string;
    en: string;
    ar: string;
    books: BookEntry[];
};

export const shelves: SubjectShelf[] = [
    {
        key: 'anatomy',
        en: 'Anatomy',
        ar: 'التشريح',
        books: [
            {
                title: 'General Anatomy, Head & neck Anatomy (Anatomy I)',
                author: 'د. حنان لطفي، د. منال مرسي، د. مروة محمود، د. مروة ثروت — قسم التشريح والأجنة',
                kind: 'faculty',
                status: 'نسخة الكلية المطبوعة (105 صفحات). مفيش نسخة رقمية قانونية منها. البديل اللي تحت مفتوح وقانوني، وفيه نفس المواضيع.',
            },
            {
                title: 'Anatomy and Physiology 2e',
                author: 'OpenStax — Rice University',
                kind: 'open',
                licence: 'CC BY-NC-SA 4.0',
                status: 'البديل المفتوح للتشريح: 28 فصل بالصور. تقرا أونلاين، أو تنزّل نسخة الطباعة.',
                read: { href: 'https://openstax.org/details/books/anatomy-and-physiology-2e', label: 'اقرا أونلاين' },
                download: {
                    href: 'https://assets.openstax.org/oscms-prodcms/media/documents/anatomy-and-physiology-2e_-_WEB.pdf',
                    label: 'تحميل PDF',
                    note: 'نسخة الطباعة 476 ميجا — نزّلها على واي فاي',
                },
            },
        ],
    },
    {
        key: 'histology',
        en: 'Histology',
        ar: 'الأنسجة',
        books: [
            {
                title: 'General Histology for Dental Students',
                author: 'أ.د. نهاد فهمي مازن، أ.د. أسماء عثمان سليم — كلية الطب، جامعة الزقازيق',
                kind: 'faculty',
                status: 'نسخة الكلية المطبوعة (131 صفحة). مفيش نسخة رقمية قانونية منها. اللي متاح بدلها: نفس الفصول مشروحة بالعربي ومصطلحاتها بالإنجليزي على الموقع.',
                read: { href: '/histology', label: 'اقرا الشباتر', internal: true },
            },
            {
                title: 'Histology and Embryology for Dental Hygiene',
                author: 'Laird C. Sheldahl — Open Oregon',
                kind: 'open',
                licence: 'CC BY-NC-SA 4.0',
                status: 'أقرب كتاب مفتوح لطب الأسنان: أنسجة الفم والأسنان. تحمّله من موقع الناشر.',
                read: { href: 'https://openoregon.pressbooks.pub/histologyandembryology/', label: 'اقرا أونلاين' },
                download: {
                    href: 'https://openoregon.pressbooks.pub/histologyandembryology/open/download?type=pdf',
                    label: 'تحميل PDF',
                    note: '43 ميجا · من موقع Open Oregon',
                },
            },
            {
                title: 'Open Histology – Body Systems',
                author: 'University of Galway',
                kind: 'open',
                licence: 'CC BY 4.0',
                status: 'نسخة معدّلة من كتاب OpenStax مخصّصة للأنسجة، بتقراها من موقع الجامعة.',
                read: { href: 'https://openpress.universityofgalway.ie/openhistology3/', label: 'اقرا أونلاين' },
            },
            {
                title: 'Digital Histology',
                author: 'John W. Bigbee — Virginia Commonwealth University',
                kind: 'open',
                licence: 'CC BY-NC-SA 4.0',
                status: 'أطلس شرائح بالصور، للقراءة أونلاين بس — مفيش نسخة تتحمّل.',
                read: { href: 'https://digitalhistology.org/', label: 'افتح الأطلس' },
            },
        ],
    },
    {
        key: 'biology',
        en: 'Biology',
        ar: 'الأحياء',
        books: [
            {
                title: 'General Biology & Genetics (Introduction to General Biology and Genetics)',
                author: 'ملاحظات المحاضرات 2025/2026',
                kind: 'faculty',
                status: 'مذكّرات الكلية (101 صفحة) ومكتوب على الغلاف إنها للاستخدام الداخلي. مفيش نسخة رقمية قانونية. البديل المفتوح تحت.',
            },
            {
                title: 'Biology 2e',
                author: 'OpenStax — Rice University',
                kind: 'open',
                licence: 'CC BY-NC-SA 4.0',
                status: 'البديل المفتوح للأحياء والوراثة: 47 فصل. تقرا أونلاين أو تنزّل نسخة الطباعة.',
                read: { href: 'https://openstax.org/details/books/biology-2e', label: 'اقرا أونلاين' },
                download: {
                    href: 'https://assets.openstax.org/oscms-prodcms/media/documents/Biology-2e_-_WEB.pdf',
                    label: 'تحميل PDF',
                    note: 'نسخة الطباعة 401 ميجا — نزّلها على واي فاي',
                },
            },
        ],
    },
    {
        key: 'hospital-management',
        en: 'Hospital Management',
        ar: 'إدارة المستشفيات',
        books: [
            {
                title: 'إدارة المستشفيات — ملف المحاضرات (86 صفحة)',
                author: 'من ملفات المادة، من غير اسم مؤلف على الغلاف',
                kind: 'faculty',
                status: 'ملف الكلية (86 صفحة) ومافيش منه نسخة قانونية أونلاين. البديل المفتوح تحت بيغطي نفس المواضيع.',
            },
            {
                title: 'The Fundamentals of Healthcare Administration',
                author: 'University System of Georgia — University of North Georgia Press',
                kind: 'open',
                licence: 'CC BY-SA 4.0',
                status: 'كتاب إدارة صحية كامل 344 صفحة: تنظيم المستشفيات والجودة والتمويل.',
                read: { href: 'https://web.ung.edu/media/university-press/fundamentals-of-healthcare-administration.pdf', label: 'اقرا أونلاين' },
                download: {
                    href: 'https://web.ung.edu/media/university-press/fundamentals-of-healthcare-administration.pdf',
                    label: 'تحميل PDF',
                    note: '16 ميجا · 344 صفحة',
                },
            },
        ],
    },
    {
        key: 'physiology',
        en: 'Physiology',
        ar: 'الفسيولوجيا',
        books: [
            {
                title: 'Human Medical Physiology + Experimental Human Medical Physiology (1)',
                author: 'ملفات المادة — النظري 70 صفحة والعملي 43 صفحة',
                kind: 'faculty',
                status: 'ملفات الكلية، ومفيش منها نسخة رقمية قانونية. البديل المفتوح تحت كامل ومجاني.',
            },
            {
                title: 'Human Physiology',
                author: 'Human Physiology Students, University of Guelph',
                kind: 'open',
                licence: 'CC BY 4.0',
                status: 'كتاب فسيولوجيا كامل، مجاني بالكامل، وينفع تحتفظ بنسخة منه.',
                read: { href: 'https://books.lib.uoguelph.ca/human-physiology/', label: 'اقرا أونلاين' },
                download: {
                    href: 'https://books.lib.uoguelph.ca/human-physiology/open/download?type=pdf',
                    label: 'تحميل PDF',
                    note: '24 ميجا · من موقع جامعة Guelph',
                },
            },
        ],
    },
    {
        key: 'biochemistry',
        en: 'Biochemistry',
        ar: 'الكيمياء الحيوية',
        books: [
            {
                title: 'Essentials of Medical Biochemistry & Molecular Biology for Dental Students, Volume I',
                author: 'ملف المادة — الجزء الأول، 88 صفحة',
                kind: 'faculty',
                status: 'ملف الكلية (الجزء الأول). الجزء الثاني مش موجود، ومفيش نسخة رقمية قانونية.',
            },
            {
                title: 'Biochemistry Free For All',
                author: 'Kevin Ahern — Oregon State University',
                kind: 'open',
                licence: 'CC BY-NC 4.0',
                status: 'كتاب كيمياء حيوية مفتوح، بيتقرا من موقع الجامعة (نسخة PDF عنده على موقع تاني).',
                read: { href: 'https://open.oregonstate.education/biochemfreeforall/', label: 'اقرا أونلاين' },
            },
        ],
    },
];

export const shelfOf = (key: string) => shelves.find((shelf) => shelf.key === key);
