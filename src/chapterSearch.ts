/* One search across the whole library: chapter titles in both languages, the subject's name,
   and every term the chapter defines. Built from the same data the pages render, so it can never
   drift from the text, and it runs entirely on the client: no request, no index to fetch. */

import { normalise } from './data';
import { catalog, subjectChapterLists } from './catalog';
import { allChapterMaps } from './content/lazy';
import anatomyGlossary from './content/anatomy-glossary.json';
import biochemistryGlossary from './content/biochemistry-glossary.json';
import biologyGlossary from './content/biology-glossary.json';
import chemistryGlossary from './content/chemistry-glossary.json';
import englishGlossary from './content/english-glossary.json';
import histologyGlossary from './content/histology-glossary.json';
import hospitalGlossary from './content/hospital-management-glossary.json';
import humanRightsGlossary from './content/human-rights-glossary.json';
import physiologyGlossary from './content/physiology-glossary.json';
import qualityGlossary from './content/quality-in-dentistry-glossary.json';

/* The same files the glossary pages render, so the index can never drift from them. */
const GLOSSARIES: Record<string, unknown> = {
    anatomy: anatomyGlossary,
    biochemistry: biochemistryGlossary,
    biology: biologyGlossary,
    chemistry: chemistryGlossary,
    english: englishGlossary,
    histology: histologyGlossary,
    'hospital-management': hospitalGlossary,
    'human-rights': humanRightsGlossary,
    physiology: physiologyGlossary,
    'quality-in-dentistry': qualityGlossary,
};

export type ChapterHit = {
    subjectKey: string;
    subjectEn: string;
    chapterId: string;
    chapterAr: string;
    chapterEn: string;
    rank: number;
};

type Entry = ChapterHit & { titleAr: string; titleEn: string; subject: string; terms: string };

/** «النسيج» finds «نسيج»: the definite article is dropped on both sides. */
const bare = (value: string): string => value.replace(/(^|\s)ال/g, '$1');

let entries: Entry[] | null = null;
const buildEntries = (): Entry[] => {
    if (entries) return entries;
    entries = [];
    catalog.forEach((year) => year.subjects.forEach((subject) => {
    const list = subjectChapterLists[subject.key] ?? [];
    const map = allChapterMaps[subject.key] ?? {};
    list.forEach((chapter) => {
        const content = map[chapter.id];
        /* An alternative Arabic name the chapter lists is searchable too: a student who learned
           «تحليل الوظيفة» must not be told there is no such chapter. */
        const terms = (content?.terms ?? []).flatMap((term) => [term.ar, term.en, ...(term.aliases ?? [])]).join(' ');
        entries.push({
            subjectKey: subject.key,
            subjectEn: subject.en,
            chapterId: chapter.id,
            chapterAr: chapter.ar,
            chapterEn: chapter.en,
            rank: 0,
            titleAr: normalise(chapter.ar),
            titleEn: normalise(chapter.en),
            subject: normalise(`${subject.en} ${subject.ar}`),
            terms: normalise(terms),
        });
    });
}));
    return entries;
};

/** True when the two words differ by one letter at most: a slip, an extra letter, or two swapped. */
function oneApart(a: string, b: string): boolean {
    if (Math.abs(a.length - b.length) > 1) return false;
    if (a === b) return true;
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i += 1;
    if (a.length === b.length) {
        // one substitution, or one adjacent transposition
        if (a.slice(i + 1) === b.slice(i + 1)) return true;
        return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
    }
    const longer = a.length > b.length ? a : b;
    const shorter = a.length > b.length ? b : a;
    return longer.slice(i + 1) === shorter.slice(i);
}

/** A near-miss spelling still finds the chapter, ranked after every exact hit. Every word of
    the query has to land somewhere in the field: exact start for short words, one letter off
    for longer ones. */
function nearWord(field: string, query: string): boolean {
    const words = field.split(' ').filter(Boolean);
    const parts = query.split(' ').filter(Boolean);
    if (parts.length === 0) return false;
    return parts.every((part) => (part.length < 4
        ? words.some((word) => word.startsWith(part))
        : words.some((word) => word.length >= 4 && oneApart(word, part))));
}

/** Exact beats a word start beats a fragment; a title match beats a term match. */
function rankOf(field: string, query: string, offset: number): number {
    if (!field) return 99;
    const q = bare(query);
    const f = bare(field);
    if (field === query || f === q) return offset;
    if (field.startsWith(query) || f.startsWith(q)) return offset + 1;
    const words = f.split(' ').filter(Boolean);
    if (words.some((word) => word.startsWith(q)) || field.split(' ').some((word) => word.startsWith(query))) return offset + 2;
    if (field.includes(query) || f.includes(q)) return offset + 3;
    if (nearWord(f, q)) return offset + 4;
    return 99;
}

/* The chapter bodies, normalised once and kept: a student who types a phrase from inside a
   chapter («31 زوجًا») was told there was no such chapter, because only titles, subject names
   and terms were indexed. The body of every chapter is read here, on the first search that
   needs it, and cached for the rest of the visit. */
const bodies = new Map<string, string>();

