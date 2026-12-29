/* The question banks, the exam-eve sheets and the glossaries are 3.2 MB of text that only their
   own pages read. They used to be imported at the top of App.tsx, so every chapter carried every
   bank in the library. Each one is fetched now by the page that shows it. */

type Loader = () => Promise<unknown>;
type ChapterMap = Record<string, { chapter_number: number }>;

const NIGHT: Record<string, Loader> = {
    histology: () => import('./histology-night-sheets.json'),
    anatomy: () => import('./anatomy-night-sheets.json'),
    biology: () => import('./biology-night-sheets.json'),
    physiology: () => import('./physiology-night-sheets.json'),
    biochemistry: () => import('./biochemistry-night-sheets.json'),
    'hospital-management': () => import('./hospital-management-night-sheets.json'),
    'human-rights': () => import('./human-rights-night-sheets.json'),
    'quality-in-dentistry': () => import('./quality-in-dentistry-night-sheets.json'),
    english: () => import('./english-night-sheets.json'),
};

const BANK: Record<string, Loader> = {
    histology: () => import('./histology-question-bank.json'),
    anatomy: () => import('./anatomy-question-bank.json'),
    biology: () => import('./biology-question-bank.json'),
    physiology: () => import('./physiology-question-bank.json'),
    biochemistry: () => import('./biochemistry-question-bank.json'),
    'hospital-management': () => import('./hospital-management-question-bank.json'),
    'human-rights': () => import('./human-rights-question-bank.json'),
    'quality-in-dentistry': () => import('./quality-in-dentistry-question-bank.json'),
    english: () => import('./english-question-bank.json'),
};

const GLOSS: Record<string, Loader> = {
    histology: () => import('./histology-glossary.json'),
    anatomy: () => import('./anatomy-glossary.json'),
    biology: () => import('./biology-glossary.json'),
    physiology: () => import('./physiology-glossary.json'),
    biochemistry: () => import('./biochemistry-glossary.json'),
    'hospital-management': () => import('./hospital-management-glossary.json'),
    'human-rights': () => import('./human-rights-glossary.json'),
    'quality-in-dentistry': () => import('./quality-in-dentistry-glossary.json'),
    english: () => import('./english-glossary.json'),
};

const unwrap = (mod: unknown): unknown => (mod as { default?: unknown })?.default ?? mod;
const sortChapters = (map: ChapterMap): [string, never][] =>
    Object.entries(map).sort((a, b) => a[1].chapter_number - b[1].chapter_number) as [string, never][];
/* A term merged in from a chapter may carry the Arabic name only, so the sort falls back to it
   instead of reading .en on an entry that has none. */
const termKey = (term: { en?: string; ar?: string }): string =>
    (term.en || '').trim() || (term.ar || '').trim();
const sortTerms = (list: { en?: string; ar?: string }[]): never[] =>
    [...list].sort((a, b) => termKey(a).localeCompare(termKey(b), 'en')) as never[];

export const loadNightRows = (key: string): Promise<[string, never][]> =>
    NIGHT[key] ? NIGHT[key]().then((mod) => sortChapters(unwrap(mod) as ChapterMap)) : Promise.resolve([]);

export const loadBankRows = (key: string): Promise<[string, never][]> =>
    BANK[key] ? BANK[key]().then((mod) => sortChapters(unwrap(mod) as ChapterMap)) : Promise.resolve([]);

export const loadGlossTerms = (key: string): Promise<never[]> =>
    GLOSS[key] ? GLOSS[key]().then((mod) => sortTerms(unwrap(mod) as { en: string }[])) : Promise.resolve([]);
