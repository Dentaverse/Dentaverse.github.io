import type { RichChapter } from './histology';
import { figureInline, ensureFigureInline } from './figures-inline';
import { figureChapterLoaders } from './fig-loaders';
import { chapterTextLoaders } from './chapter-loaders';

/* The library used to ship every subject inside one bundle: 60 MB decoded, 29 MB on the wire,
   with no-store, so a student on mobile data paid the whole library before reading one chapter.
   Now each subject's text and its figures arrive together, as one chunk, when that subject is
   opened. Together matters: the host's asset links stop working a minute after the page opens,
   so a figure that arrived later than its chapter would be a broken image. */

export type ChapterMap = Record<string, RichChapter>;

const AR_DIGITS: Record<string, string> = {
    '\u0660': '0', '\u0661': '1', '\u0662': '2', '\u0663': '3', '\u0664': '4',
    '\u0665': '5', '\u0666': '6', '\u0667': '7', '\u0668': '8', '\u0669': '9',
    '\u06f0': '0', '\u06f1': '1', '\u06f2': '2', '\u06f3': '3', '\u06f4': '4',
    '\u06f5': '5', '\u06f6': '6', '\u06f7': '7', '\u06f8': '8', '\u06f9': '9',
    '\u066a': '%', '\u066b': '.', '\u066c': ',',
};
const DIGIT_RE = /[\u0660-\u0669\u06f0-\u06f9\u066a\u066b\u066c]/;

const latin = <T,>(value: T): T => {
    if (typeof value === 'string') {
        return (DIGIT_RE.test(value) ? value.replace(/[\u0660-\u0669\u06f0-\u06f9\u066a\u066b\u066c]/g, (ch) => AR_DIGITS[ch] ?? ch) : value) as unknown as T;
    }
    if (Array.isArray(value)) return value.map((item) => latin(item)) as unknown as T;
    if (value && typeof value === 'object') {
        const out: Record<string, unknown> = {};
        for (const [key, item] of Object.entries(value as Record<string, unknown>)) out[key] = latin(item);
        return out as T;
    }
    return value;
};

const wait = (ms: number) => new Promise<void>((resolve) => { setTimeout(resolve, ms); });

/* A chunk that did not arrive is usually a dropped request, not a missing file: one more attempt a
   moment later is what turns a half-loaded page into the page. Only the last failure is raised. */
/* A chunk that never arrives is a hang, not a rejection: the promise stays pending and no retry
   ever fires. Every attempt is therefore raced against a clock, and a request still unanswered
   after the window counts as failed, which is what puts it on the same retry path as an error. */
const CHUNK_TIMEOUT_MS = 4000;

const withTimeout = <T,>(job: Promise<T>, ms: number): Promise<T> => new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('chunk timed out')), ms);
    job.then(
        (value) => { clearTimeout(timer); resolve(value); },
        (error) => { clearTimeout(timer); reject(error); },
    );
});

export const attempt = async <T,>(load: () => Promise<T>, tries = 2, ms = CHUNK_TIMEOUT_MS): Promise<T> => {
    let last: unknown;
    for (let i = 0; i < tries; i += 1) {
        try { return await withTimeout(load(), ms); }
        catch (error) { last = error; if (i + 1 < tries) await wait(700); }
    }
    throw last;
};

type Module = { default: unknown };

const textLoaders: Record<string, () => Promise<Module>> = {
    histology: () => import('./json/histology.json'),
    anatomy: () => import('./json/anatomy.json'),
    biology: () => import('./json/biology.json'),
    'hospital-management': () => import('./json/hospital-management.json'),
    physiology: () => import('./json/physiology.json'),
    biochemistry: () => import('./json/biochemistry.json'),
    'human-rights': () => import('./json/human-rights.json'),
    'quality-in-dentistry': () => import('./json/quality-in-dentistry.json'),
    english: () => import('./json/english.json'),
};

const figureLoaders: Record<string, () => Promise<unknown>> = {
    histology: () => import('./histology-figures'),
    anatomy: () => import('./anatomy-figures'),
    biology: () => import('./biology-figures'),
    physiology: () => import('./physiology-figures'),
    biochemistry: () => import('./biochemistry-figures'),
    'hospital-management': () => import('./hospital-figures'),
    'human-rights': () => import('./human-rights-figures'),
    'quality-in-dentistry': () => import('./quality-figures'),
    english: () => import('./english-figures'),
};