const bodyOf = (chapterId: string, content: { sections?: { ar?: string; blocks?: { x?: string }[] }[]; figures?: { caption?: string }[]; quiz?: { q?: string; why?: string }[] } | undefined): string => {
    const known = bodies.get(chapterId);
    if (known !== undefined) return known;
    if (!content) return '';
    const parts: string[] = [];
    (content.sections ?? []).forEach((section) => {
        if (section?.ar) parts.push(section.ar);
        (section?.blocks ?? []).forEach((block) => { if (block?.x) parts.push(block.x); });
    });
    (content.figures ?? []).forEach((figure) => { if (figure?.caption) parts.push(figure.caption); });
    (content.quiz ?? []).forEach((question) => {
        if (question?.q) parts.push(question.q);
        if (question?.why) parts.push(question.why);
    });
    const text = normalise(parts.join(' '));
    bodies.set(chapterId, text);
    return text;
};

/** A phrase found inside a chapter still lands on that chapter, ranked after every title hit. */
function searchBodies(q: string, limit: number, already: Set<string>): ChapterHit[] {
    const needle = bare(q);
    const found: ChapterHit[] = [];
    buildEntries().forEach((entry) => {
        if (found.length >= limit) return;
        if (already.has(entry.chapterId)) return;
        const content = (allChapterMaps[entry.subjectKey] ?? {})[entry.chapterId];
        const text = bodyOf(entry.chapterId, content as never);
        if (!text) return;
        if (!bare(text).includes(needle)) return;
        found.push({
            subjectKey: entry.subjectKey,
            subjectEn: entry.subjectEn,
            chapterId: entry.chapterId,
            chapterAr: entry.chapterAr,
            chapterEn: entry.chapterEn,
            rank: 20,
        });
    });
    return found;
}

/* The bodies are read while the page is idle, so the first search is instant and the typing
   never pays for the whole library at once. */
export function warmSearchBodies(): void {
    buildEntries().forEach((entry) => {
        const content = (allChapterMaps[entry.subjectKey] ?? {})[entry.chapterId];
        bodyOf(entry.chapterId, content as never);
    });
}

export function searchChapters(query: string, limit = 12): ChapterHit[] {
    const q = normalise(query);
    if (q.length < 2) return [];
    const hits: ChapterHit[] = [];
    buildEntries().forEach((entry) => {
        const rank = Math.min(
            rankOf(entry.titleAr, q, 0),
            rankOf(entry.titleEn, q, 0),
            rankOf(entry.subject, q, 5),
            rankOf(entry.terms, q, 7),
        );
        if (rank < 99) hits.push({
            subjectKey: entry.subjectKey,
            subjectEn: entry.subjectEn,
            chapterId: entry.chapterId,
            chapterAr: entry.chapterAr,
            chapterEn: entry.chapterEn,
            rank,
        });
    });
    hits.sort((a, b) => a.rank - b.rank || a.chapterAr.length - b.chapterAr.length);
    const top = hits.slice(0, limit);
    if (top.length >= 3) return top;
    /* Nothing by name: the phrase may still be written inside a chapter. */
    const seen = new Set(top.map((hit) => hit.chapterId));
    const inBody = searchBodies(q, limit - top.length, seen);
    return [...top, ...inBody];
}


/* ---- المسارد: the glossaries are their own index ---- */
export type TermHit = {
    subjectKey: string;
    subjectEn: string;
    subjectAr: string;
    termAr: string;
    termEn: string;
    aliases: string[];
    chapters: number[];
    rank: number;
};

type GlossRow = TermHit & { haystack: string };

let glossRows: GlossRow[] | null = null;

const buildGlossRows = (): GlossRow[] => {
    if (glossRows) return glossRows;
    glossRows = [];
    catalog.forEach((year) => year.subjects.forEach((subject) => {
        const rows = GLOSSARIES[subject.key] as { ar?: string; en?: string; aliases?: string[]; chapters?: number[] }[] | undefined;
        if (!rows) return;
        rows.forEach((term) => {
            const aliases = term.aliases ?? [];
            glossRows!.push({
                subjectKey: subject.key,
                subjectEn: subject.en,
                subjectAr: subject.ar,
                termAr: term.ar ?? '',
                termEn: term.en ?? '',
                aliases,
                chapters: term.chapters ?? [],
                rank: 0,
                haystack: normalise(`${term.ar ?? ''} ${term.en ?? ''} ${aliases.join(' ')}`),
            });
        });
    }));
    return glossRows;
};

/** The glossary answers the old name and the new one with the same entry: the headword, the
    Latin name and every alternative Arabic name are all searched, and the hit carries the subject
    so the reader lands on that glossary with the entry filtered to it. */
export function searchGlossary(query: string, limit = 8): TermHit[] {
    const q = normalise(query);
    if (q.length < 2) return [];
    const needle = bare(q);
    const hits: TermHit[] = [];
    buildGlossRows().forEach((row) => {
        const ar = bare(normalise(row.termAr));
        const en = normalise(row.termEn);
        const aliasFields = row.aliases.map((alias) => bare(normalise(alias)));
        let rank = 99;
        if (ar === needle || en === needle || aliasFields.includes(needle)) rank = 0;
        else if (ar.startsWith(needle) || en.startsWith(needle) || aliasFields.some((field) => field.startsWith(needle))) rank = 1;
        else if (aliasFields.some((field) => field.includes(needle))) rank = 2;
        else if (ar.includes(needle) || en.includes(needle)) rank = 3;
        else if (nearWord(row.haystack, needle)) rank = 5;
        if (rank < 99) hits.push({ ...row, rank });
    });
    hits.sort((a, b) => a.rank - b.rank || a.termAr.length - b.termAr.length);
    return hits.slice(0, limit);
}
