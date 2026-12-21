/* One openly licensed photograph per subject for the cards, plus the hero.
   Every file was taken from Wikimedia Commons with its licence and author recorded here,
   and the same credits appear in the page footer.
   The photographs themselves are 1.1 MB of inlined data, and they used to arrive with the
   first byte of the library, on every page, for readers who never opened the home cards.
   They are fetched now when the home screen draws them, and a card shows its plain glyph
   until they land. */

type Inline = { photos?: Record<string, string>; coverPhotos?: Record<string, string> };
const images: Record<string, string> = {};
let coverPromise: Promise<void> | null = null;

export const loadCovers = (): Promise<void> => {
    if (!coverPromise) {
        coverPromise = Promise.all([import('./photos/inline'), import('./photos/covers-extra')])
            .then((mods) => {
                for (const mod of mods as Inline[]) {
                    if (mod?.photos) Object.assign(images, mod.photos);
                    if (mod?.coverPhotos) Object.assign(images, mod.coverPhotos);
                }
            })
            .catch(() => { coverPromise = null; });
    }
    return coverPromise;
};

/** The photograph for a subject card, or '' until the file it lives in has arrived. */
export const coverImage = (key: string): string => images[key] ?? '';

export type SubjectCover = {
    key: string;
    ar: string;
    en: string;
    image: string;
    alt: string;
    credit: string;
};


export const subjectCovers: SubjectCover[] = [
    { key: 'histology', ar: 'الهيستولوجي', en: 'Histology', image: '', alt: 'مقطع نسيجي تحت الميكروسكوب', credit: 'Otávio Astor Vaz Costa · CC BY 4.0' },
    { key: 'anatomy', ar: 'التشريح', en: 'Anatomy', image: '', alt: 'هيكل عظمي', credit: 'Didier Descouens · CC BY-SA 4.0' },
    { key: 'biology', ar: 'الأحياء', en: 'Biology', image: '', alt: 'خلايا تحت الميكروسكوب', credit: 'Lothar Schermelleh · CC BY-SA 3.0' },
    { key: 'physiology', ar: 'الفسيولوجيا', en: 'Physiology', image: '', alt: 'رسم قلب بالأشعة على ورق', credit: 'Peterhcharlton · CC BY 4.0' },
    { key: 'biochemistry', ar: 'الكيمياء الحيوية', en: 'Biochemistry', image: '', alt: 'مجسم جزيئي لجزيئة دهنية', credit: 'RandomKatze · CC0' },
    { key: 'hospital-management', ar: 'إدارة المستشفيات', en: 'Hospital Management', image: '', alt: 'مدخل قسم الطوارئ في مستشفى', credit: 'Wikipedialuva · CC BY 4.0' },
    { key: 'chemistry', ar: 'الكيمياء', en: 'Chemistry', image: '', alt: 'أدوات زجاجية معملية بمحاليل ملوّنة', credit: 'Tweenk · CC BY 3.0' },
    { key: 'english', ar: 'المصطلحات الطبية السنية', en: 'Medico-Dental Terminology', image: '', alt: 'كرسي أسنان في متحف', credit: 'Rodw · CC BY-SA 4.0' },
    { key: 'human-rights', ar: 'حقوق الإنسان', en: 'Human Rights', image: '', alt: 'الصفحة الأولى من الإعلان العالمي لحقوق الإنسان', credit: 'الجمعية العامة للأمم المتحدة · CC0' },
    { key: 'quality', ar: 'الجودة في طب الأسنان', en: 'Quality in Dentistry', image: '', alt: 'قائمة تحقق تفتيش 5S', credit: 'Taufan prasetyo · CC BY-SA 4.0' },
];