/** Filled as subjects load. Every reader of this object is a page that has waited for its subject. */
export const allChapterMaps: Record<string, ChapterMap> = {};
export { figureInline, ensureFigureInline };

const pending = new Map<string, Promise<void>>();

/** Load one subject's text and its figures together, once. */
export const loadSubject = (subject: string): Promise<void> => {
    const already = pending.get(subject);
    if (already) return already;
    const text = textLoaders[subject];
    const job = (async () => {
        if (text) {
            const mod = await attempt(text);
            allChapterMaps[subject] = latin((mod as Module).default ?? mod) as ChapterMap;
        }
    })().catch((error) => { pending.delete(subject); throw error; });
    pending.set(subject, job);
    return job;
};

/* A chapter's pictures come with that chapter, not with its subject: opening one anatomy chapter
   used to pull every anatomy figure in the library. A chapter with no file of its own falls back
   to the subject's own loader, which still exists for the surfaces that read across a subject. */
const chapterPending = new Map<string, Promise<void>>();

export const ensureFiguresFor = (subject: string, chapterId: string): Promise<void> => {
    const chapter = chapterId.split('-').pop() ?? chapterId;
    const key = `${subject}/${chapter}`;
    /* a subject whose folder name differs from its key (quality-in-dentistry -> quality) asked for a
       file that was never generated, so its figures fell back to a raw path that 404s. */
    const load = figureChapterLoaders[key] ?? figureChapterLoaders[`${subject.split('-')[0]}/${chapter}`];
    if (!load) return Promise.resolve();
    const already = chapterPending.get(key);
    if (already) return already;
    const job = (async () => {
        const mod = await attempt(load) as Record<string, unknown>;
        const inner = (mod as { default?: unknown }).default;
        const table = (inner && typeof inner === 'object' ? inner : mod) as Record<string, string>;
        for (const [url, data] of Object.entries(table)) if (typeof data === 'string') figureInline[url] = data;
    })().catch((error) => { chapterPending.delete(key); throw error; });
    chapterPending.set(key, job);
    return job;
};

/** Every figure of one subject, for the two surfaces that read the whole subject at once. */
export const loadSubjectFigures = (subject: string): Promise<void> => {
    const figures = figureLoaders[subject];
    if (!figures) return Promise.resolve();
    const job = (async () => {
        const mod = await attempt(figures) as Record<string, Record<string, string>>;
        for (const group of Object.values(mod)) {
            if (group && typeof group === 'object') { await ensureFigureInline(); Object.assign(figureInline, group); }
        }
    })();
    return job;
};

/* A chapter route asks for its own chapter, not its subject: opening one biology chapter used to
   download all sixteen, and a subject with eighty chapters would cost ten megabytes to read one.
   The loader map is generated per chapter at build time (content/chapter-loaders.ts), so the whole
   subject file stays only for the pages that really read across it: glossary, search, exam, print. */
const chapterTextPending = new Map<string, Promise<void>>();

export const loadChapterText = (subject: string, chapterId: string): Promise<void> => {
    if (allChapterMaps[subject]?.[chapterId]) return Promise.resolve();
    const key = `${subject}/${chapterId}`;
    const already = chapterTextPending.get(key);
    if (already) return already;
    const load = chapterTextLoaders[key];
    /* An id with no file of its own still has to open: fall back to the subject, which is what the
       page used before the split and is always complete. */
    if (!load) return loadSubject(subject);
    const job = attempt(load).then((mod) => {
        const chapter = (mod as { default?: unknown }).default ?? mod;
        const map = allChapterMaps[subject] ?? (allChapterMaps[subject] = {});
        map[chapterId] = latin(chapter) as RichChapter;
    }).catch((error) => { chapterTextPending.delete(key); throw error; });
    chapterTextPending.set(key, job);
    return job;
};

export const loadChapters = (subject: string): Promise<ChapterMap> => loadSubject(subject).then(() => allChapterMaps[subject] ?? {});

export const subjectKeys = Object.keys(textLoaders);

export const loadAll = (): Promise<void> => Promise.all(subjectKeys.map((key) => loadSubject(key))).then(() => undefined);

/** True when every subject is in memory: the surfaces that read across the library wait on this. */
export const allLoaded = (): boolean => subjectKeys.every((key) => Boolean(allChapterMaps[key]));
