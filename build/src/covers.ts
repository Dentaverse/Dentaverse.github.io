/* One openly licensed photograph per subject for the cards, plus the hero.
   Every file was taken from Wikimedia Commons with its licence and author recorded here,
   and the same credits appear in the page footer.
   Each cover used to arrive inside the bundle with the first byte of the library: a megabyte
   for ten pictures, on every visit, before a reader had seen a single card. Now every subject
   has its own file and a card asks for its picture when the card comes near the screen, so the
   first screen downloads the one or two photographs it actually shows. */

const images: Record<string, string> = {};
const asked: Record<string, Promise<void> | null> = {};

/* The hospital photograph is filed under «hospital» while the subject's key is
   «hospital-management», and the quality subject is keyed «quality-in-dentistry» on the page. */
const fileKey = (key: string): string => (key === 'hospital-management' ? 'hospital'
    : key === 'quality-in-dentistry' ? 'quality'
        : key);

const loaders: Record<string, () => Promise<{ default: Record<string, string> }>> = {
    anatomy: () => import('./photos/covers/anatomy'),
    biology: () => import('./photos/covers/biology'),
    biochemistry: () => import('./photos/covers/biochemistry'),
    english: () => import('./photos/covers/english'),
    histology: () => import('./photos/covers/histology'),
    hospital: () => import('./photos/covers/hospital'),
    'human-rights': () => import('./photos/covers/human-rights'),
    physiology: () => import('./photos/covers/physiology'),
    quality: () => import('./photos/covers/quality'),
};

/* A dropped connection must not leave a card stuck on its placeholder forever: the file is
   asked for again, three times, backing off each time, and the promise always settles. */
const ask = (key: string, attempt = 0): Promise<void> => {
    if (images[key]) return Promise.resolve();
    if (attempt === 0 && asked[key]) return asked[key] as Promise<void>;
    const loader = loaders[key];
    if (!loader) return Promise.resolve();
    const run: Promise<void> = loader()
        .then((mod) => {
            if (mod?.default) Object.assign(images, mod.default);
            asked[key] = null;
        })
        .catch(() => {
            if (attempt >= 3) { asked[key] = null; return undefined; }
            return new Promise<void>((resolve) => {
                setTimeout(() => { resolve(ask(key, attempt + 1)); }, 800 * (attempt + 1));
            });
        });
    if (attempt === 0) asked[key] = run;
    return run;
};

/** Ask for one subject's photograph. Resolves when it is in hand or the attempts are spent. */
export const loadCover = (key: string): Promise<void> => ask(fileKey(key));

/** Ask for every cover at once, for a page that shows them all at once. */
export const loadCovers = (): Promise<void> => Promise.all(Object.keys(loaders).map((key) => ask(key))).then(() => undefined);

/** The photograph for a subject card, or '' until the file it lives in has arrived. */
export const coverImage = (key: string): string => images[fileKey(key)] ?? '';

export type SubjectCover = {
    key: string;
    ar: string;
    en: string;
    image: string;
    alt: string;
    credit: string;
    /* where the wide cover crop should centre, when the middle of the picture is not the subject */
    focus?: string;
};


export const subjectCovers: SubjectCover[] = [
    { key: 'histology', ar: 'الهيستولوجي', en: 'Histology', image: '', alt: 'مقطع نسيجي ملون تحت الميكروسكوب', credit: 'Microlifeart · CC BY-SA 4.0', focus: '50% 45%' },
    { key: 'anatomy', ar: 'التشريح', en: 'Anatomy', image: '', alt: 'هيكل عظمي', credit: 'Didier Descouens · CC BY-SA 4.0', focus: '50% 40%' },
    { key: 'biology', ar: 'الأحياء', en: 'Biology', image: '', alt: 'خلايا تحت الميكروسكوب', credit: 'Lothar Schermelleh · CC BY-SA 3.0' },
    { key: 'physiology', ar: 'الفسيولوجيا', en: 'Physiology', image: '', alt: 'رسم قلب بالأشعة على ورق', credit: 'Peterhcharlton · CC BY 4.0' },
    { key: 'biochemistry', ar: 'الكيمياء الحيوية', en: 'Biochemistry', image: '', alt: 'مجسم كروي لجزيء كبير', credit: 'allispossible.org.uk · CC BY 2.0', focus: '50% 45%' },
    { key: 'hospital-management', ar: 'إدارة المستشفيات', en: 'Hospital Management', image: '', alt: 'مكتب استقبال في مستشفى', credit: 'Rodhullandemu · CC BY-SA 4.0', focus: '50% 55%' },
    { key: 'english', ar: 'المصطلحات الطبية السنية', en: 'Medico-Dental Terminology', image: '', alt: 'طفل في أول زيارة لطبيب الأسنان', credit: 'Dave Buchwald · CC BY-SA 3.0', focus: '50% 40%' },
    { key: 'human-rights', ar: 'حقوق الإنسان', en: 'Human Rights', image: '', alt: 'إليانور روزفلت تحمل الإعلان العالمي لحقوق الإنسان', credit: 'U.S. National Archives · Public domain', focus: '50% 25%' },
    { key: 'quality', ar: 'الجودة في طب الأسنان', en: 'Quality in Dentistry', image: '', alt: 'أدوات أسنان مجهزة على طاولة في العيادة', credit: 'Shixart1985 · CC BY 2.0', focus: '50% 55%' },
];
