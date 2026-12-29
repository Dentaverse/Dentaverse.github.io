/* One index of every term in every subject, so search works across the whole library
   and in both languages. The index is generated from the same chapter data the pages render,
   and kept as its own small file so the search box does not pull the chapters into the first load. */

import { normalise } from './data';
import { allChapterMaps } from './content/lazy';
import { subjectOf } from './catalog';

export type TermHit = {
    ar: string;
    en: string;
    subject: string;
    subjectKey: string;
    chapterId: string;
    chapterAr: string;
    chapterEn: string;
};

/* Built from the same chapter data the pages render, so search can never drift from the text.
   The subjects load on demand now, so the index is built on the first search rather than at
   import time: building it from an empty map would answer «nothing found» and look like a bug. */
let cached: TermHit[] | null = null;

export const termIndex = (): TermHit[] => {
    if (cached) return cached;
    cached = Object.entries(allChapterMaps).flatMap(([subjectKey, map]) =>
        Object.entries(map).flatMap(([chapterId, chapter]) => (chapter.terms ?? []).map((term) => ({
            ar: term.ar,
            en: term.en,
            subject: subjectOf(subjectKey)?.subject.en ?? subjectKey,
            subjectKey,
            chapterId,
            chapterAr: chapter.titleAr,
            chapterEn: chapter.titleEn,
        }))));
    return cached;
};

/** Drops the Arabic definite article so «النسيج» finds «نسيج» and «الأنسجة». */
const bare = (value: string): string => value.replace(/(^|\s)ال/g, '$1');

/** Same beginning, different ending: «mitochondria» finds «Mitochondrion», «الأنسجة» finds «نسيج». */
function sameStem(field: string, query: string): boolean {
    const wanted = query.split(' ').filter(Boolean);
    const words = field.split(' ').filter(Boolean);
    if (wanted.length === 0) return false;
    return wanted.every((piece) => words.some((word) => {
        const need = /[a-z]/.test(piece) ? 5 : 4;
        if (piece.length < need) return false;
        const span = Math.min(need, word.length);
        return word.slice(0, span) === piece.slice(0, span);
    }));
}

/* The same two rules the glossary search uses: a Greek query is read through the Latin letters
   the index carries, and the structure word at the end («buccinator muscle») is dropped. */
const GREEK: Record<string, string> = {
    α: 'a', β: 'b', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm',
    ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'y', φ: 'f', χ: 'ch', ψ: 'ps', ω: 'o',
};
const latinise = (value: string): string => value.toLowerCase().replace(/[α-ω]/g, (letter) => GREEK[letter] ?? letter);
const ANATOMY_TAIL = /\s+(muscle|gland|nerve|artery|vein|bone|ligament|duct|joint)s?$/;

function score(term: TermHit, query: string): number {
    const q = normalise(latinise(query));
    const qBare = bare(q).replace(ANATOMY_TAIL, '');
    const fields = [normalise(term.en), normalise(term.ar), bare(normalise(term.ar))];
    let best = 99;
    fields.forEach((field) => {
        if (!field) return;
        if (field === q || field === qBare) best = Math.min(best, 0);
        else if (field.startsWith(q) || field.startsWith(qBare)) best = Math.min(best, 1);
        else if (field.split(' ').some((word) => word.startsWith(q) || word.startsWith(qBare))) best = Math.min(best, 2);
        else if (field.includes(q) || field.includes(qBare)) best = Math.min(best, 3);
        else if (sameStem(field, qBare)) best = Math.min(best, 4);
    });
    return best;
}

/** Partial spellings count: two letters or more match from the start, or anywhere inside a term. */
export function searchTerms(query: string, limit = 60): TermHit[] {
    if (normalise(query).length < 2) return [];
    const hits: { term: TermHit; rank: number }[] = [];
    termIndex().forEach((term) => {
        const rank = score(term, query);
        if (rank < 99) hits.push({ term, rank });
    });
    hits.sort((a, b) => a.rank - b.rank || a.term.en.length - b.term.en.length || a.term.ar.localeCompare(b.term.ar, 'ar'));
    const seen = new Set<string>();
    const out: TermHit[] = [];
    for (const hit of hits) {
        const key = `${hit.term.ar}|${hit.term.en}|${hit.term.chapterId}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(hit.term);
        if (out.length >= limit) break;
    }
    return out;
}

export const sampleTerms = ['epithelium', 'osteon', 'DNA', 'النسيج', 'mitochondria', 'جودة'];
