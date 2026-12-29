/* Two things the library ships from the cue branch, compiled at build time so nothing is fetched
   at runtime: the search index (term → the sections of a chapter that discuss it) and the clinical
   cases (one page per subject, an index above them).

   The index file names each term under its chapter. What a reader needs is the place inside the
   chapter, so every term is matched against that chapter's own sections here and carries the
   section numbers it was found in. A term that only appears in a figure caption or a source line
   still gets the chapter, with no section, and the page opens at the top.

   Arabic is matched through a normalised form: alef and hamza forms fold to one letter, taa
   marbuta folds to haa, yaa folds to alef maqsura, diacritics and tatweel drop out. A student
   typing «استقبال» finds «إستقبال» and «الإستقبال». */

import fs from 'fs';
import path from 'path';

const DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

export const normaliseArabic = (value) => String(value ?? '')
    .replace(DIACRITICS, '')
    .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0624/g, '\u0648')
    .replace(/\u0626/g, '\u064A')
    .replace(/[\u200B-\u200F\u202A-\u202E]/g, '')
    .toLowerCase();

const sectionText = (section) => {
    const parts = [section.ar ?? ''];
    for (const block of section.blocks ?? []) {
        for (const key of ['x', 't2', 'caption', 'q', 'a']) if (typeof block[key] === 'string') parts.push(block[key]);
        if (Array.isArray(block.lines)) parts.push(block.lines.join(' '));
        if (Array.isArray(block.items)) parts.push(block.items.map((item) => (typeof item === 'string' ? item : item?.x ?? '')).join(' '));
    }
    return normaliseArabic(parts.join(' '));
};

/* ---- the search index ---- */
const parseSearch = (markdown) => {
    const out = [];
    let chapter = null;
    let terms = [];
    const flush = () => { if (chapter && terms.length) out.push({ chapter, terms }); terms = []; };
    for (const raw of markdown.split('\n')) {
        const line = raw.trim();
        if (line.startsWith('## ')) { flush(); chapter = line.slice(3).trim(); continue; }
        const item = /^[-*]\s+(.+)$/.exec(line);
        if (item && chapter) terms.push(item[1].trim());
    }
    flush();
    return out;
};

const subjectOfChapter = (chapterId) => {
    const match = /^(.*)-ch\d+$/.exec(chapterId);
    return match ? match[1] : chapterId;
};

export function compileSearch(srcDir) {
    const dataDir = path.join(srcDir, 'data');
    const markdown = fs.readFileSync(path.join(dataDir, 'cue-search-index.md'), 'utf8');
    const groups = parseSearch(markdown);
    const rows = [];
    let matched = 0;
    let unmatched = 0;

    /* Chemistry left the library on the owner's decision, so its terms leave the index with it: a
       search hit that opens a chapter that no longer exists is a dead link. The cue source file
       itself is untouched; only the compiled index drops those chapters. */
    const retired = new Set(['chemistry']);

    for (const { chapter, terms } of groups) {
        const subject = subjectOfChapter(chapter);
        if (retired.has(subject)) continue;
        let chapterData = null;
        const jsonPath = path.join(srcDir, 'src', 'content', 'json', `${subject}.json`);
        try { chapterData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'))[chapter]; } catch { chapterData = null; }
        const sections = chapterData?.sections ?? [];
        const sectionHays = sections.map(sectionText);
        const titleHay = normaliseArabic(`${chapterData?.titleAr ?? ''} ${chapterData?.titleEn ?? ''}`);

        for (const term of terms) {
            const needle = normaliseArabic(term);
            if (needle.length < 2) continue;
            const where = [];
            sectionHays.forEach((hay, index) => { if (hay.includes(needle)) where.push(index); });
            if (where.length === 0 && !titleHay.includes(needle)) unmatched += 1; else matched += 1;
            rows.push({
                t: term,
                c: chapter,
                s: subject,
                at: where.slice(0, 8),
                h: where.length > 0 ? (sections[where[0]].ar ?? '').slice(0, 90) : '',
            });
        }
    }

    const outPath = path.join(srcDir, 'src', 'content', 'cue-search.json');
    fs.writeFileSync(outPath, JSON.stringify(rows));
    return { terms: rows.length, chapters: groups.length, matched, unmatched, bytes: fs.statSync(outPath).size };
}

/* ---- the clinical cases ---- */
const parseCases = (markdown) => {
    const out = [];
    let subject = null;
    let current = null;
    const flush = () => { if (current) out.push(current); current = null; };
    for (const raw of markdown.split('\n')) {
        const line = raw.trim();
        if (line.startsWith('## ')) { flush(); subject = line.slice(3).trim(); continue; }
        const caseLine = /^###\s+(.+)$/.exec(line);
        if (caseLine) {
            flush();
            current = { subject, title: caseLine[1].replace(/^حالة تعليمية:\s*/, '').trim(), chapter: '', body: [], qa: [] };
            continue;
        }
        if (!current || !line) continue;
        const source = /^\*\*المصدر:\*\*\s*(.+)$/.exec(line);
        if (source) { current.chapter = source[1].trim(); continue; }
        const q = /^س(\d+):\s*(.+)$/.exec(line);
        if (q) { current.qa.push({ q: q[2].trim(), a: '' }); continue; }
        const a = /^ج(\d+):\s*(.+)$/.exec(line);
        if (a) { if (current.qa.length) current.qa[current.qa.length - 1].a = a[2].trim(); continue; }
        if (current.qa.length === 0) current.body.push(line);
    }
    flush();
    return out;
};

export function compileCases(srcDir) {
    const dataDir = path.join(srcDir, 'data');
    const markdown = fs.readFileSync(path.join(dataDir, 'cue-cases.md'), 'utf8');
    const cases = parseCases(markdown);
    const outPath = path.join(srcDir, 'src', 'content', 'cue-cases.json');
    fs.writeFileSync(outPath, JSON.stringify(cases));
    const bySubject = {};
    cases.forEach((item) => { bySubject[item.subject] = (bySubject[item.subject] ?? 0) + 1; });
    return { cases: cases.length, bySubject, bytes: fs.statSync(outPath).size };
}

export default { compileSearch, compileCases };
