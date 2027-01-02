/* Progress for every chapter: four states, the quiz score behind the last one, the days the
   student studied on, and a code that carries the whole thing to another device.

   The hosted File is served from a per-generation address, so storage here is keyed to an
   address that changes with every publish. That is why the code exists: it is the one copy
   that outlives a new publish. Nothing here claims the browser will keep it forever. */
import { useEffect, useState } from 'react';
import quizIds from './content/quiz-ids.json';
import { CHAPTER_IDS, CHAPTER_IDS_KEY } from './chapterIds';

/** 0 لم يبدأ · 1 بدأت · 2 خلصت · 3 خلصت واختبرت */
export type ChapterStatus = 0 | 1 | 2 | 3;

export type ChapterRecord = { s: ChapterStatus; at: string; ok?: number; total?: number };

type Store = {
    v: 3;
    chapters: Record<string, ChapterRecord>;
    days: string[];
    last?: string;
    hw?: Record<string, { ok: number; total: number }>;
    plan?: { exam: string; hours: string };
    exams?: Record<string, { ok: number; total: number; at: string }>;
    /* Which option the student picked, per chapter and per question position. The quiz marks
       itself from this on the next visit, so an answer is not lost when the chapter closes. */
    answers?: Record<string, Record<string, number>>;
    /* The simulator's finished papers, newest last: the marks per chapter are what the progress
       page reads to say which chapter is weak. */
    runs?: ExamRun[];
    /* Flashcards: one integer per card the student has answered (box and the day it comes back).
       Only touched cards are stored, so a record of a few hundred cards stays small. */
    cards?: Record<string, number>;
};

export type ExamRun = {
    at: string;
    s: string;
    ok: number;
    total: number;
    t?: number;
    ch?: Record<string, [number, number]>;
};

/** How many papers the record keeps. The code travels in the address bar, so it stays small. */
const RUN_LIMIT = 12;

/** The page runs in a frame where storage is refused outright, so the address bar is the
    one place a reload can read from. The code below is the same payload, kept for copying. */
const URL_PARAM = 'p';

const KEY = 'dentaverse-progress.v3';
const LEGACY = 'dentaverse-progress.v2';

let store: Store = { v: 3, chapters: {}, days: [] };
let loaded = false;
let scope = '';
const listeners = new Set<() => void>();

export const dayKey = (date = new Date()): string =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const storeKey = () => `${KEY}:${scope && scope !== GUEST_SCOPE ? scope : GUEST_KEY}`;
const legacyKey = () => `${LEGACY}:${scope && scope !== GUEST_SCOPE ? scope : GUEST_KEY}`;

/* A guest keeps a record of their own on the device. Losing what they marked on a reload is the
   complaint this started from, and the guest record has its own key, so a guest never reads a
   named student's record and a named student never reads the guest's. */
const GUEST_SCOPE = '\u0632\u0627\u0626\u0631';
const GUEST_KEY = 'guest-v1';
const persists = () => true;

const emptyStore = (): Store => ({ v: 3, chapters: {}, days: [] });

