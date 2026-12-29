/* The library's search index, compiled at build time from the cue branch's own index file.

   The index names each term under the chapter that discusses it. What a reader wants is the place
   inside the chapter, so every row carries the section numbers where the term was found (computed
   against the chapter's own text at build time) and the heading of the first one. A result opens
   the chapter at that section instead of at its title.

   The file arrives with the first keystroke, not with the first page: it is one chunk, shared by
   every subject, and the offline set keeps it so search still answers with the network down. */

type Row = { t: string; c: string; s: string; at: number[]; h: string };

export type CueHit = {
    term: string;
    subjectKey: string;
    chapterId: string;
    section: number | null;
    heading: string;
    rank: number;
};

let rows: Row[] | null = null;
let job: Promise<void> | null = null;

const load = (): Promise<void> => {
    if (job) return job;
    job = import('./content/cue-search.json')
        .then((mod) => {
            const inner = (mod as { default?: unknown }).default ?? mod;
            rows = (Array.isArray(inner) ? inner : []) as Row[];
        })
        .catch(() => { rows = []; });
    return job;
};

export const cueLoaded = (): boolean => rows !== null;
export const loadCueIndex = (): Promise<void> => load();

const DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

/** Alef and hamza forms fold together, taa marbuta folds to haa, yaa to alef maqsura, and the
    diacritics drop out, so a student typing without a hamza still finds the term. */
export const fold = (value: string): string => String(value ?? '')
    .replace(DIACRITICS, '')
    .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0624/g, '\u0648')
    .replace(/\u0626/g, '\u064A')
    .replace(/[\u200B-\u200F\u202A-\u202E]/g, '')
    .toLowerCase()
    .trim();

/** The definite article is dropped on both sides: «النسيج» finds «نسيج». */
const bare = (value: string): string => value.replace(/(^|\s)ال/g, '$1');

/* A Latin or Greek needle has to stand on its own word: substring matching made «pH» open
   «sphincter» and «ophthalmic», which is the wrong place to read about pH. */
const latinOnly = (value: string): string => value.replace(/[\u0600-\u06FF\u0750-\u077F]/g, ' ').replace(/\s+/g, ' ').trim();
const wordMatch = (hay: string, n: string): boolean => {
    const safe = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^\\p{L}\\p{N}])${safe}($|[^\\p{L}\\p{N}])`, 'u').test(hay);
};

export const searchCue = (query: string, limit = 14): CueHit[] => {
    if (!rows) return [];
    const needle = fold(query);
    const needleBare = bare(needle);
    const latinNeedle = /[a-zα-ω]/i.test(needleBare) && !/[\u0600-\u06FF]/.test(needleBare);
    if (needle.length < (latinNeedle ? 1 : 2)) return [];
    const hits: CueHit[] = [];
    for (const row of rows) {
        const term = fold(row.t);
        const termBare = bare(term);
        let rank = 99;
        if (term === needle || termBare === needleBare) rank = 0;
        else if (latinNeedle) {
            if (wordMatch(latinOnly(term), needleBare)) rank = 1;
        }
        else if (term.startsWith(needle) || termBare.startsWith(needleBare)) rank = 1;
        else if (term.includes(needle) || termBare.includes(needleBare)) rank = 3;
        if (rank === 99) continue;
        hits.push({
            term: row.t,
            subjectKey: row.s,
            chapterId: row.c,
            section: row.at.length > 0 ? row.at[0] : null,
            heading: row.h,
            rank,
        });
    }
    hits.sort((a, b) => a.rank - b.rank || a.term.length - b.term.length);
    /* One row per chapter per term: a term found in four sections of the same chapter is one
       place to read, not four identical lines. */
    const seen = new Set<string>();
    const unique = hits.filter((hit) => {
        const key = `${hit.chapterId}:${hit.term}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
    return unique.slice(0, limit);
};

/** The address a result opens: the chapter, at the section that discusses the term. */
export const cueHref = (hit: CueHit): string =>
    hit.section === null
        ? `/${hit.subjectKey}/${hit.chapterId}`
        : `/${hit.subjectKey}/${hit.chapterId}?at=${hit.section}`;
