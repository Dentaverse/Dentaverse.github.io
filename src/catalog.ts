/* Year → subject → chapter structure. Everything the navigation and subject lists render comes from here,
   so adding a year or a subject is a data change, not a code change. */

export type CatalogSubject = {
    key: string;
    en: string;
    ar: string;
    route: string;
    chapters: number;
    ready: number;
    /** What is still missing from this subject, when something is. A line under the card, never
        a label that replaces the chapter count: eight live chapters are not «تحت الإنشاء». */
    note?: string;
};

export type CatalogYear = {
    id: string;
    label: string;
    labelEn: string;
    subjects: CatalogSubject[];
};

export const faculty = 'طب الأسنان · جامعة الزقازيق الأهلية';

export const catalog: CatalogYear[] = [
    {
        id: 'year-1',
        label: 'سنة أولى',
        labelEn: 'Year 1',
        subjects: [
            { key: 'histology', en: 'Histology', ar: 'الهيستولوجي', route: '/histology', chapters: 13, ready: 13 },
            { key: 'anatomy', en: 'Anatomy', ar: 'التشريح', route: '/anatomy', chapters: 21, ready: 21 },
            { key: 'physiology', en: 'Physiology', ar: 'الفسيولوجيا', route: '/physiology', chapters: 19, ready: 19 },
            { key: 'biology', en: 'Biology', ar: 'الأحياء', route: '/biology', chapters: 16, ready: 16 },
            { key: 'biochemistry', en: 'Biochemistry', ar: 'الكيمياء الحيوية', route: '/biochemistry', chapters: 10, ready: 10 },
            { key: 'hospital-management', en: 'Hospital Management', ar: 'إدارة المستشفيات', route: '/hospital-management', chapters: 7, ready: 7 },
            { key: 'human-rights', en: 'Human Rights', ar: 'حقوق الإنسان', route: '/human-rights', chapters: 3, ready: 3 },
            { key: 'quality-in-dentistry', en: 'Quality in Dentistry', ar: 'الجودة في طب الأسنان', route: '/quality-in-dentistry', chapters: 5, ready: 5 },
            { key: 'english', en: 'Medico-Dental Terminology / English for Dentistry (1)', ar: 'المصطلحات الطبية السنية', route: '/english', chapters: 7, ready: 7 },
            { key: 'chemistry', en: 'Chemistry', ar: 'الكيمياء', route: '/chemistry', chapters: 8, ready: 8, note: 'الشباتر الجاهزة معروضة، والباقي بيتكتب' },
        ],
    },

];

export const subjectOf = (key: string): { subject: CatalogSubject; year: CatalogYear } | undefined => {
    for (const year of catalog) {
        const subject = year.subjects.find((item) => item.key === key);
        if (subject) return { subject, year };
    }
    return undefined;
};

/* The student's own university, and nothing when they never named one: printing the
   project's own university on every page tells a visitor from another college that the
   library is not theirs. */
export const yearLine = (key: string, studentFaculty = ''): string => {
    const hit = subjectOf(key);
    const year = hit ? hit.year.label : '';
    return [year, studentFaculty.trim()].filter(Boolean).join(' · ');
};

/* Chapter metadata per subject. Teaching content itself loads per subject from its own chunk.
   `group` splits a subject into sets on its page: Physiology is 7 theory chapters plus 10 lab experiments.
   The chapter ids are the content's own ids (`<subject>-ch<NN>`) and they key progress too. */
export type SubjectChapterEntry = { id: string; ar: string; en: string; group?: 'theory' | 'practical' };

export {
    histologyList,
    anatomyList,
    biologyList,
    hospitalList,
    physiologyList,
    biochemistryList,
    humanRightsList,
    qualityList,
    englishList,
    chemistryList,
    subjectChapterLists,
} from './content/generated';