function normalise(raw: unknown): Store {
    const next = emptyStore();
    if (!raw || typeof raw !== 'object') return next;
    const candidate = raw as Partial<Store>;
    if (candidate.chapters && typeof candidate.chapters === 'object') {
        Object.entries(candidate.chapters).forEach(([id, record]) => {
            const item = record as Partial<ChapterRecord>;
            const status = Number(item?.s);
            if (!id || !Number.isFinite(status)) return;
            const s = Math.max(0, Math.min(3, Math.round(status))) as ChapterStatus;
            if (s === 0) return;
            next.chapters[id] = {
                s,
                at: typeof item.at === 'string' ? item.at : dayKey(),
                ...(Number.isFinite(item.ok) && Number.isFinite(item.total) ? { ok: item.ok, total: item.total } : {}),
            };
        });
    }
    if (Array.isArray(candidate.days)) next.days = candidate.days.filter((day) => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day));
    if (typeof candidate.last === 'string') next.last = candidate.last;
    if (candidate.exams && typeof candidate.exams === 'object') {
        next.exams = {};
        Object.entries(candidate.exams).forEach(([key, value]) => {
            const item = value as { ok?: number; total?: number; at?: string };
            if (Number.isFinite(item?.ok) && Number.isFinite(item?.total)) next.exams![key] = { ok: Number(item.ok), total: Number(item.total), at: typeof item.at === 'string' ? item.at : dayKey() };
        });
    }
    if (candidate.plan && typeof candidate.plan === 'object') {
        const plan = candidate.plan as { exam?: string; hours?: string };
        next.plan = { exam: typeof plan.exam === 'string' ? plan.exam : '', hours: typeof plan.hours === 'string' ? plan.hours : '2' };
    }
    if (candidate.cards && typeof candidate.cards === 'object') {
        next.cards = {};
        Object.entries(candidate.cards).forEach(([id, value]) => {
            const number = Number(value);
            if (!id || !Number.isFinite(number) || number < 0) return;
            next.cards![id] = Math.round(number);
        });
    }
    if (Array.isArray(candidate.runs)) {
        next.runs = [];
        candidate.runs.forEach((entry) => {
            const item = entry as Partial<ExamRun>;
            if (!item || typeof item.s !== 'string') return;
            if (!Number.isFinite(item.ok) || !Number.isFinite(item.total) || Number(item.total) <= 0) return;
            const ch: Record<string, [number, number]> = {};
            if (item.ch && typeof item.ch === 'object') {
                Object.entries(item.ch).forEach(([id, cell]) => {
                    if (!id || !Array.isArray(cell)) return;
                    const right = Number(cell[0]);
                    const asked = Number(cell[1]);
                    if (Number.isFinite(right) && Number.isFinite(asked) && asked > 0) ch[id] = [Math.round(right), Math.round(asked)];
                });
            }
            next.runs!.push({
                at: typeof item.at === 'string' ? item.at : dayKey(),
                s: item.s,
                ok: Math.round(Number(item.ok)),
                total: Math.round(Number(item.total)),
                ...(Number.isFinite(item.t) ? { t: Math.round(Number(item.t)) } : {}),
                ...(Object.keys(ch).length > 0 ? { ch } : {}),
            });
        });
        next.runs = next.runs.slice(-RUN_LIMIT);
    }
    if (candidate.answers && typeof candidate.answers === 'object') {
        next.answers = {};
        Object.entries(candidate.answers).forEach(([id, record]) => {
            if (!id || !record || typeof record !== 'object') return;
            const picked: Record<string, number> = {};
            Object.entries(record).forEach(([position, choice]) => {
                const value = Number(choice);
                if (position === '' || !Number.isFinite(value) || value < 0) return;
                picked[position] = Math.round(value);
            });
            if (Object.keys(picked).length > 0) next.answers![id] = picked;
        });
    }
    if (candidate.hw && typeof candidate.hw === 'object') {
        next.hw = {};
        Object.entries(candidate.hw).forEach(([week, score]) => {
            const value = score as { ok?: number; total?: number };
            if (Number.isFinite(value?.ok) && Number.isFinite(value?.total)) next.hw![week] = { ok: Number(value.ok), total: Number(value.total) };
        });
    }
    return next;
}

function load() {
    if (loaded) return;
    loaded = true;
    /* a guest session starts empty and stays in memory only */
    if (!persists()) { store = emptyStore(); return; }
    try {
        const raw = window.localStorage.getItem(storeKey());
        if (raw) {
            store = normalise(JSON.parse(raw));
            return;
        }
        /* The earlier version kept a plain comma-separated list of finished chapters. */
        const legacy = window.localStorage.getItem(legacyKey());
        if (legacy) {
            const ids = legacy.split(',').map((item) => item.trim()).filter(Boolean);
            const migrated = emptyStore();
            ids.forEach((id) => { migrated.chapters[id] = { s: 2, at: dayKey() }; });
            store = migrated;
            save();
            return;
        }
    } catch {
        store = emptyStore();
    }
    hydrateFromName();
    hydrateFromUrl();
}

/* The window keeps its name across page loads inside the same tab, so the record survives a
   move from one page of the site to another even where storage is refused. */
const NAME_PREFIX = 'dentaverse-progress.v3:';

function hydrateFromName() {
    /* The window keeps its name across page loads in the same tab, so a record written by the
       student who used the tab before this one is still in it. The payload carries the name it
       belongs to, and only that student reads it back: a new name starts empty. */
    if (!persists()) return;
    try {
        const raw = window.name || '';
        if (!raw.startsWith(NAME_PREFIX)) return;
        const body = raw.slice(NAME_PREFIX.length);
        const bar = body.indexOf('|');
        if (bar < 0) return;
        if (body.slice(0, bar) !== scope) return;
        store = normalise(JSON.parse(body.slice(bar + 1)));
    } catch {
        /* a name we cannot read is simply ignored */
    }
}

/** The address bar as it was when the script first ran. The router rewrites the address on
    navigation and a reload can land on a cleaned one, so the payload is read from here first. */
const BOOT_SEARCH = typeof window === 'undefined' ? '' : window.location.search;

/** A reload with no storage at all reads the record back out of the address bar. This always
    runs, not only when the record is empty: a reload can bring back the chapters from the
    window name while the answers only ever lived in the address bar. */
