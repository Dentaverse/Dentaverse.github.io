/* Project-level facts: version, content date, and the numbers the pages show.
   Every number here is counted from the chapter data itself, never typed by hand. */

import { catalog, subjectChapterLists } from './catalog';
import { curriculumBookCount } from './books-open';
import { PUBLISHED_AT } from './build-stamp';
import libraryCounts from './content/stats.json';
import sourcesIndexData from './content/sources-index.json';

/* The library owner's name, shown in English under the library name. One line to change. */
export const OWNER_NAME = 'Dr. Abdullah El-Sebaey';

export const SITE_VERSION = '1.1';
/** The day this copy was published. Written by scripts/stamp.py at publish time, never by hand:
    a typed date said «16 ديسمبر» on a build from the same evening. */
export const CONTENT_UPDATED: string = PUBLISHED_AT;

const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
/* dates keep Latin numerals, like every other number on the site */
const toArabicDigits = (value: string) => value;

/** «15 ديسمبر 2026» from an ISO date. */
export const arabicDate = (iso: string): string => {
    const [year, month, day] = iso.split('-').map((part) => Number(part));
    if (!year || !month || !day) return iso;
    return `${toArabicDigits(String(day))} ${MONTHS[month - 1]} ${toArabicDigits(String(year))}`;
};

export type ChapterSources = {
    key: string;
    subjectAr: string;
    subjectEn: string;
    route: string;
    chapterId: string;
    chapterAr: string;
    chapterEn: string;
    sources: { title: string; url: string }[];
};

/** Every chapter that cites anything, in the same order the library lists its subjects. */
/* Built from the chapter files at publish time (content/sources-index.json), not from the lazy
   loader: the page used to read allChapterMaps, which is empty until a subject is opened, so it
   rendered a header, a footer and nothing in between. */
export const sourcesIndex = (): ChapterSources[] => sourcesIndexData as ChapterSources[];

/** Counted at publish time by scripts/stamp.py and written to content/stats.json, so the footer
    prints the real numbers without every page having to load every subject's chapters. */
export const libraryStats = () => ({
    subjects: libraryCounts.subjects,
    chapters: libraryCounts.chapters,
    /* Counted from the list the sources page actually draws, so the footer can never drift from it:
       a source with no link is a printed reference and is not one of the links on the page. */
    sources: sourcesIndexData.reduce((total, chapter) => total + chapter.sources.filter((source) => /^https?:/i.test(source.url || '')).length, 0),
    figures: libraryCounts.figures,
    books: curriculumBookCount(),
});
