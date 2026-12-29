/* Flashcards built from the library's own glossaries: the term on the front, the definition the
   glossary already carries on the back. Nothing is written for a card — every card is one entry
   that is already on a subject's glossary page.

   The schedule is the simple kind: a card lives in a box, «حفظت» moves it up and pushes it
   further away, «صعب» brings it back tomorrow, «تاني» puts it back in this same session. The
   boxes are the only thing stored, so the record stays small enough to travel in the code. */
import { subjectChapterLists } from './catalog';
import { CARD_COUNT } from './content/card-count';

/* The ten glossaries used to be imported here, which put 750 KB of them in the first download for
   every visitor, including the ones who never open a card: the home screen reads the deck only for
   one number. The decks are built on the cards page now, and the home screen takes its card count
   from the build (content/card-count.ts, written by the same rule this file uses). */
const GLOSSARY_LOADERS: Record<string, () => Promise<unknown>> = {
    histology: () => import('./content/histology-glossary.json'),
    anatomy: () => import('./content/anatomy-glossary.json'),
    physiology: () => import('./content/physiology-glossary.json'),
    biology: () => import('./content/biology-glossary.json'),
    biochemistry: () => import('./content/biochemistry-glossary.json'),
    'hospital-management': () => import('./content/hospital-management-glossary.json'),
    'human-rights': () => import('./content/human-rights-glossary.json'),
    'quality-in-dentistry': () => import('./content/quality-in-dentistry-glossary.json'),
    english: () => import('./content/english-glossary.json'),
};

export type GlossTerm = { ar: string; en: string; definition: string; definitionEn?: string; chapters: number[]; aliases?: string[] };

export type Card = {
    id: string;
    subject: string;
    chapters: string[];
    ar: string;
    en: string;
    definition: string;
    /* The English definition, once the translation pass has written it. A card without one shows
       its Arabic definition in the English view and says so, rather than mixing the two silently. */
    definitionEn?: string;
};

export type Deck = { key: string; en: string; ar: string; cards: Card[] };


const AR_NAMES: Record<string, string> = {
    histology: 'الهيستولوجي',
    anatomy: 'التشريح',
    physiology: 'الفسيولوجيا',
    biology: 'الأحياء',
    biochemistry: 'الكيمياء الحيوية',
    'hospital-management': 'إدارة المستشفيات',
    'human-rights': 'حقوق الإنسان',
    'quality-in-dentistry': 'الجودة في طب الأسنان',
    english: 'المصطلحات الطبية السنية',
};

/** A glossary entry names its chapter by the chapter's own number, and Chemistry's ids are the
    lecture numbers (ch01, ch02, ch03, ch04, ch07, ch10, ch21, ch22) rather than a run of 1..n, so
    the number is matched against the id instead of being used as a position. */
const chapterIdOf = (subject: string, number: number): string | null => {
    const list = subjectChapterLists[subject] ?? [];
    const wanted = `ch${String(Math.round(number)).padStart(2, '0')}`;
    const hit = list.find((entry) => entry.id.endsWith(wanted)) ?? list[Math.round(number) - 1];
    return hit ? hit.id : null;
};

const buildDeck = (key: string, terms: GlossTerm[]): Deck => {
    const seen = new Set<string>();
    const cards: Card[] = [];
    terms.forEach((term, index) => {
        if (!term || (!term.ar && !term.en)) return;
        /* The entry's own position is the id: two entries can carry the same term, and both are
           still cards. It also matches the row the definitions were filled against. */
        const id = `${key}:${index}`;
        if (seen.has(id)) return;
        seen.add(id);
        cards.push({
            id,
            subject: key,
            chapters: (term.chapters ?? []).map((position) => chapterIdOf(key, position)).filter((value): value is string => Boolean(value)),
            ar: term.ar ?? '',
            en: term.en ?? '',
            definition: term.definition,
            definitionEn: term.definitionEn,
        });
    });
    return { key, en: key, ar: AR_NAMES[key] ?? key, cards };
};

let decksCache: Deck[] | null = null;
let decksJob: Promise<Deck[]> | null = null;

/** Every subject's deck, built from its glossary. Called by the cards page and the progress board,
    which are the only two surfaces that need the cards themselves. */
export const loadDecks = (): Promise<Deck[]> => {
    if (decksCache) return Promise.resolve(decksCache);
    if (decksJob) return decksJob;
    decksJob = Promise.all(Object.entries(GLOSSARY_LOADERS).map(([key, load]) => load()
        .then((mod) => [key, ((mod as { default?: unknown }).default ?? mod) as GlossTerm[]] as const)
        .catch(() => [key, [] as GlossTerm[]] as const)))
        .then((pairs) => {
            decksCache = pairs.map(([key, terms]) => buildDeck(key, terms));
            /* The home screen prints the card count from the build (content/card-count.ts) so it
               never loads these decks for one number. If the rule here ever changes without the
               build script changing with it, this is where it shows. */
            const real = decksCache.reduce((total, deck) => total + deck.cards.length, 0);
            if (real !== CARD_COUNT) console.warn(`card count drift: build says ${CARD_COUNT}, decks have ${real}`);
            return decksCache;
        });
    return decksJob;
};

/** The decks that are in memory, for the first render of a page that has them already. */
export const decksNow = (): Deck[] => decksCache ?? [];

export const deckOf = (key: string): Deck | undefined => decksNow().find((deck) => deck.key === key);

export const allCards = (): Card[] => decksNow().flatMap((deck) => deck.cards);

/* ---- the schedule -------------------------------------------------------- */

export const TODAY = (): number => Math.floor(Date.now() / 86400000);

/** box * 10000 + the day the card comes back. One integer per card keeps the record small. */
export const encodeCard = (box: number, due: number): number => Math.max(0, Math.min(STEPS.length, box)) * 10000 + Math.max(0, due);
export const boxOf = (value: number | undefined): number => (value === undefined ? 0 : Math.floor(value / 10000));
export const dueOf = (value: number | undefined): number => (value === undefined ? 0 : value % 10000);

/* The steps the library publishes: 3, 7, 14, 30 days. A card answered «حفظت» climbs one step,
   and the last step repeats for every later answer. */
const STEPS = [3, 7, 14, 30];

export type Grade = 'again' | 'hard' | 'know';

/** What the next visit to this card looks like after one of the three buttons. */
export const nextCard = (value: number | undefined, grade: Grade, today = TODAY()): number => {
    const box = boxOf(value);
    if (grade === 'again') return encodeCard(0, today);
    if (grade === 'hard') return encodeCard(Math.min(box, 1), today + 1);
    const next = Math.min(box + 1, STEPS.length);
    return encodeCard(next, today + STEPS[Math.min(next, STEPS.length) - 1]);
};

/** Due today, or never seen. A card answered «تاني» is due the same day, so it comes back. */
export const isDue = (value: number | undefined, today = TODAY()): boolean => {
    if (value === undefined) return true;
    return dueOf(value) <= today;
};

export const dueCount = (cards: Card[], state: Record<string, number>): number =>
    cards.reduce((total, card) => total + (isDue(state[card.id]) ? 1 : 0), 0);