function hydrateFromUrl() {
    try {
        const raw = new URLSearchParams(BOOT_SEARCH).get(URL_PARAM)
            ?? new URLSearchParams(window.location.search).get(URL_PARAM);
        if (!raw) return;
        const parsed = JSON.parse(window.atob(raw)) as Payload;
        applyPayload(parsed);
    } catch {
        /* a half-written parameter is simply ignored */
    }
    /* An old link still carries the record in the address; read it once, then take it out of the
       address so the page is a normal, shareable, short link again. */
    try {
        const url = new URL(window.location.href);
        if (url.searchParams.has(URL_PARAM)) {
            url.searchParams.delete(URL_PARAM);
            window.history.replaceState(window.history.state, '', url.toString());
        }
    } catch { /* nothing to clean */ }
}

/** The status order, lowest first: a merge keeps the further-along record for a chapter. */
const STATUS_RANK: Record<string, number> = { '': 0, new: 0, started: 1, read: 2, done: 3 };

const mergeStores = (mine: Store, theirs: Store): Store => {
    const chapters = { ...theirs.chapters };
    for (const [id, record] of Object.entries(mine.chapters)) {
        const other = chapters[id];
        if (!other) { chapters[id] = record; continue; }
        const rank = (r: ChapterRecord) => STATUS_RANK[String(r.s)] ?? 0;
        const better = rank(record) >= rank(other) ? record : other;
        chapters[id] = {
            ...better,
            ok: Math.max(record.ok ?? 0, other.ok ?? 0) || undefined,
            total: Math.max(record.total ?? 0, other.total ?? 0) || undefined,
        };
    }
    const days = Array.from(new Set([...(theirs.days ?? []), ...(mine.days ?? [])])).sort();
    return { ...theirs, ...mine, chapters, days, hw: { ...(theirs.hw ?? {}), ...(mine.hw ?? {}) } };
};

function save() {
    /* nothing a guest does is stored, and nothing is written twice under one name */
    if (!persists()) { listeners.forEach((listener) => listener()); return; }
    try {
        const raw = window.localStorage.getItem(storeKey());
        if (raw) {
            const stored = normalise(JSON.parse(raw));
            store = mergeStores(store, stored);
        }
    } catch { /* unreadable or refused: keep what this tab has */ }
    try { window.localStorage.setItem(storeKey(), JSON.stringify(store)); } catch { /* a blocked frame simply forgets it */ }
    try { window.name = NAME_PREFIX + scope + '|' + JSON.stringify(store); } catch { /* nothing to do */ }
    writeUrl();
    listeners.forEach((listener) => listener());
}

/** Mirrors the record into the address bar, next to the profile, so a reload keeps it. */
function writeUrl() {
    /* The record never goes into the address bar. A full record is kilobytes long and a browser
       refuses an address past ~8 KB, which blanked the page for the students who studied most.
       It lives in localStorage; the share code is a short string the student copies himself. */
}


/** The same payload, for links: a click that reloads the page still carries the record. */
export function progressParam(): string {
    load();
    try {
        return exportCode().slice(CODE_PREFIX.length);
    } catch {
        return '';
    }
}

/* A second tab writes the same key while this one is open. Take what it wrote and merge it,
   rather than letting the next save here drop the chapter the other tab finished. */
if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
        if (!persists() || event.key !== storeKey() || !event.newValue) return;
        try {
            store = mergeStores(store, normalise(JSON.parse(event.newValue)));
            listeners.forEach((listener) => listener());
        } catch { /* an unreadable write is ignored */ }
    });
}

/** The router rewrites the address on navigation, so the record is put back afterwards. */
export function keepProgressInUrl() {
    load();
    if (Object.keys(store.chapters).length === 0 && store.days.length === 0) return;
    writeUrl();
}

/** Called when the profile changes, so two students on one device never share a record. */
export function setProgressScope(name: string) {
    scope = name.trim().toLowerCase();
    loaded = false;
    store = emptyStore();
    load();
    listeners.forEach((listener) => listener());
}

export function touchDay() {
    load();
    const today = dayKey();
    if (store.days.includes(today)) return;
    store.days = [...store.days, today];
    save();
}

export const statusOf = (id: string): ChapterStatus => {
    load();
    return store.chapters[id]?.s ?? 0;
};

export const recordOf = (id: string): ChapterRecord | undefined => {
    load();
    return store.chapters[id];
};

export function setStatus(id: string, status: ChapterStatus, remember = true) {
    load();
    if (!id) return;
    const previous = store.chapters[id];
    if (previous && previous.s >= status) {
        if (remember) { store.last = id; save(); }
        return;
    }
    if (status === 0) {
        delete store.chapters[id];
    } else {
        store.chapters[id] = { ...previous, s: status, at: dayKey() };
    }
    if (remember) store.last = id;
    const today = dayKey();
    if (!store.days.includes(today)) store.days = [...store.days, today];
    save();
}

/** Called when a chapter page opens: it becomes «بدأت», and it is where «كمّل من مكانك» points.
    Opening a page is not studying, so it does not stamp the day: the streak counts the days
    something was actually read or answered, and a counter that climbed on every open would
    have kept climbing behind the chip that no longer shows it. */
export function markOpened(id: string) {
    load();
    if (!id) return;
    if (!store.chapters[id]) store.chapters[id] = { s: 1, at: dayKey() };
    store.last = id;
    save();
}

/** A finished quiz moves the chapter to «خلصت واختبرت» and keeps its score. */
export function recordQuiz(id: string, ok: number, total: number) {
    load();
    if (!id) return;
    store.chapters[id] = { s: 3, at: dayKey(), ok, total };
    store.last = id;
    const today = dayKey();
    if (!store.days.includes(today)) store.days = [...store.days, today];
    save();
}

/* A stored answer keyed by position points at a different question the moment a question is
   inserted or removed, which would show a student a mistake he never made. Every quiz item
   carries the sha1 of its Arabic text, eight hex digits, in the order the questions appear, so
   the answers are keyed by that id and the positions only translate between the two. */
const QUESTION_IDS = quizIds as Record<string, string[]>;
const idAt = (chapter: string, position: number): string | undefined => QUESTION_IDS[chapter]?.[position];
const isPosition = (key: string): boolean => /^\d+$/.test(key);

/** The options the student already picked in this chapter, keyed by question position. */
export const answersOf = (id: string): Record<number, number> => {
    load();
    const record = store.answers?.[id];
    if (!record) return {};
    const ids = QUESTION_IDS[id] ?? [];
    /* A chapter with no ids keeps the old position-keyed reading rather than losing its answers. */
    if (ids.length === 0) {
        const plain: Record<number, number> = {};
        Object.entries(record).forEach(([position, choice]) => {
            const index = Number(position);
            if (Number.isFinite(index) && index >= 0) plain[index] = choice;
        });
        return plain;
    }
    /* Answers stored before the ids existed are keyed by position. Translate them once against the
       questions as they stand now, and drop any position the chapter no longer has rather than
       guess which question it used to mean. */
    const byId: Record<string, number> = {};
    let migrated = false;
    Object.entries(record).forEach(([key, choice]) => {
        if (isPosition(key)) {
            migrated = true;
            const questionId = idAt(id, Number(key));
            if (questionId && Number.isFinite(choice)) byId[questionId] = choice;
        } else if (Number.isFinite(choice)) {
            byId[key] = choice;
        }
    });
    if (migrated) {
        store.answers = { ...(store.answers ?? {}), [id]: byId };
        save();
    }
    const out: Record<number, number> = {};
    ids.forEach((questionId, position) => {
        const choice = byId[questionId];
        if (Number.isFinite(choice)) out[position] = choice;
    });
    return out;
};

/** Keeps one picked option. Re-picking the same option changes nothing. */
export function recordAnswer(id: string, position: number, choice: number) {
    load();
    if (!id || !Number.isFinite(position) || position < 0 || !Number.isFinite(choice) || choice < 0) return;
    const record = { ...(store.answers?.[id] ?? {}) };
    const key = idAt(id, position) ?? String(position);
    if (record[key] === Math.round(choice)) return;
    record[key] = Math.round(choice);
    store.answers = { ...(store.answers ?? {}), [id]: record };
    store.last = id;
    const today = dayKey();
    if (!store.days.includes(today)) store.days = [...store.days, today];
    save();
}

export const lastChapter = (): string | undefined => {
    load();
    return store.last;
};

export const studiedDays = (): string[] => {
    load();
    return [...store.days].sort();
};

/** Consecutive days up to today; a day missed yesterday ends the streak. */
export const streakDays = (): number => {
    load();
    if (store.days.length === 0) return 0;
    const set = new Set(store.days);
    const cursor = new Date();
    if (!set.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
    let run = 0;
    while (set.has(dayKey(cursor))) {
        run += 1;
        cursor.setDate(cursor.getDate() - 1);
    }
    return run;
};

export const statusCounts = (ids: string[]) => {
    load();
    let started = 0;
    let done = 0;
    let tested = 0;
    ids.forEach((id) => {
        const status = store.chapters[id]?.s ?? 0;
        if (status === 1) started += 1;
        if (status === 2) done += 1;
        if (status === 3) tested += 1;
    });
    return { started, done, tested, finished: done + tested, total: ids.length };
};

export const homeworkScore = (week: string) => {
    load();
    return store.hw?.[week];
};

export function setHomeworkScore(week: string, ok: number, total: number) {
    load();
    store.hw = { ...(store.hw ?? {}), [week]: { ok, total } };
    const today = dayKey();
    if (!store.days.includes(today)) store.days = [...store.days, today];
    save();
}

/* ---- the code ------------------------------------------------------------- */

const CODE_PREFIX = 'DV3-';

type Payload = {
    v?: number;
    c?: Record<string, [number, number, number, string]>;
    d?: string[];
    l?: string;
    h?: Record<string, { ok: number; total: number }>;
    pl?: { exam?: string; hours?: string };
    e?: Record<string, { ok: number; total: number; at: string }>;
    a?: Record<string, Record<string, number>>;
    x?: ExamRun[];
    k?: Record<string, number>;
};

export function exportCode(options: { withAnswers?: boolean } = {}): string {
    load();
    const compact: Payload = {
        v: 3,
        c: Object.fromEntries(Object.entries(store.chapters).map(([id, record]) => [id, [record.s, record.ok ?? -1, record.total ?? -1, record.at]])),
        d: store.days,
        l: store.last ?? '',
        h: store.hw ?? {},
        pl: store.plan ?? { exam: '', hours: '2' },
        e: store.exams ?? {},
        ...(store.runs && store.runs.length > 0 ? { x: store.runs } : {}),
        ...(store.cards && Object.keys(store.cards).length > 0 ? { k: store.cards } : {}),
        ...(options.withAnswers === false ? {} : { a: store.answers ?? {} }),
    };
    const json = JSON.stringify(compact);
    try {
        return CODE_PREFIX + window.btoa(json);
    } catch {
        return '';
    }
}

/** Folds a decoded payload into the record without ever lowering a chapter's state. */
function applyPayload(parsed: Payload): number {
    let added = 0;
    if (parsed.c && typeof parsed.c === 'object') {
        Object.entries(parsed.c).forEach(([id, value]) => {
            if (!Array.isArray(value)) return;
            const status = Math.max(0, Math.min(3, Math.round(Number(value[0])))) as ChapterStatus;
            if (status === 0) return;
            const ok = Number(value[1]);
            const total = Number(value[2]);
            const at = typeof value[3] === 'string' ? value[3] : dayKey();
            const previous = store.chapters[id];
            if (previous && previous.s >= status) return;
            store.chapters[id] = {
                s: status,
                at,
                ...(Number.isFinite(ok) && ok >= 0 && Number.isFinite(total) && total > 0 ? { ok, total } : {}),
            };
            added += 1;
        });
    }
    if (Array.isArray(parsed.d)) {
        const merged = new Set([...store.days, ...parsed.d.filter((day) => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day))]);
        store.days = [...merged].sort().slice(-120);
    }
    if (typeof parsed.l === 'string' && parsed.l) store.last = parsed.l;
    if (parsed.a && typeof parsed.a === 'object') {
        const merged: Record<string, Record<string, number>> = { ...(store.answers ?? {}) };
        Object.entries(parsed.a).forEach(([id, record]) => {
            if (!id || !record || typeof record !== 'object') return;
            const picked: Record<string, number> = { ...(merged[id] ?? {}) };
            Object.entries(record).forEach(([position, choice]) => {
                const value = Number(choice);
                if (position !== '' && Number.isFinite(value) && value >= 0) picked[position] = Math.round(value);
            });
            if (Object.keys(picked).length > 0) merged[id] = picked;
        });
        store.answers = merged;
    }
    if (parsed.h && typeof parsed.h === 'object') store.hw = { ...(store.hw ?? {}), ...parsed.h };
    if (parsed.e && typeof parsed.e === 'object') store.exams = { ...(store.exams ?? {}), ...parsed.e };
    if (parsed.k && typeof parsed.k === 'object') {
        const merged: Record<string, number> = { ...(store.cards ?? {}) };
        Object.entries(parsed.k).forEach(([id, value]) => {
            const number = Number(value);
            if (!id || !Number.isFinite(number) || number < 0) return;
            const previous = merged[id];
            /* The card that is further along wins; the day decides between two equal boxes. */
            if (previous === undefined || Math.floor(number / 10000) > Math.floor(previous / 10000) || (Math.floor(number / 10000) === Math.floor(previous / 10000) && number % 10000 > previous % 10000)) merged[id] = Math.round(number);
        });
        store.cards = merged;
    }
    if (Array.isArray(parsed.x)) {
        const seen = new Set((store.runs ?? []).map((run) => `${run.at}|${run.s}|${run.ok}|${run.total}|${run.t ?? 0}`));
        const merged = [...(store.runs ?? [])];
        parsed.x.forEach((run) => {
            const item = run as ExamRun;
            if (!item || typeof item.s !== 'string' || !Number.isFinite(item.ok) || !Number.isFinite(item.total)) return;
            const stamp = `${item.at}|${item.s}|${item.ok}|${item.total}|${item.t ?? 0}`;
            if (seen.has(stamp)) return;
            seen.add(stamp);
            merged.push(item);
        });
        store.runs = merged.slice(-RUN_LIMIT);
    }
    if (parsed.pl && typeof parsed.pl === 'object') {
        store.plan = {
            exam: typeof parsed.pl.exam === 'string' ? parsed.pl.exam : store.plan?.exam ?? '',
            hours: typeof parsed.pl.hours === 'string' ? parsed.pl.hours : store.plan?.hours ?? '2',
        };
    }
    return added;
}

export type ImportResult = { ok: boolean; chapters: number; message: string };

export function importCode(code: string): ImportResult {
    load();
    const trimmed = code.trim().replace(/\s+/g, '');
    if (!trimmed) return { ok: false, chapters: 0, message: 'الكود فاضي. الصقه كامل وابدأ من أول حرف.' };
    const body = trimmed.startsWith(CODE_PREFIX) ? trimmed.slice(CODE_PREFIX.length) : trimmed;
    let parsed: Payload;
    try {
        parsed = JSON.parse(window.atob(body)) as Payload;
    } catch {
        return { ok: false, chapters: 0, message: 'الكود مش مقروء. اتأكد إنك ناسخه من أول «DV3-» لآخره.' };
    }
    if (!parsed || typeof parsed !== 'object' || !parsed.c) return { ok: false, chapters: 0, message: 'الكود مش فيه تقدّم. جرّب كود تاني.' };
    const added = applyPayload(parsed);
    save();
    return {
        ok: true,
        chapters: added,
        message: added === 0
            ? 'الكود اتقرأ، وتقدّمك الحالي مش أقل من اللي فيه، فمفيش حاجة اتغيرت.'
            : `اتضاف ${added === 1 ? 'شابتر واحد' : added === 2 ? 'شابترين' : added <= 10 ? `${added} شباتر` : `${added} شابتر`} من الكود.`,
    };
}

/** A subject exam's score, kept next to the chapter quizzes so it never disappears. */
export function recordExam(subjectKey: string, ok: number, total: number) {
    load();
    if (!subjectKey || total <= 0) return;
    store.exams = { ...(store.exams ?? {}), [subjectKey]: { ok, total, at: dayKey() } };
    const today = dayKey();
    if (!store.days.includes(today)) store.days = [...store.days, today];
    save();
}

/** One flashcard's new place in the schedule. */
export function recordCard(id: string, value: number) {
    load();
    if (!id || !Number.isFinite(value)) return;
    store.cards = { ...(store.cards ?? {}), [id]: Math.round(value) };
    const today = dayKey();
    if (!store.days.includes(today)) store.days = [...store.days, today];
    save();
}

export const cardsState = (): Record<string, number> => {
    load();
    return store.cards ?? {};
};

/** A finished simulator paper, with what it says per chapter. */
export function recordExamRun(run: ExamRun) {
    load();
    if (!run || run.total <= 0) return;
    const kept = [...(store.runs ?? []), run].slice(-RUN_LIMIT);
    store.runs = kept;
    const today = dayKey();
    if (!store.days.includes(today)) store.days = [...store.days, today];
    save();
}

export const examRuns = (): ExamRun[] => {
    load();
    return store.runs ?? [];
};

export const examScores = (): Record<string, { ok: number; total: number; at: string }> => {
    load();
    return store.exams ?? {};
};

/** The exam date and the daily hours ride with the record, so the plan survives a reload too. */
export const getPlan = (): { exam: string; hours: string } => {
    load();
    return store.plan ?? { exam: '', hours: '2' };
};

export function setPlan(exam: string, hours: string) {
    load();
    store.plan = { exam, hours };
    save();
}

export function resetProgress() {
    store = emptyStore();
    save();
}

/** A tiny store shared by every component, so the header bar and the chapter agree instantly. */
export function useProgress() {
    const [, force] = useState(0);
    useEffect(() => {
        load();
        const listener = () => force((value) => value + 1);
        listeners.add(listener);
        listener();
        return () => { listeners.delete(listener); };
    }, []);
    return {
        done: Object.keys(store.chapters).filter((id) => (store.chapters[id]?.s ?? 0) >= 2),
        isDone: (id: string) => (store.chapters[id]?.s ?? 0) >= 2,
        mark: (id: string) => setStatus(id, 2),
        unmark: (id: string) => setStatus(id, 0),
        status: (id: string) => (store.chapters[id]?.s ?? 0) as ChapterStatus,
        record: (id: string) => store.chapters[id],
        setStatus,
        recordQuiz,
        markOpened,
        streak: streakDays(),
        last: store.last,
        counts: statusCounts,
    };
}

/* ---- the hosted viewer's own device store -------------------------------------
   The frame refuses localStorage and the host regenerates the frame address on every
   load, so nothing the page writes into its own URL survives a reload. What does
   survive is the viewer's local state (useLocalState), which the host keeps per
   viewer and File and carries across revisions. The record is split in two values:
   the chapter record and the answers, because the answers on their own are the
   bigger half and one value is capped at 16 KiB. */

export type StoredHalves = { core: string; answers: string };

/** The record as the two strings the viewer stores. */
export function storedHalves(): StoredHalves {
    load();
    /* Both halves carry the name they were written under. On a device that two students use, the
       mirror of one reader used to be folded into the other's record on load — which is how a
       fresh reader opened a chapter and found questions already answered. */
    const core: Payload & { u?: string } = {
        u: scope,
        v: 3,
        c: Object.fromEntries(Object.entries(store.chapters).map(([id, record]) => [id, [record.s, record.ok ?? -1, record.total ?? -1, record.at]])),
        d: store.days,
        l: store.last ?? '',
        h: store.hw ?? {},
        pl: store.plan ?? { exam: '', hours: '2' },
        e: store.exams ?? {},
    };
    return { core: JSON.stringify(core), answers: JSON.stringify({ u: scope, a: store.answers ?? {} }) };
}

/** Folds what the viewer kept back into the record. Never lowers a chapter's state. */
export function mergeStoredHalves(core: string, answers: string): void {
    load();
    let changed = false;
    const fold = (raw: string) => {
        if (!raw) return;
        try {
            const parsed = JSON.parse(raw) as Payload & { u?: string };
            if (!parsed || typeof parsed !== 'object') return;
            /* A half written under another name on this device belongs to that reader, not this
               one. A half written before the name was stored is only taken onto an empty record,
               so it can never be folded into somebody else's progress. */
            if (typeof parsed.u === 'string') {
                if (parsed.u !== scope) return;
            } else if (Object.keys(store.chapters).length > 0) return;
            applyPayload(parsed);
            changed = true;
        } catch { /* a half-written value is simply ignored */ }
    };
    fold(core);
    fold(answers);
    if (!changed) return;
    save();
}

/** Every write to the record, for the component that mirrors it into the viewer. */
export function subscribeProgress(listener: () => void): () => void {
    load();
    listeners.add(listener);
    return () => { listeners.delete(listener); };
}

/* ---- the address code: the record as a short suffix in the page's own address ----
   The frame refuses device storage, and the host builds a fresh frame address on every load,
   so nothing the page writes into its own URL survives. What does survive is the address of the
   page itself: the host keeps the app's route there and hands it back on the next load. So the
   record rides at the end of the route as a short code — two bits per chapter, one fixed chapter
   order, and a checksum of that order, so a code built against a different list is refused
   instead of being read into the wrong chapters. 103 chapters is 26 bytes: 41 characters. */

const ADDR_VERSION = '1';

/** The record as the short string that rides at the end of the address; empty when nothing is marked. */
export function addressCode(): string {
    load();
    const bytes = new Uint8Array(Math.ceil((CHAPTER_IDS.length * 2) / 8));
    let any = false;
    CHAPTER_IDS.forEach((id, index) => {
        const status = store.chapters[id]?.s ?? 0;
        if (!status) return;
        any = true;
        const at = index * 2;
        bytes[at >> 3] |= (status & 3) << (at & 7);
    });
    if (!any) return '';
    let binary = '';
    bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
    try {
        const body = window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        /* A new code names the chapter count it was written at, so reading it never has to guess
           which chapter order produced it. Codes without the count are the older ones. */
        return `${ADDR_VERSION}${CHAPTER_IDS_KEY}${CHAPTER_IDS.length}-${body}`;
    } catch {
        return '';
    }
}

/* The five chapters added to the middle of the list after the 104-chapter release, newest last.
   Removing them in that order rebuilds the chapter order each older code was written against. */
const INSERTED_AFTER_104 = ['english-ch07', 'english-ch06', 'english-ch05', 'english-ch04', 'english-ch03'];

/** The chapter order a code of this byte length was written against. */
function orderForCodeLength(bytes: number, highest: number): string[] {
    const orders: string[][] = [];
    let order = CHAPTER_IDS;
    orders.push(order);
    for (let step = 0; step < INSERTED_AFTER_104.length; step += 1) {
        const drop = INSERTED_AFTER_104[step];
        order = order.filter((id) => id !== drop);
        orders.push(order);
    }
    /* orders[0] is today (109), orders[5] is the 104-chapter list. A code covers as many chapters
       as its bytes hold; take the newest order that fits inside that many chapters, which is the
       one it was written against. */
    /* Only the orders that would themselves encode to exactly this many bytes can have produced
       the code: a 104-chapter list always gives 26 bytes, 105 to 108 give 27, today gives 28. */
    const sameLength = orders.filter((candidate) => Math.ceil((candidate.length * 2) / 8) === bytes);
    const pool = sameLength.length ? sameLength : orders;
    /* A 27-byte code can come from any of the 105 to 108 releases, so take the shortest order in
       that group that still contains the highest marked chapter. */
    const fitting = pool.filter((candidate) => candidate.length > highest);
    if (fitting.length) return fitting[fitting.length - 1];
    return pool[pool.length - 1];
}

/* Set when the last code read came from an older copy of the library. One plain line on the
   progress page asks the student to check that the marked chapters are the right ones. */
let legacyNotice = false;
export const cameFromOlderCopy = (): boolean => legacyNotice;

/** Reads a code back out of the address. Never lowers a chapter's state. */
export function applyAddressCode(code: string): number {
    const raw = (code ?? '').trim();
    const dash = raw.indexOf('-');
    if (dash < 0) return 0;
    const head = raw.slice(0, dash);
    const current = `${ADDR_VERSION}${CHAPTER_IDS_KEY}${CHAPTER_IDS.length}`;
    const legacy = `${ADDR_VERSION}${CHAPTER_IDS_KEY}`;
    const isCurrent = head === current;
    if (!isCurrent && head !== legacy) return 0;
    let body = raw.slice(dash + 1).replace(/-/g, '+').replace(/_/g, '/');
    while (body.length % 4) body += '=';
    let binary = '';
    try { binary = window.atob(body); } catch { return 0; }
    if (!binary.length) return 0;
    load();
    /* A code names chapters by their position in the list it was made from. Five English
       chapters were inserted in the middle of the list (alphabetically, before histology), so
       every code made before them points five slots away from the chapter it meant. Padding the
       bytes was not enough: it restored the right count on the wrong chapters. Each code length
       is therefore read against the order that existed when a code of that length was made. */
    let highest = -1;
    for (let index = 0; index < binary.length * 4; index += 1) {
        const at = index * 2;
        if ((((binary.charCodeAt(at >> 3) || 0) >> (at & 7)) & 3)) highest = index;
    }
    /* A code that does not name its chapter count came from an older copy: 27 bytes covers four
       different chapter orders, so the reader tells the student to check the marks. */
    legacyNotice = !isCurrent;
    const order = isCurrent ? CHAPTER_IDS : orderForCodeLength(binary.length, highest);
    let added = 0;
    order.forEach((id, index) => {
        const at = index * 2;
        const status = ((binary.charCodeAt(at >> 3) || 0) >> (at & 7)) & 3;
        if (!status) return;
        const previous = store.chapters[id];
        if (previous && previous.s >= status) return;
        store.chapters[id] = { s: status as ChapterStatus, at: dayKey() };
        added += 1;
    });
    if (added > 0) {
        const today = dayKey();
        if (!store.days.includes(today)) store.days = [...store.days, today];
        save();
    }
    return added;
}

const CODE_IN_PATH = /\/c\/[0-9A-Za-z_-]+\/?$/;

/** The code at the end of a route, or '' when the route carries none. */
export function codeInPath(pathname: string): string {
    const match = CODE_IN_PATH.exec(pathname ?? '');
    if (!match) return '';
    return match[0].slice(3).replace(/\/$/, '');
}

/** The route the pages are matched against: the same route without its code. */
export function pathWithoutCode(pathname: string): string {
    const raw = pathname || '/';
    const match = CODE_IN_PATH.exec(raw);
    if (!match) return raw;
    return raw.slice(0, match.index) || '/';
}

/** The route with the code on the end, for a link that must carry the record forward.
    The code rides as a query, not as a path segment: a path segment is a page that does not exist,
    so a shared link opened cold got a 404 and «الصفحة مش موجودة» in every preview, while the page
    itself rendered. A query keeps the real page and its real title. */
export function pathWithCode(pathname: string, code: string): string {
    const base = pathWithoutCode(pathname).replace(/\/+$/, '') || '/';
    if (!code) return base;
    return `${base}?c=${code}`;
}

/** The code a cold load carries in its query, or '' when there is none. */
export function codeInQuery(search: string): string {
    try {
        return new URLSearchParams(search || '').get('c') || '';
    } catch {
        return '';
    }
}
