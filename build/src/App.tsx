import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
    Bullets,
    ButtonLink,
    Callout,
    Caption,
    Closing,
    Facts,
    FileCard,
    Group,
    Header,
    Link,
    NavLink,
    Paragraph,
    Route,
    Routes,
    Row,
    Rows,
    Table,
    Text,
    TextField,
    useLocalState,
    useLocation,
    useNavigate,
} from './kit';
import {
    chapters,
    extraReading,
    normalise,

    subjects,
    type Chapter,
} from './data';
import { quiz, sheetCharacters, sheetFunctions, sheetTraps } from './features';
import enIndexRaw from './content/english-index.json';

import toothMeasurements from './content/tooth-measurements.json';
import toolsGuide from './content/tools-guide.json';
import type { Section } from './chapter';
import chapterIds from './content/chapter-ids.json';
import { subjectIndexes } from './subjects';
import rescueIds from './content/rescue-ids.json';
import type { RescuePage } from './rescue';
import { chapterVideos } from './videos';

import type { ChapterQuestion } from './quiz';
import type { RichChapter, RichBlock } from './content/histology';
import { loadChapters, loadChapterText, loadAll, loadSubject, allLoaded, allChapterMaps, ensureFigureInline, ensureFiguresFor, loadSubjectFigures, attempt, type ChapterMap } from './content/lazy';
/* The sample chapter lives at its own address and renders through its own file, so no other route
   and no other chapter can be affected by it. It loads on demand: the component plus the quiz map
   only it reads were 73 KB of the bundle every chapter page downloaded and never used. */
/* The trace array exists only when the page is opened with ?smp-trace; it is created here so the
   very first mount can write to it. */
(() => {
    try {
        if (!location.search.includes('smp-trace')) return;
        const w = window as unknown as { __smpTrace?: [string, number, number?][] };
        w.__smpTrace = w.__smpTrace || [];
        const trace = w.__smpTrace;
        trace.push(['app-module', Math.round(performance.now())]);
        /* JS timestamps say when code ran, not when the reader saw anything. Long tasks and frames
           are what show the gap between a commit and the frame that displayed it. */
        try {
            new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) trace.push(['longtask', Math.round(entry.startTime), Math.round(entry.duration)]);
            }).observe({ entryTypes: ['longtask'] });
        } catch { /* the browser has no longtask observer */ }
        const frame = () => {
            requestAnimationFrame((t) => {
                trace.push(['frame', Math.round(t)]);
                if (document.querySelector('.smp-card')) return;
                frame();
            });
        };
        frame();
    } catch { /* nothing to trace */ }
})();
const SampleChapter = React.lazy(() => import('./sample'));

/* One state at a time, in one direction. Suspense showed the loading state for a tenth of a second
   and then gave the screen back to the shell while the rest arrived, which reads as a page that
   reloads itself. This holds the same light panel from the first paint until the module is in hand,
   then hands over once, and never suspends again because the module is already loaded. */
const SampleGate = () => {
    const [Route, setRoute] = React.useState<React.ComponentType | null>(null);
    React.useEffect(() => {
        let live = true;
        /* A temporary trace, only when the page is opened with ?smp-trace, so the loading sequence can
           be read from the page itself instead of guessed at from screenshots. */
        const trace = (window as unknown as { __smpTrace?: [string, number][] }).__smpTrace;
        if (trace) trace.push(['gate-mount', Math.round(performance.now())]);
        import('./sample').then((mod) => {
            if (trace) trace.push(['gate-chunk-ready', Math.round(performance.now())]);
            if (live) setRoute(() => mod.default);
        }).catch(() => { if (live) setRoute(null); });
        return () => { if (trace) trace.push(['gate-unmount', Math.round(performance.now())]); live = false; };
    }, []);
    if (!Route) {
        return <div className="smp-boot" dir="rtl"><div className="smp-boot-in">
            <p className="smp-boot-name">Dentaverse Library · Dr. Abdullah El-Sebaey</p>
            <p className="smp-boot-line">بنجهّز الشابتر…</p>
        </div></div>;
    }
    return <Route />;
};
import { titleForPath } from './titles';
import { recordAttempt } from './attempts';
import { chapterEnLoaders } from './content/chapter-loaders';
import { SITE_VERSION, CONTENT_UPDATED, arabicDate, libraryStats, sourcesIndex, sourcesTotal, OWNER_NAME, AUTHOR_NAME } from './site';
import { subjectCovers, coverImage, loadCover, loadCovers } from './covers';
import clinicHero from './photos/clinic-hero.webp';
import clinicRamatGan from './photos/clinic-ramat-gan.webp';
import clinicDubai from './photos/clinic-dubai.webp';
import clinicNcChair from './photos/clinic-nc-chair.webp';
import clinicWindowChair from './photos/clinic-window-chair.webp';
import clinicKarelia from './photos/clinic-karelia.webp';
import clinicAoude from './photos/clinic-aoude.webp';
import { searchChapters, searchGlossary, GLOSS_VERNACULAR, warmSearchBodies, loadGlossaries, glossariesLoaded } from './chapterSearch';
import { searchCue, cueHref, loadCueIndex, cueLoaded } from './cue';
import {
    useProgress,
    setProgressScope,
    markOpened,
    recordQuiz,
    statusCounts,
    exportCode,
    importCode,
    resetProgress,
    homeworkScore,
    setHomeworkScore,
    keepProgressInUrl,
    addressCode,
    applyAddressCode,
    cameFromOlderCopy,
    codeInPath,
    codeInQuery,
    pathWithoutCode,
    pathWithCode,
    recordExam,
    recordExamRun,
    recordCard,
    cardsState,
    examRuns,
    examScores,
    getPlan,
    setPlan,
    recordOf,
    answersOf,
    statusOf,
    storedHalves,
    mergeStoredHalves,
    subscribeProgress,
    recordAnswer,
    dayKey,
    type ChapterStatus,
} from './progress';
import { homeworkFor, weekKey } from './homework';
/* Set when a search result is clicked, so the chapter opens on its terms page. */
let pendingScroll: string | null = null;

/* Sections whose quick check was answered. The preview frame refuses storage, so this lasts the visit. */
const readSections = new Set<string>();
const markRead = (chapterId: string, index: number) => { readSections.add(`${chapterId}:${index}`); };
const isRead = (chapterId: string, index: number) => readSections.has(`${chapterId}:${index}`);
import { catalog, yearLine, subjectOf, histologyList, anatomyList, biologyList, hospitalList, physiologyList, biochemistryList, humanRightsList, qualityList, englishList, subjectChapterLists } from './catalog';
import { clearUser, loadUser, saveUser, storageAvailable, type User } from './user';
import { ENTRY_KEY, parseEntry, serialiseEntry, readEntryLocal, writeEntryLocal, clearEntryLocal, readGateSkipped, writeGateSkipped, clearGateSkipped } from './entry';
import { keepProfile, readProfile, remembersProfile, writeProfile } from './session';
import { shelves, shelfOf, type BookEntry } from './books';
import { openBooks, type OpenBook } from './books-open';
import { egyptSources } from './sources-egypt';
import curriculum from './curriculum.json';
import yearOnePlan from './content/year1-plan.json';
import { bookPreviews, previewUrl } from './book-previews';

import { loadNightRows, loadBankRows, loadGlossTerms } from './content/sheets';
import { glossaryCounts } from './content/glossary-counts';
import { chapterPdf } from './downloads';
import { buildPaper, chapterPool, examPool, type ExamQuestion } from './exam';
import { allCards, boxOf, deckOf, decksNow, loadDecks, dueOf, TODAY, isDue, nextCard, type Card, type Grade } from './cards';
import { CARD_COUNT } from './content/card-count';
import { figureInline } from './content/figures-inline';
/* The intrinsic size of every inlined figure, written by tools/figure-dims.py at build time: the box
   reserves it before the image decodes, so a figure never leaves a hole the text reflows around. */
import figureDims from './content/figure-dims.json';
import { sendRegistration, REGISTRATION_OPEN } from './register';
import { CHAPTER_AUDIO } from './audio';

import EpitheliumTypes from './figures/EpitheliumTypes';
import logo from './photos/dv-logo-alpha.webp';
import logoHeader from './photos/dv-logo-alpha.webp';



/* Every numeral on the site is Latin: Arabic-Indic 5 is indistinguishable from 0,
   and mixing the two systems reads as a broken page. */
const arDigits = (value: number | string) => String(value);

/** Counter digits, the same Latin numerals the rest of the site uses. */
const dvNum = (value: number): string => String(Math.round(Math.abs(value)));

const bookDownload = 'https://drive.google.com/uc?export=download&id=1gVf6-F2Ao8r7FDfKi8jxQt8gvar_yqJu';

const plural = (count: number, one: string, two: string, few: string, many: string) => {
    if (count === 1) return one;
    if (count === 2) return two;
    if (count >= 3 && count <= 10) return `${dvNum(count)} ${few}`;
    return `${dvNum(count)} ${many}`;
};

/* Spoken summaries stay off until the audio has a stable host: a chapter's own `audio` field
   still renders the player, and an empty map keeps every chapter silent for now. */
const chapterAudio: Record<string, { src: string; seconds: number }> = {};

/** Progress is stored per person, so two students on one device keep their own record. */
export const setProgressUser = (name: string) => setProgressScope(name);

/* The four states a chapter can be in, and the two of them that count as finished. */
const useChapterProgress = useProgress;

/* Every chapter in the library, in reading order, with the subject it belongs to. */
type ChapterRow = { subjectKey: string; subjectEn: string; id: string; en: string; ar: string };
const ALL_CHAPTERS: ChapterRow[] = (() => {
    const rows: ChapterRow[] = [];
    Object.entries(subjectChapterLists).forEach(([subjectKey, list]) => {
        const subjectEn = subjectOf(subjectKey)?.subject.en ?? subjectKey;
        list.forEach((entry) => rows.push({ subjectKey, subjectEn, id: entry.id, en: entry.en, ar: entry.ar }));
    });
    return rows;
})();
/* The progress pill and the hero have to count the same chapters. The lists give the labels,
   the chapter maps give what actually exists, so the count is the union of both. */
const ALL_CHAPTER_IDS = (() => {
    const ids = new Set(ALL_CHAPTERS.map((row) => row.id));
    Object.values(allChapterMaps).forEach((map) => Object.keys(map ?? {}).forEach((id) => ids.add(id)));
    return [...ids];
})();
const chapterRow = (id: string | undefined) => (id ? ALL_CHAPTERS.find((row) => row.id === id) : undefined);
/** How many figures a chapter really carries, read from the chapter data itself. */
const chapterFigures = (subjectKey: string, id: string): number => {
    const chapter = (allChapterMaps[subjectKey] ?? {})[id];
    if (!chapter) return 0;
    const direct = (chapter.figures ?? []).length;
    const inline = chapter.sections.reduce((total, section) => total + section.blocks.filter((block) => block.t === 'figure').length, 0);
    return direct + inline;
};

type ItemProps = {
    name: string;
    detail?: string;
    tags?: string[];
    action?: React.ReactNode;
};

const numberedName = (name: string) => {
    const match = /^(\d+)\.\s+([\s\S]+)$/.exec(name);
    if (!match) return name;
    if (!/[\u0600-\u06FF]/.test(match[2])) {
        return <span dir="ltr" style={{ display: 'block', textAlign: 'right', unicodeBidi: 'isolate' }}>{match[1]}. {match[2]}</span>;
    }
    return <><bdi className="dv-en-num" dir="ltr">{match[1]}.</bdi> {match[2]}</>;
};

function Item({ name, detail, tags, action }: ItemProps) {
    return <div className="dv-item">
        <div className="dv-item-text">
            <span className="dv-item-name">{numberedName(name)}</span>
            {detail && <span className="dv-item-detail">{detail}</span>}
            {tags && tags.length > 0 && <span className="dv-tags">
                {tags.map((tag) => <span key={tag} className="dv-chip">{tag}</span>)}
            </span>}
        </div>
        {action && <div className="dv-item-action">{action}</div>}
    </div>;
}

function ChapterItem({ chapter, subjectKey = 'histology' }: { chapter: Chapter; subjectKey?: string }) {
    const ready = (chapterIds as string[]).includes(chapter.id);
    const pdf = chapterPdf[chapter.id];
    const progress = useChapterProgress();
    const finished = progress.isDone(chapter.id);
    return <Item
        name={chapter.en}
        detail={`${chapter.ar} · ${ready ? 'الشرح جاهز بالعربي ومصطلحاته بالإنجليزي' : 'الشرح لسه مش جاهز'}`}
        tags={[
            ...(finished ? ['خلصته ✓'] : []),
            /* Only say a chapter has no pictures once its data has actually been read: an
               unloaded chapter used to be counted as zero and the list called it «من غير صور»
               while the chapter itself carried two. Silence beats a wrong claim. */
            ...(allChapterMaps[subjectKey]?.[chapter.id] && chapterFigures(subjectKey, chapter.id) === 0 ? ['من غير صور'] : []),
        ]}
        action={<>
            {ready
                ? <Link className="file-button is-compact" data-variant="primary" to={`/${subjectKey}/${chapter.id}`}>افتح الشرح</Link>
                : <ButtonLink href={chapter.links[0].href} variant="secondary" compact>أطلس الشرائح</ButtonLink>}
            {pdf && <ButtonLink href={pdf} variant="secondary" compact>تحميل PDF</ButtonLink>}
        </>}
    />;
}

/** Shows the real message instead of a blank page if a chapter fails to render. */
class Boundary extends React.Component<{ children: React.ReactNode }, { message: string }> {
    state = { message: '' };
    static getDerivedStateFromError(error: Error) { return { message: error.message }; }
    render() {
        if (this.state.message) return <div style={{ padding: 20, fontSize: 13, color: '#8a2f2f' }}>خطأ في الشابتر: {this.state.message}</div>;
        return this.props.children;
    }
}

/* The menu shows subjects by their English name; the one long name is shortened so it stays on one
   line instead of wrapping inside the row. */
function menuSubjectLabel(subject: { key: string; en: string }): string {
    const short: Record<string, string> = { english: 'Terminology & English' };
    const label = subject.en;
    return label.length > 24 ? (short[subject.key] ?? label) : label;
}

function Brand({ onEditProfile, onSignup }: { onEditProfile?: () => void; onSignup?: () => void }) {
    const [open, setOpen] = useState(false);
    useEffect(() => {
        if (!open) return undefined;
        const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);
    return <>
        <header className="dv-brand dv-top">
            {/* Right to left: the wordmark sits on the right, the menu on the left, as in the reference. */}
            <span className="dv-top-mark">
                <img className="dv-top-logo" src={logoHeader} alt="Dentaverse Library" width={30} height={30} />
                <span className="dv-top-mark-text">
                    <span className="dv-top-mark-en">Dentaverse Library</span>
                    <span className="dv-top-mark-author"><bdi dir="ltr">{AUTHOR_NAME}</bdi></span>
                </span>
            </span>
            <span className="dv-top-actions">
                {onSignup && <button type="button" className="dv-signup-jump" onClick={onSignup}>سجّل اسمك</button>}
                <button type="button" className="dv-menu-btn" aria-label="القائمة" onClick={() => setOpen((value) => !value)}>
                    <span /><span /><span />
                </button>
            </span>
        </header>
        {open && <>
            {/* A drawer, not a block in the page flow: it covers the page instead of pushing it down. */}
            <div className="dv-menu-scrim" onClick={() => setOpen(false)} aria-hidden="true" />
            <nav className="dv-menu" aria-label="القائمة">
                <div className="dv-menu-head">
                    <button type="button" className="dv-menu-close" aria-label="اقفل القائمة" onClick={() => setOpen(false)}>✕</button>
                    <span className="dv-menu-title">القائمة</span>
                </div>
                <div className="dv-menu-scroll">
                    <p className="dv-menu-group">المواد</p>
                    <div className="dv-menu-subjects">
                        {catalog[0].subjects.map((subject) => {
                            return <Link key={subject.key} className="dv-menu-subject" to={subject.route} onClick={() => setOpen(false)}>
                                <MenuCover subjectKey={subject.key} />
                                <span className="dv-menu-subject-text">
                                    <b dir="ltr">{menuSubjectLabel(subject)}</b>
                                    <small>{plural(subject.ready ?? 0, 'شابتر واحد', 'شابترين', 'شباتر', 'شابتر')}</small>
                                </span>
                            </Link>;
                        })}
                    </div>
                    <p className="dv-menu-group">الأدوات</p>
                    <ul className="dv-menu-list">
                        <li><Link to="/exam" onClick={() => setOpen(false)}>الامتحان</Link></li>
                        <li><Link to="/cards" onClick={() => setOpen(false)}>كروت المراجعة</Link></li>
                        <li><Link to="/today" onClick={() => setOpen(false)}>خطة المذاكرة</Link></li>
                        <li><Link to="/homework" onClick={() => setOpen(false)}>واجب الأسبوع</Link></li>
                        <li><Link to="/progress" onClick={() => setOpen(false)}>تقدّمي</Link></li>
                        <li><Link to="/tools/equipment" onClick={() => setOpen(false)}>دليل الأجهزة والأدوات</Link></li>
                    </ul>
                    <p className="dv-menu-group">عن المكتبة</p>
                    <ul className="dv-menu-list">
                        <li><Link to="/books" onClick={() => setOpen(false)}>الكتب</Link></li>
                        <li><a href="/extra/">إضافات جديدة</a></li>
                        <li><a href="/apk/">نزّل التطبيق</a></li>
                        <li><Link to="/sources" onClick={() => setOpen(false)}>المصادر</Link></li>
                        <li><Link to="/about" onClick={() => setOpen(false)}>عن المشروع</Link></li>
                        <li><Link to="/dashboard" onClick={() => setOpen(false)}>لوحة الطالب</Link></li>
                    </ul>
                    {onEditProfile && <>
                        <p className="dv-menu-group">بياناتك</p>
                        <ul className="dv-menu-list">
                            <li><button type="button" onClick={() => { setOpen(false); onEditProfile(); }}>تعديل بياناتك</button></li>
                        </ul>
                    </>}
                </div>
            </nav>
        </>}
    </>;
}

/* ---- staying current: the reader should never be stuck on an old build ------------------- */
const RESUME_KEY = 'dv-resume';

function rememberReadingPosition(): void {
    try { sessionStorage.setItem(RESUME_KEY, JSON.stringify({ path: window.location.pathname + window.location.search, y: window.scrollY })); } catch { /* private mode */ }
}

/* The reader is never asked to press anything: the new build is noticed in the background and the
   swap waits for a safe moment (a route change, or coming back to the app after a while), then the
   page comes back on the same chapter at the same place. */
function LiveUpdate() {
    const location = useLocation();
    const [pending, setPending] = useState(false);
    const path = location.pathname;
    const lastPath = useRef(path);
    const stamp = useRef('');
    useEffect(() => {
        let alive = true;
        const check = async () => {
            try {
                const res = await fetch(`/BUILD.txt?t=${Date.now()}`, { cache: 'no-store' });
                if (!res.ok) return;
                const next = (await res.text()).trim().split('\n')[0];
                if (!next) return;
                if (!stamp.current) { stamp.current = next; return; }
                if (alive && next !== stamp.current) setPending(true);
            } catch { /* offline: try again on the next tick */ }
        };
        /* Nothing runs until the page has finished loading and settled: a reload during the first
           load is what turned a half-downloaded page into the «the page did not finish» screen. */
        let start = 0;
        const begin = () => { start = window.setTimeout(() => { void check(); }, 45000); };
        if (document.readyState === 'complete') begin();
        else window.addEventListener('load', begin, { once: true });
        const timer = window.setInterval(() => { if (start) void check(); }, 60000);
        const onVisible = () => { if (document.visibilityState === 'visible') void check(); };
        document.addEventListener('visibilitychange', onVisible);
        return () => { alive = false; window.clearTimeout(start); window.clearInterval(timer); window.removeEventListener('load', begin); document.removeEventListener('visibilitychange', onVisible); };
    }, []);
    useEffect(() => {
        if (!pending) return undefined;
        const swap = () => { rememberReadingPosition(); try { window.location.reload(); } catch { /* keep the page */ } };
        if (path !== lastPath.current) { lastPath.current = path; swap(); return undefined; }
        let hiddenAt = 0;
        const onVisibility = () => {
            if (document.visibilityState === 'hidden') hiddenAt = Date.now();
            else if (hiddenAt && Date.now() - hiddenAt > 15000) swap();
        };
        document.addEventListener('visibilitychange', onVisibility);
        return () => document.removeEventListener('visibilitychange', onVisibility);
    }, [pending, path]);
    return null;
}

/* The visible way out of a stale copy: clears what the service worker kept and reloads in place. */
/* A build is served while the one before it stays reachable, but a page that has been open across a
   deploy can still ask for a chunk that has gone. One silent reload onto the current index fixes it;
   if that fails too the reader sees the honest message instead of a blank page. */
function hardReloadOnce(): void {
    try {
        if (sessionStorage.getItem('dv-reloaded') === '1') return;
        sessionStorage.setItem('dv-reloaded', '1');
    } catch { /* private mode */ }
    rememberReadingPosition();
    try {
        const url = new URL(window.location.href);
        url.searchParams.set('v', String(Date.now()));
        window.location.replace(url.toString());
    } catch { try { window.location.reload(); } catch { /* keep the page */ } }
}

function ChunkGuard() {
    useEffect(() => {
        const looksLikeAStaleChunk = (message: string) => /dynamically imported module|Loading chunk|Importing a module script failed|Importing a module script failed|error loading dynamically imported/i.test(message);
        const onError = (event: ErrorEvent) => { if (looksLikeAStaleChunk(String(event?.message || ''))) hardReloadOnce(); };
        const onRejection = (event: PromiseRejectionEvent) => {
            const reason = event?.reason as { message?: string } | string | undefined;
            const message = typeof reason === 'string' ? reason : String(reason?.message || '');
            if (looksLikeAStaleChunk(message)) hardReloadOnce();
        };
        window.addEventListener('error', onError);
        window.addEventListener('unhandledrejection', onRejection);
        /* the flag lives only long enough to stop a reload loop, not for the whole session */
        const clear = window.setTimeout(() => { try { sessionStorage.removeItem('dv-reloaded'); } catch { /* nothing */ } }, 20000);
        return () => { window.clearTimeout(clear); window.removeEventListener('error', onError); window.removeEventListener('unhandledrejection', onRejection); };
    }, []);
    return null;
}

function RefreshButton() {
    const [busy, setBusy] = useState(false);
    const run = async () => {
        if (busy) return;
        setBusy(true);
        rememberReadingPosition();
        try { const keys = await caches.keys(); await Promise.all(keys.map((key) => caches.delete(key))); } catch { /* no cache API */ }
        try { window.location.reload(); } catch { setBusy(false); }
    };
    /* Pulling the page down from the top refreshes it, the gesture a phone reader already knows.
       It only arms at the very top of the page, so a normal scroll never triggers it. */
    useEffect(() => {
        let startY = 0;
        let armed = false;
        const onStart = (event: TouchEvent) => {
            armed = window.scrollY <= 0 && event.touches.length === 1;
            startY = event.touches[0]?.clientY ?? 0;
        };
        const onEnd = (event: TouchEvent) => {
            const endY = event.changedTouches[0]?.clientY ?? startY;
            if (armed && endY - startY > 90) void run();
            armed = false;
        };
        window.addEventListener('touchstart', onStart, { passive: true });
        window.addEventListener('touchend', onEnd, { passive: true });
        return () => { window.removeEventListener('touchstart', onStart); window.removeEventListener('touchend', onEnd); };
    });
    return <button
        type="button"
        className={`dv-refresh${busy ? ' is-busy' : ''}`}
        aria-label={busy ? 'بيحدّث' : 'حدّث الصفحة'}
        aria-busy={busy}
        onClick={run}
    ><span className="dv-refresh-glyph" aria-hidden="true">{busy ? '↻' : '↻'}</span></button>;
}

/* The preview pages, and the same pages at full size when a reader taps one: a book page at
   thumbnail width cannot be read, and a «معاينة» that cannot be read is decoration. The strip
   keeps its look and its swipe; each page is a button that opens it over the page, and any tap or
   Escape closes it again. */
function BookPreviewStrip({ files, title, motion }: { files: string[]; title: string; motion?: boolean }) {
    const [index, setIndex] = useState(-1);
    const [zoomed, setZoomed] = useState(false);
    const touch = useRef<{ x: number } | null>(null);
    const open = index >= 0;
    const close = () => { setIndex(-1); setZoomed(false); };
    const step = (by: number) => {
        setZoomed(false);
        setIndex((at) => (at < 0 ? at : (at + by + files.length) % files.length));
    };
    useEffect(() => {
        if (!open) return undefined;
        const key = (event: KeyboardEvent) => {
            if (event.key === 'Escape') { setIndex(-1); setZoomed(false); }
            if (event.key === 'ArrowRight') step(1);
            if (event.key === 'ArrowLeft') step(-1);
        };
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    }, [open, files.length]);
    return <>
        <div className="dv-book-thumbs">
            {files.map((file, i) => <button type="button" className={motion ? 'dv-thumb is-live' : 'dv-thumb'} key={file}
                onClick={() => { setIndex(i); setZoomed(false); }}
                aria-label={`كبّر الصفحة ${i + 1} من ${title}`}>
                <img src={previewUrl(file)} alt={`صفحة من ${title}`} width={800} height={1030} loading="lazy" decoding="async"
                    style={motion ? { animationDelay: `${((i % 6) * 0.85).toFixed(2)}s` } : undefined} />
            </button>)}
        </div>
        {open && <div className="dv-book-lightbox" role="dialog" aria-modal="true" aria-label={`صفحة من ${title}`}
            onClick={close}
            onTouchStart={(event) => { touch.current = { x: event.touches[0].clientX }; }}
            onTouchEnd={(event) => {
                const from = touch.current;
                touch.current = null;
                if (!from || zoomed) return;
                const dx = event.changedTouches[0].clientX - from.x;
                if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1);
            }}>
            <img src={previewUrl(files[index])} alt={`صفحة من ${title}`} className={zoomed ? 'is-zoomed' : ''}
                onClick={(event) => { event.stopPropagation(); setZoomed((value) => !value); }} />
            <button type="button" className="dv-book-page is-prev" onClick={(event) => { event.stopPropagation(); step(-1); }}
                aria-label="الصفحة اللي قبل">‹</button>
            <button type="button" className="dv-book-page is-next" onClick={(event) => { event.stopPropagation(); step(1); }}
                aria-label="الصفحة اللي بعد">›</button>
            <span className="dv-book-lightbox-hint">{index + 1} من {files.length} · دوس على الصورة تكبّرها · اسحب تغيّر الصفحة · دوس بره أو Esc تقفل</span>
        </div>}
    </>;
}

function BookItem({ book, motion }: { book: BookEntry; motion?: boolean }) {
    const kind = book.kind === 'faculty' ? 'نسخة الكلية' : 'كتاب مفتوح';
    const preview = bookPreviews[book.title];
    return <article className="dv-book-card">
        <div className={`dv-book-cover is-${book.kind}`}>
            <span className="dv-book-spine" aria-hidden="true" />
            <span className="dv-book-kind">{kind}</span>
            <span className="dv-book-title">{book.title}</span>
            <span className="dv-book-author">{book.author}</span>
        </div>
        <div className="dv-book-body">
            <p className="dv-book-status">{book.status}</p>
            {book.licence && <span className="dv-book-licence">{book.licence}</span>}
            {book.serves && <span className="dv-book-serves">بيخدم: {book.serves}</span>}
            <div className="dv-book-actions">
                {book.download && <ButtonLink href={book.download.href} variant="primary" compact>تحميل</ButtonLink>}
                {book.read && (book.read.internal
                    ? <Link className="file-button is-compact" data-variant="secondary" to={book.read.href}>{book.read.label}</Link>
                    : <ButtonLink href={book.read.href} variant="secondary" compact>{book.read.label}</ButtonLink>)}
            </div>
            {book.download?.note && <span className="dv-book-note">{book.download.note}</span>}
            {preview && <details className="dv-book-preview">
                <summary>{preview.hind ? 'غلاف الكتاب' : `معاينة ${plural(preview.files.length, 'صفحة واحدة', 'صفحتين', 'صفحات', 'صفحة')} من الكتاب`}</summary>
                <BookPreviewStrip files={preview.files} title={book.title} motion={motion} />
                <p className="dv-book-credit"><span dir="ltr">{preview.credit}</span>{preview.nc && <span className="dv-book-nc">المعاينة للاستخدام غير التجاري فقط</span>}</p>
            </details>}
        </div>
    </article>;
}

function BooksShelf({ shelfKey, motion }: { shelfKey: string; motion?: boolean }) {
    const shelf = shelfOf(shelfKey);
    if (!shelf) return null;
    return <Group label={shelf.en} heading={shelf.ar}>
        <div className="dv-books-grid">
            {shelf.books.map((book) => <BookItem key={book.title} book={book} motion={motion} />)}
        </div>
    </Group>;
}

/** Captions carry their credit at the end; split it so the licence can sit on its own small line. */
const CREDIT_MARK = /(صورة\s*:|رخصة|ملكية عامة|CC BY|CC0|Wikimedia|BioArt|OpenStax|public domain)/i;
const splitCaption = (caption: string): [string, string] => {
    const parts = caption.split(/\.\s+/);
    for (let i = parts.length - 1; i > 0; i -= 1) {
        const tail = parts.slice(i).join('. ');
        if (CREDIT_MARK.test(tail)) return [parts.slice(0, i).join('. '), tail];
    }
    return [caption, ''];
};

/** «4 كتب، 12 فصل» with the numeral heavier than the counted word, so 15 never reads as 10. */
function CountLine({ books, chapters }: { books: number; chapters: number }) {
    const part = (count: number, one: string, two: string, few: string, many: string) => {
        const text = plural(count, one, two, few, many);
        const [head, ...tail] = text.split(' ');
        const isNumber = /^\d+$/.test(head);
        return <>
            {isNumber ? <b>{head}</b> : head}
            {tail.length > 0 ? ` ${tail.join(' ')}` : ''}
        </>;
    };
    /* Two cards next to each other read the same way: a card either names its books or says
       there are none, instead of one card showing a book count and its neighbour not. */
    return <span className="dv-subject-card-count">
        {books > 0
            ? <>{part(books, 'كتاب واحد', 'كتابين', 'كتب', 'كتاب')}، {part(chapters, 'فصل واحد', 'فصلين', 'فصول', 'فصل')}</>
            : <>{part(chapters, 'فصل واحد', 'فصلين', 'فصول', 'فصل')} · من غير كتب</>}
    </span>;
}

/** «5» في الأرقام العربية الهندية دايرة، فبتتقري صفر. العدّادات الصغيرة بتتكتب بالكلام. */
const questionsLine = (n: number) => (n === 1 ? 'سؤال واحد' : n === 2 ? 'سؤالين' : n <= 10 ? `${n} أسئلة` : `${n} سؤال`);

/** A download size in Arabic digits, keeping the decimal for the small files. */
const sizeLine = (mb: number) => (mb >= 10 ? dvNum(Math.round(mb)) : arDigits(String(mb).replace('.', '.')));
const booksLine = (n: number) => (n === 1 ? 'كتاب واحد' : n === 2 ? 'كتابين' : n <= 10 ? `${n} كتب` : `${n} كتاب`);

/** The book count on a subject card reads from the same list the books page shows. */
const SUBJECT_BOOK_KEY: Record<string, string> = {
    histology: 'هيستولوجي', anatomy: 'أناتومي', physiology: 'فسيولوجي', biology: 'أحياء',
    biochemistry: 'بيوكيمستري', 'hospital-management': 'إدارة مستشفيات',
};
const booksForSubject = (subjectKey: string): number => {
    const label = SUBJECT_BOOK_KEY[subjectKey];
    if (!label) return 0;
    return openBooks.filter((book) => book.subject === label || (label === 'أناتومي' && book.subject === 'مشترك')).length;
};

const SECTION_LABEL: Record<string, string> = {
    'هيستولوجي': 'كتب الهيستولوجي', 'أناتومي': 'كتب التشريح', 'فسيولوجي': 'كتب الفسيولوجي',
    'مشترك': 'تغطي التشريح والفسيولوجي', 'أحياء': 'كتب الأحياء', 'بيوكمستري': 'كتب الكيمياء الحيوية',
    'إدارة مستشفيات': 'كتب إدارة المستشفيات', 'مكتبة عربية': 'مكتبة عربية',
};

function BookCard({ book }: { book: OpenBook }) {
    const preview = bookPreviews[book.title];
    return <article className={`dv-lib-card${book.primary ? ' is-primary' : ''}`}>
        <div className="dv-lib-tags">
            {book.primary && <span className="dv-lib-badge">الأساسي</span>}
            <span className="dv-lib-section">{SECTION_LABEL[book.subject] ?? book.subject}</span>
        </div>
        <h3 className="dv-lib-title">{book.title}</h3>
        <p className="dv-lib-author">{book.author.split('،').map((part) => part.trim()).filter(Boolean).map((part) => <span key={part} dir="auto" className="dv-lib-author-line">{part}</span>)}</p>
        <p className="dv-lib-pub">{book.publisher}</p>
        {book.plainLicence
            ? <p className="dv-lib-lic">{book.licence}</p>
            : <p className="dv-lib-lic">الرخصة: <b>{book.licence}</b> · <a className="dv-lib-liclink" href={book.licenceUrl} target="_blank" rel="noopener noreferrer">نص الرخصة</a></p>}
        {book.sizeMb > 0
            ? <p className="dv-lib-size">الحجم: {sizeLine(book.sizeMb)} ميجا{book.sizeMb > 100 ? ' · ملف كبير' : ''}</p>
            : <p className="dv-lib-size">نص كامل على Wikisource</p>}
        <p className="dv-lib-note">{book.note}</p>
        {preview && <details className="dv-book-preview">
            <summary>{preview.hind ? 'غلاف الكتاب' : `معاينة ${plural(preview.files.length, 'صفحة واحدة', 'صفحتين', 'صفحات', 'صفحة')} من الكتاب`}</summary>
            <BookPreviewStrip files={preview.files} title={book.title} />
            <p className="dv-book-credit"><span dir="ltr">{preview.credit}</span>{preview.nc && <span className="dv-book-nc">المعاينة للاستخدام غير التجاري فقط</span>}</p>
        </details>}
        <div className="dv-lib-actions">
            <a className="file-button is-compact" data-variant="primary" href={book.downloadUrl} target="_blank" rel="noopener noreferrer">{book.downloadIsPage ? 'المصدر' : 'تحميل PDF'}</a>
            <a className="file-button is-compact" data-variant="secondary" href={book.bookPageUrl} target="_blank" rel="noopener noreferrer">صفحة الكتاب</a>
        </div>
    </article>;
}

type CurriculumSubject = { ar: string; en: string; code: string; term: number; type: string; chapters: number; reference: string; note?: string };
type CurriculumYear = { year: number; stage: string; subjects: CurriculumSubject[] };
const CURRICULUM = (curriculum as { years: CurriculumYear[] }).years;
const CURRICULUM_LABEL = (curriculum as { label?: string }).label ?? '';

const YEAR_LABEL: Record<number, string> = {
    1: 'سنة أولى', 2: 'سنة تانية', 3: 'سنة تالتة', 4: 'سنة رابعة', 5: 'سنة خامسة',
};

// The year chips carry their number, the way the reference shows them. Latin digits: the
// gate's arabic_digits check keeps every number on the site in Latin numerals.
const YEAR_NUM: Record<number, string> = { 1: '1', 2: '2', 3: '3', 4: '4', 5: '5' };

function YearPage({ year }: { year: number }) {
    const entry = CURRICULUM.find((item) => item.year === year);
    if (!entry) return <Group label="سنة" heading="السنة"><Paragraph>السنة دي مش موجودة.</Paragraph></Group>;
    const terms = [1, 2].map((term) => ({ term, list: entry.subjects.filter((subject) => subject.term === term) }));
    const totalChapters = entry.subjects.reduce((total, subject) => total + (subject.chapters || 0), 0);
    return <>
        <Header
            title={YEAR_LABEL[year] ?? `سنة ${dvNum(year)}`}
            fact={`${dvNum(entry.subjects.length)} مادة · ${entry.stage === 'clinical' ? 'المرحلة الإكلينيكية' : 'المرحلة الأكاديمية'}`}
            intro="قايمة المواد دي هي جدول الترم الأول الرسمي للسنة، زي ما نزل من الكلية. المحتوى لسه بيتكتب، وكل مادة هتلاقي شابتراتها هنا أول ما تنزل."
        />
        {terms.map(({ term, list }) => list.length > 0 && <Group key={term} label={`${dvNum(list.length)} مادة`} heading={`الترم ${dvNum(term)}`}>
            <div className="dv-year-subjects">
                {list.map((subject) => <div key={subject.en + subject.code} className="dv-year-subject">
                    <div className="dv-year-subject-head">
                        <span className="dv-year-subject-ar">{subject.en || subject.ar}</span>
                        <span className={`dv-year-tag is-${subject.type === 'major' ? 'major' : 'minor'}`}>{subject.type === 'major' ? 'تخصصية' : 'عامة'}</span>
                        <span className="dv-year-wip">تحت الإنشاء</span>
                    </div>
                    <span className="dv-year-subject-en">{subject.ar || ''}{subject.code ? `${subject.ar ? ' · ' : ''}${subject.code}` : ''}</span>
                    {subject.reference && <span className="dv-year-ref">المرجع: {subject.reference}</span>}
                    <span className="dv-year-count">{subject.chapters ? `${dvNum(subject.chapters)} شابتر متوقع` : 'عدد الشباتر لسه مش محدد'}</span>
                </div>)}
            </div>
        </Group>)}
        <p className="dv-year-note">{CURRICULUM_LABEL} · {dvNum(totalChapters)} شابتر متوقع للسنة كلها، وكلها لسه بتتكتب.</p>
    </>;
}

function Books() {
    const [query, setQuery] = useState('');
    const needle = query.trim().toLowerCase();
    const shown = needle
        ? openBooks.filter((book) => [book.title, book.author, book.publisher, book.subject, book.licence]
            .join(' ').toLowerCase().includes(needle))
        : openBooks;
    const ORDER = ['هيستولوجي', 'أناتومي', 'فسيولوجي', 'مشترك', 'أحياء', 'بيوكمستري', 'إدارة مستشفيات', 'مكتبة عربية'];
    const TITLE: Record<string, string> = {
        'هيستولوجي': 'كتب الهيستولوجي',
        'أناتومي': 'كتب التشريح',
        'فسيولوجي': 'كتب الفسيولوجي',
        'مشترك': 'كتب تغطي التشريح والفسيولوجي',
        'أحياء': 'كتب الأحياء',
        'بيوكمستري': 'كتب الكيمياء الحيوية',
        'إدارة مستشفيات': 'كتب إدارة المستشفيات',
        'مكتبة عربية': 'مكتبة عربية',
    };
    const groups: { subject: string; books: OpenBook[] }[] = [];
    shown.forEach((book) => {
        const found = groups.find((group) => group.subject === book.subject);
        if (found) found.books.push(book);
        else groups.push({ subject: book.subject, books: [book] });
    });
    groups.sort((a, b) => (ORDER.indexOf(a.subject) + 1 || 99) - (ORDER.indexOf(b.subject) + 1 || 99));
    return <>
        <Header
            title="الكتب"
            fact={`${dvNum(openBooks.length)} كتاب على الرف · التحميل من مصدره الرسمي`}
            intro="كتب مرخّصة بإعادة الاستخدام، مرتبة بالمادة. التحميل من موقع الناشر نفسه، والرخصة والمؤلف مكتوبين على كل كتاب."
        />
        <div className="dv-book-search">
            <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="اكتب اسم كتاب أو مؤلف"
                aria-label="ابحث في الكتب"
                enterKeyHint="search"
            />
            {needle && <span className="dv-book-search-n">{dvNum(shown.length)} من {dvNum(openBooks.length)}</span>}
        </div>
        {needle && shown.length === 0 && <p className="dv-empty">مفيش كتاب بالاسم ده. جرّب كلمة أقصر.</p>}
        {groups.map((group) => <Group key={group.subject} label={booksLine(group.books.length)} heading={TITLE[group.subject] ?? group.subject}>
            <div className="dv-lib-grid">
                {group.books.map((book) => <BookCard key={book.title} book={book} />)}
            </div>
        </Group>)}
        <Group label={`${egyptSources.length} مكتبات`} heading="مكتبات مصرية">
            <div className="dv-eglibs">
                {egyptSources.map((source) => <div key={source.name} className="dv-eglib">
                    <div className="dv-eglib-head">
                        <a className="dv-eglib-name" href={source.url} target="_blank" rel="noopener noreferrer">{source.name}</a>
                        {source.stores?.map((store) => <a key={store.label} className="dv-eglib-store" href={store.url} target="_blank" rel="noopener noreferrer">{store.label}</a>)}
                    </div>
                    <span className="dv-eglib-what">{source.what}</span>
                    <span className="dv-eglib-access">{source.access}</span>
                </div>)}
            </div>
        </Group>

        <Caption>الكتب الإنجليزية كلها مفتوحة الرخصة (CC) والتنزيل قانوني، واللي رخصته NC بنوصّل لصفحة الناشر وما بنستضيفهوش. الكتب العربية التحميل مجاني من موقع ناشرها، ومفيش نسخة عندنا.</Caption>
    </>;
}

/* One search box for the whole library. It sits above the page and answers as he types:
   chapter title in Arabic or English, the subject's name, or any term the chapter defines. */
function ChapterSearch() {
    const [query, setQuery] = useState('');
    const [loaded, setLoaded] = useState(() => allLoaded());
    const trimmed = query.trim();
    /* Search reads every subject, and subjects now arrive on demand: the first query asks for
       them and the box says it is looking rather than answering «nothing found» while it waits. */
    /* One character is a real query: «α» is a term. The index loads on the first keystroke of any
       length, and on focus, so the box never answers «nothing found» while it is still loading. */
    const startLoad = React.useCallback(() => {
        if (loaded) return;
        Promise.all([loadAll(), glossariesLoaded() ? Promise.resolve() : loadGlossaries(), cueLoaded() ? Promise.resolve() : loadCueIndex()])
            .then(() => setLoaded(true));
    }, [loaded]);
    useEffect(() => {
        if (trimmed.length < 1 || loaded) return;
        startLoad();
    }, [trimmed, loaded, startLoad]);
    const hits = trimmed.length > 0 ? (loaded ? searchChapters(trimmed) : []) : [];
    /* The glossaries answer too: the Arabic headword, the Latin name, and every alternative name
       the entry carries, so «تحليل الوظيفة» finds «تحليل العمل» and lands on the entry itself. */
    const terms = trimmed.length > 0 ? (loaded ? searchGlossary(trimmed) : []) : [];
    /* The third answer: where inside a chapter the word is discussed, not only which chapter
       mentions it. Every place is listed, grouped under its subject, and the link opens the
       chapter at that section. */
    const places = trimmed.length > 0 && loaded ? searchCue(trimmed) : [];
    return <div className="dv-search">
        {/* The button sits in the row, not on top of it: an absolutely positioned button floated
            over the third result of an open list and swallowed the tap. */}
        <div className="dv-search-row">
            <input
                className="dv-search-input"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onFocus={startLoad}
                placeholder="ابحث عن شابتر أو مصطلح"
                aria-label="ابحث في المكتبة"
                autoComplete="off"
            />
            <button type="button" className="dv-search-go" onClick={() => setQuery((value) => value.trim())}>دور</button>
        </div>
        {trimmed.length > 0 && <div className="dv-search-results">
            {!loaded
                ? <p className="dv-search-empty">بيدوّر في المكتبة…</p>
                : hits.length === 0 && terms.length === 0 && places.length === 0
                ? <p className="dv-search-empty">مفيش حاجة بالاسم ده ولا جوه نص الشباتر ولا في المسارد</p>
                : <>
                    {places.length > 0 && <p className="dv-search-group">جوه الشباتر — المكان اللي الكلمة اتشرحت فيه</p>}
                    {places.map((hit) => {
                        const subject = subjectOf(hit.subjectKey);
                        const row = ALL_CHAPTERS.find((entry) => entry.id === hit.chapterId);
                        return <Link
                            key={`place-${hit.subjectKey}-${hit.chapterId}-${hit.term}`}
                            className="dv-search-hit is-place"
                            to={cueHref(hit)}
                        >
                            <span className="dv-search-hit-ar">{hit.term}</span>
                            <span className="dv-search-hit-en">{row?.en ?? hit.chapterId}</span>
                            <span className="dv-search-hit-sub">{subject?.subject.en ?? hit.subjectKey}{hit.heading ? ` · جوه: ${hit.heading}` : ''}</span>
                        </Link>;
                    })}
                    {places.length > 0 && (hits.length > 0 || terms.length > 0) && <p className="dv-search-group">الشابتر والمسرد</p>}
                    {/* A term answers with the entry and with the chapters that carry it: the
                        reader who searched the word wanted the chapter, and the entry alone left
                        him to open the glossary and hunt for the number. */}
                    {terms.map((term) => <React.Fragment key={`term-${term.subjectKey}-${term.termEn}-${term.termAr}`}>
                        <Link
                            className="dv-search-hit is-term"
                            to={`/${term.subjectKey}/glossary?q=${encodeURIComponent(term.termAr)}`}
                        >
                            <span className="dv-search-hit-ar">{term.termAr}</span>
                            <span className="dv-search-hit-en" dir="ltr">{term.termEn}</span>
                            <span className="dv-search-hit-sub">مصطلح في مسرد {term.subjectAr}</span>
                            {term.aliases.length > 0 && <span className="dv-search-hit-alias">ويُسمى كمان: {term.aliases.join(' · ')}</span>}
                        </Link>
                        {(term.chapters || []).slice(0, 3).map((number) => <Link
                            key={`termch-${term.subjectKey}-${term.termEn}-${number}`}
                            className="dv-search-hit is-place dv-search-chapter-link"
                            to={`/${term.subjectKey}/${term.subjectKey}-ch${String(number).padStart(2, '0')}`}
                        >
                            <span className="dv-search-hit-ar">{`الشابتر اللي فيه المصطلح: شابتر ${number}`}</span>
                            <span className="dv-search-hit-sub">{term.subjectAr}</span>
                        </Link>)}
                    </React.Fragment>)}
                    {hits.map((hit) => <Link
                        key={`${hit.subjectKey}-${hit.chapterId}`}
                        className="dv-search-hit"
                        to={`/${hit.subjectKey}/${hit.chapterId}`}
                    >
                        <span className="dv-search-hit-ar">{hit.chapterAr}</span>
                        <span className="dv-search-hit-en">{hit.chapterEn}</span>
                        <span className="dv-search-hit-sub">{hit.subjectEn}</span>
                    </Link>)}
                </>}
        </div>}
    </div>;
}

/* One number per page load, decided once and kept for the life of the module: the home screen
   uses it to change the chapter it suggests and the clinic photograph on every visit, instead of
   rotating on a timer while someone is reading. */
/* «زائر» is the label the guest record carries, not a name anyone typed. */
const isGuestName = (name?: string) => {
    const trimmed = (name ?? '').trim();
    return !trimmed || trimmed === GUEST_USER.name;
};

let visitCount = 0;
function visitIndex(): number {
    if (visitCount) return visitCount;
    try {
        const stored = Number(window.sessionStorage.getItem('dv-visit') || '0');
        visitCount = (Number.isFinite(stored) ? stored : 0) + 1;
        window.sessionStorage.setItem('dv-visit', String(visitCount));
    } catch {
        visitCount = Math.floor(Math.random() * 997) + 1;
    }
    return visitCount;
}

/* One wide photograph of a dental treatment room, licensed CC BY-SA 3.0 and credited under the
   picture. The reference screen opens on exactly this: one clinic, then the words.
   Every slide is a real treatment room or real equipment. Nothing whose subject is a business's
   shopfront, fascia or logo goes in here: a storefront with a dental chain's name across it reads
   as an advert for that company, not as a place to study. (One Aspen Dental storefront was in the
   rotation until 1 Jan and was taken out for exactly that reason.) */
const heroSlides = [
    { image: clinicHero, label: 'عيادة أسنان', alt: 'غرفة علاج في عيادة أسنان جامعية: كراسي وأجهزة وحوض', credit: 'Valentin · CC BY-SA 3.0 · Wikimedia Commons' },
    { image: clinicRamatGan, label: 'عيادة أسنان', alt: 'غرفة علاج في عيادة أسنان: كرسي ووحدة وأجهزة على المنضدة', credit: 'Rakoon · CC0 · Wikimedia Commons' },
    { image: clinicDubai, label: 'عيادة أسنان', alt: 'غرفة علاج حديثة بكرسيين وأجهزة تعقيم', credit: 'Challiyan · CC BY-SA 4.0 · Wikimedia Commons' },
    { image: clinicNcChair, label: 'عيادة أسنان', alt: 'غرفة علاج بكرسي مغطى وخزائن خشبية', credit: 'Harrison Keely · CC BY 4.0 · Wikimedia Commons' },
    { image: clinicWindowChair, label: 'عيادة أسنان', alt: 'كرسي أسنان جانب الشباك وأجهزة على حاملة', credit: 'Shixart1985 · CC BY 2.0 · Wikimedia Commons' },
    { image: clinicKarelia, label: 'عيادة أسنان', alt: 'غرفة علاج بكرسيين ومصباح وأجهزة على المنضدة', credit: 'Igor Georgievskiy · CC BY-SA 4.0 · Wikimedia Commons' },
    { image: clinicAoude, label: 'عيادة أسنان', alt: 'غرفة علاج حديثة بكرسي ومصباح وحوض', credit: 'Jeangagnon · CC BY-SA 4.0 · Wikimedia Commons' },
];

/* The hero photograph changes on every load. The pick is made here in the browser, not baked into
   the build, and it never repeats the one the reader saw last: one clinic for the whole library made
   the home page look frozen. */
let heroChoice = -1;
function heroPick(): number {
    if (heroChoice >= 0) return heroChoice;
    const total = heroSlides.length;
    let last = -1;
    try { last = Number(window.localStorage.getItem('dv-hero-last') ?? '-1'); } catch { last = -1; }
    let pick = Math.floor(Math.random() * total);
    if (total > 1 && pick === last) pick = (pick + 1 + Math.floor(Math.random() * (total - 1))) % total;
    try { window.localStorage.setItem('dv-hero-last', String(pick)); } catch { /* private mode */ }
    heroChoice = pick;
    return pick;
}

/* ---- «ابدأ من هنا»: the first thing under the header, above the tab bar ---------------- */
function StartCard() {
    const progress = useChapterProgress();
    const counts = statusCounts(ALL_CHAPTER_IDS);
    if (counts.started !== 0) return null;
    const fresh = ALL_CHAPTERS.filter((row) => !progress.isDone(row.id));
    const pick = fresh[visitIndex() % Math.max(1, fresh.length)] ?? ALL_CHAPTERS[0];
    return <section className="dv-day is-new is-start">
        <span className="dv-day-kicker">ابدأ من هنا</span>
        <h2 className="dv-day-h">{pick.ar}</h2>
        <p className="dv-day-t">{plural(counts.total, 'شابتر واحد', 'شابترين', 'شباتر', 'شابتر')} مستنيينك. الشابتر بياخد ربع ساعة، والكويز في آخره بيقولك فهمت منه قد إيه، وكروت المراجعة بتتفتح مع كل شابتر تقراه.</p>
        {/* The chapter's own name stays on its own line, in its own direction, instead of being
            spliced into the middle of an Arabic sentence. */}
        <p className="dv-day-next" dir="ltr">{pick.subjectEn} · {pick.en}</p>
        <Link className="dv-day-btn" to={`/${pick.subjectKey}/${pick.id}`}>افتح الشابتر</Link>
    </section>;
}

/* ---- النهاردة: what the student's own record says today holds ---------------------- */
function DailyCard() {
    const progress = useChapterProgress();
    const counts = statusCounts(ALL_CHAPTER_IDS);
    /* Due today, counted from the record the reader himself built: a card is due when its box says
       so. A card he has never met, in a deck he has never opened, is not work waiting for him —
       counting the whole library made a brand-new reader look 5,583 cards behind on his first visit. */
    const state = cardsState();
    const seen = Object.keys(state).length;
    const due = Object.values(state).filter((value) => dueOf(value) <= TODAY()).length;
    const open = Math.max(0, counts.total - counts.finished);

    if (counts.started === 0) return null;

    const done = open === 0;
    return <section className="dv-day">
        <div className="dv-day-top">
            <span className="dv-day-kicker">النهاردة</span>
            <span className="dv-day-streak">خلصت <bdi>{dvNum(counts.finished)}</bdi> من <bdi>{dvNum(counts.total)}</bdi></span>
        </div>
        <h2 className="dv-day-h">{done ? 'الشباتر خلصت كلها' : <><bdi>{dvNum(open)}</bdi> شابتر لسه مفتوح</>}</h2>
        <p className="dv-day-t">{seen === 0
            ? 'لسه مفتحتش كروت. ابدأ أول مراجعة من شابتر قريته، والمستحق هيظهر هنا.'
            : due > 0
                ? <><bdi>{dvNum(due)}</bdi> كارت مستحق للمراجعة النهاردة</>
                : 'مفيش كروت مستحقة النهاردة — جدد المراجعة وقت ما تحب'}</p>
        <div className="dv-day-bar"><span style={{ width: `${counts.total > 0 ? Math.round((counts.finished / counts.total) * 100) : 0}%` }} /></div>
        <div className="dv-day-actions">
            <Link className="dv-day-btn" to="/cards">{done ? 'راجع الكروت' : 'ابدأ الجلسة'}</Link>
            <Link className="dv-day-btn is-ghost" to="/exam">امتحن نفسك</Link>
            <Link className="dv-day-btn is-ghost" to="/rescue">أنقذني قبل السكشن</Link>
        </div>
    </section>;
}

/* ---- the app's own tab bar: the four places a student moves between ------------------ */
function TabBar({ route }: { route: string }) {
    /* The tabs used to carry a character from a symbol font, and the same character is drawn
       differently on every phone: a tab could arrive as a box or a question mark. Each tab now
       draws its own path, so the bar looks the same everywhere. */
    const tabs = [
        { to: '/', label: 'الرئيسية', path: 'M3 11.5 12 4l9 7.5M5.5 10v9h13v-9' },
        { to: '/exam', label: 'المحاكي', path: 'M5 12.5 10 17.5 19 7' },
        { to: '/cards', label: 'الكروت', path: 'M4 6h16v12H4zM4 10h16' },
        { to: '/progress', label: 'تقدّمي', path: 'M12 3a9 9 0 1 0 9 9M12 7v5l3.5 2' },
    ];
    const here = (to: string) => (to === '/' ? route === '/' || route.startsWith('/c/') : route === to || route.startsWith(`${to}/`));
    return <nav className="dv-tabbar" aria-label="التنقل">
        {tabs.map((tab) => <Link key={tab.to} className={`dv-tab${here(tab.to) ? ' is-on' : ''}`} to={tab.to}>
            <svg className="dv-tab-glyph" aria-hidden="true" viewBox="0 0 24 24" width={20} height={20}
                fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d={tab.path} />
            </svg>
            <span className="dv-tab-label">{tab.label}</span>
        </Link>)}
    </nav>;
}

/* A card's photograph, fetched when the card is close to the screen and not before. Until it
   lands the frame keeps its shape with the logo's own tint, so the row never jumps and no card is
   ever an empty hole; if the file will not come, the card keeps that tint and tries again when
   the connection returns, and the page never waits on it. */
function RailCover({ subjectKey }: { subjectKey: string }) {
    const [src, setSrc] = useState(() => coverImage(subjectKey));
    const ref = useRef<HTMLSpanElement | null>(null);
    useEffect(() => {
        if (src) return undefined;
        let alive = true;
        const ask = () => {
            void loadCover(subjectKey).then(() => {
                if (!alive) return;
                const landed = coverImage(subjectKey);
                if (landed) setSrc(landed);
            });
        };
        const node = ref.current;
        let watcher: IntersectionObserver | null = null;
        if (!node || typeof IntersectionObserver === 'undefined') { ask(); }
        else {
            watcher = new IntersectionObserver((entries) => {
                if (entries.some((entry) => entry.isIntersecting)) { watcher?.disconnect(); ask(); }
            }, { rootMargin: '250px' });
            watcher.observe(node);
        }
        const online = () => ask();
        window.addEventListener('online', online);
        return () => { alive = false; watcher?.disconnect(); window.removeEventListener('online', online); };
    }, [subjectKey, src]);
    return <span className="dv-rail-cover" ref={ref}>
        {src ? <img src={src} alt="" loading="lazy" decoding="async" /> : <span className="dv-rail-glyph" aria-hidden="true" />}
    </span>;
}

/* ---- the subject rail: one row of covers the reader swipes sideways ------------------- */
/* The menu's own thumbnail: the same photograph the card carries, asked for when the menu opens
   instead of sitting in the bundle. Until it lands the row keeps the logo's tint, never a hole. */
function MenuCover({ subjectKey }: { subjectKey: string }) {
    const [src, setSrc] = useState(() => coverImage(subjectKey));
    useEffect(() => {
        if (src) return undefined;
        let alive = true;
        void loadCover(subjectKey).then(() => { if (alive) { const got = coverImage(subjectKey); if (got) setSrc(got); } });
        return () => { alive = false; };
    }, [subjectKey, src]);
    return src
        ? <img src={src} alt="" loading="lazy" decoding="async" width={38} height={38} />
        : <span className="dv-menu-subject-glyph" aria-hidden="true" />;
}

function SubjectRail({ subjects }: { subjects: { key: string; en: string; ready?: number }[] }) {
    /* the rail's own label follows the reading language, like the page it sits beside */
    const arabicRail = readLangPref();
    if (!subjects.length) return null;
    return <section className="dv-rail" aria-label="المواد">
        <div className="dv-rail-head">
            <span className="dv-rail-title">{arabicRail ? 'المواد' : 'Subjects'}</span>
            <span className="dv-rail-hint">{plural(subjects.length, 'مادة', 'مادتين', 'مواد', 'مادة')}</span>
        </div>
        <div className="dv-rail-list">
            {subjects.map((subject) => {
                return <Link key={subject.key} className="dv-rail-card" to={`/${subject.key}`}>
                    <RailCover subjectKey={subject.key} />
                    <span className="dv-rail-name" dir="ltr">{menuSubjectLabel(subject)}</span>
                    <span className="dv-rail-count">{plural(subject.ready ?? 0, 'شابتر واحد', 'شابترين', 'شباتر', 'شابتر')}</span>
                </Link>;
            })}
        </div>
    </section>;
}

function Home({ user, canStore }: { user: User | null; canStore: boolean }) {
    /* The card photographs are a megabyte between them, and each card now asks for its own when
       it comes near the screen (see RailCover), so the home screen never carries the whole set. */
    const [year, setYear] = useState(1);
    /* One photograph per visit: the pool is fixed, the choice is not. */
    const hero = heroSlides[heroPick()];
    const current = catalog.find((item) => Number(item.id.replace('year-', '')) === year);
    const readySubjects = current ? current.subjects.filter((subject) => subject.ready > 0) : [];
    /* The reference screen puts Anatomy first, and in a right-to-left grid the first card sits on
       the right. Everything else keeps the catalogue order. */
    const live = readySubjects
        .slice()
        .sort((a, b) => (a.key === 'anatomy' ? -1 : b.key === 'anatomy' ? 1 : 0));
    /* counted from the chapter data itself, so the cover numbers can never drift from the library */
    const homeStats = libraryStats();
    /* The cover describes the year on screen, not the library as a whole. A year the library has
       not reached yet used to fall back to year one and print its ten subjects and 103 chapters
       under «سنة تانية», which reads as a fake site; it now takes its size from the published
       curriculum plan and says plainly that nothing in it is ready. */
    const yearLabel = YEAR_LABEL[year] ?? `سنة ${dvNum(year)}`;
    /* Tell the service worker which year is on screen, so it keeps that year's chapters,
       glossaries and banks on the device for reading with no network. */
    useEffect(() => {
        try { window.dispatchEvent(new CustomEvent('dv-year', { detail: year })); } catch (e) {}
    }, [year]);

    const plan = CURRICULUM.find((item) => item.year === year);
    const yearReady = current ? current.subjects.reduce((sum, subject) => sum + (subject.ready ?? 0), 0) : 0;
    const yearPlanned = current
        ? current.subjects.reduce((sum, subject) => sum + (subject.chapters ?? 0), 0)
        : (plan ? plan.subjects.reduce((sum, subject) => sum + (subject.chapters || 0), 0) : 0);
    const yearSubjects = current ? readySubjects.length : (plan ? plan.subjects.length : 0);

    return <>
        {/* The landing: the promise, the proof and one way in, then the photograph. Everything the
            page already said, in the order a student on a phone needs it: what this is, how big it
            is, and one button that opens the subjects. */}
        <section className="dv-land">
            <div className="dv-land-copy">
                <span className="dv-eyebrow"><i className="dv-eyebrow-square" aria-hidden="true" />كتب وملخصات لطلبة طب الأسنان</span>
                <h1 className="dv-land-h1">مكتبة طب أسنان سنة أولى — شرح ومصادر وأسئلة</h1>
                <h2 className="dv-land-hook">بتصوّر السلايدات<br />وترجع البيت مش فاهم حاجة؟</h2>
                {/* the counts, each one counted by the build from the chapter files and the banks */}
                <div className="dv-land-proof">
                    <span className="dv-land-stat"><b>{dvNum(homeStats.chapters)}</b><span>شابتر مشروح</span></span>
                    <span className="dv-land-stat"><b>{dvNum(homeStats.subjects)}</b><span>مادة</span></span>
                    <span className="dv-land-stat"><b>{Number(homeStats.questions).toLocaleString('en-US')}</b><span>سؤال للمراجعة</span></span>
                    <span className="dv-land-stat"><b>{dvNum(homeStats.figures)}</b><span>صورة بمفاتيح</span></span>
                </div>
                <a className="dv-land-cta" href="#subjects">ابدأ المذاكرة</a>
            </div>

            <div className="dv-hero">
                <img
                    key={hero.label}
                    className="dv-hero-img is-active"
                    src={hero.image}
                    alt={hero.alt}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                />
                <span className="dv-hero-shade" aria-hidden="true" />
                <span className="dv-hero-credit">{hero.credit}</span>
            </div>
        </section>

        <ChapterSearch />

        {/* the short way to a chapter: the button above lands here */}
        <div id="subjects" className="dv-land-anchor">
            <SubjectRail subjects={live} />
        </div>

        {/* a brand-new reader gets one chapter picked for him, and a returning one gets his own
            panel: the two never show together */}
        <StartCard />
        <DailyCard />

        {/* The Friday addition, on the front page: a reader who never opens a chapter still finds it. */}
        <Group label="قبل السكشن" heading="أنقذني قبل السكشن">
            <p className="dv-progress-sub">صفحة واحدة لكل شابتر: أهم ٥ نقط، أشهر غلطة، وسؤالين بييجوا كتير — كلها من نص الشابتر نفسه.</p>
            <div className="dv-day-actions dv-day-actions-quiet">
                <Link className="dv-day-btn is-ghost" to="/rescue">افتح الصفحة</Link>
            </div>
        </Group>

        <div className="dv-years">
            {catalog.map((item, position) => <button
                key={item.id}
                type="button"
                className={`dv-year${Number(item.id.replace('year-', '')) === year ? ' is-active' : ''}`}
                onClick={() => setYear(Number(item.id.replace('year-', '')))}
            >{YEAR_NUM[Number(item.id.replace('year-', ''))]} · {item.label}</button>)}
            {[2, 3, 4, 5].map((n) => <button
                key={n}
                type="button"
                className={`dv-year is-future${year === n ? ' is-active' : ''}`}
                onClick={() => setYear(n)}
            >{YEAR_NUM[n]} · {YEAR_LABEL[n]}</button>)}
        </div>

        {year !== 1 && <YearPage year={year} />}
        {year === 1 && live.length === 0 && <p className="dv-empty">{readySubjects.length === 0
            ? `السنة دي لسه مفيش فيها مواد على الموقع. اللي نزل: ${catalog[0].label}.`
            : 'مفيش مواد جاهزة في السنة دي لسه.'}</p>}

        <div className="dv-intro dv-intro-below">
                {user && user.name && <span className="dv-hello">أهلاً يا {user.name}</span>}
                <span className="dv-intro-line">{yearReady > 0
                    ? `${yearLabel} طب أسنان: ${plural(yearSubjects, 'مادة واحدة', 'مادتين', 'مواد', 'مادة')} و${plural(yearReady, 'شابتر واحد', 'شابترين', 'شابتر', 'شابتر')} جاهز${yearPlanned > yearReady ? ` من ${dvNum(yearPlanned)} في اللائحة` : ''}، شرح بالإنجليزي والعربي جنبه، بمصادر مفتوحة مرخّصة وأسئلة بتعليل.`
                    : `${yearLabel} طب أسنان: ${plural(yearSubjects, 'مادة واحدة', 'مادتين', 'مواد', 'مادة')} في اللائحة${yearPlanned > 0 ? `، و${plural(yearPlanned, 'شابتر واحد', 'شابترين', 'شابتر', 'شابتر')} متوقع` : ''}، ولسه مفيش شابتر جاهز فيها. اللي جاهز للقراءة دلوقتي ${plural(homeStats.chapters, 'شابتر واحد', 'شابترين', 'شابتر', 'شابتر')} في سنة أولى.`}</span>
                        </div>

        {year !== 1 && <div className="dv-stats">
            <span className="dv-stat"><b>{dvNum(yearSubjects)}</b><span>مادة في {yearLabel}</span></span>
            <span className="dv-stat"><b>{dvNum(yearReady)}</b><span>شابتر جاهز</span></span>
            {yearReady === 0 && yearPlanned > 0 && <span className="dv-stat"><b>{dvNum(yearPlanned)}</b><span>شابتر متوقع</span></span>}
            <span className="dv-stat"><b>{dvNum(homeStats.sources)}</b><span>مصدر في المكتبة</span></span>
            <span className="dv-stat"><b>{dvNum(openBooks.length)}</b><span>كتاب في المواد</span></span>
        </div>}

        <ProgressStrip />

        {/* the rest of the library, one compact grid instead of a column of full-width blocks */}
        <div className="dv-tools">
        <Link className="dv-today-entry" to="/today">
            <span className="dv-exam-entry-h">خطة المذاكرة</span>
            <span className="dv-exam-entry-t">حدّد يوم الامتحان والساعات، والخطة تقولك شباتر النهاردة.</span>
        </Link>

        <Link className="dv-today-entry" to="/grades">
            <span className="dv-exam-entry-h">الدرجات والساعات المعتمدة</span>
            <span className="dv-exam-entry-t">كل مادة بتتحاسب إزاي: أعمال سنة وتحريري وعملي وشفوي، وسلم التقديرات، ومين مش داخل في المعدل.</span>
        </Link>
        <Link className="dv-today-entry" to="/homework">
            <span className="dv-exam-entry-h">واجب الأسبوع</span>
            <span className="dv-exam-entry-t">{dvNum(3)} شباتر و{dvNum(15)} سؤال بيتغيّروا كل سبت، وبيتصححوا في الآخر.</span>
        </Link>

        <Link className="dv-exam-entry" to="/exam">
            <span className="dv-exam-entry-h">محاكي الامتحان</span>
            <span className="dv-exam-entry-t">اختار المادة والشباتر وعدد الأسئلة والوقت، ومؤقّت بيعد وتصحيح وتحليل في الآخر.</span>
        </Link>
        <Link className="dv-exam-entry" to="/exam/all">
            <span className="dv-exam-entry-h">امتحان شامل</span>
            <span className="dv-exam-entry-t">امتحان من كل المواد مع بعض: اختار المواد وعدد الأسئلة والوقت، وكل سؤال بيرجّعك لشباتره.</span>
        </Link>

        <Link className="dv-exam-entry" to="/cards">
            <span className="dv-exam-entry-h">كروت المراجعة</span>
            <span className="dv-exam-entry-t">المصطلح قدام والتعريف ورا، وتلات أزرار تحدّد الكارت يرجع إمتى.</span>
        </Link>
        <Link className="dv-exam-entry dv-books-entry" to="/books">
            <span className="dv-exam-entry-h">الكتب</span>
            <span className="dv-exam-entry-t">{dvNum(openBooks.length)} كتاب على الرف، تنزيل PDF من موقع الناشر مباشرة.</span>
        </Link>
        </div>

        <div className="dv-clinical">
            <span className="dv-clinical-h">المواد السريرية</span>
            <span className="dv-clinical-sub">قريبًا: ملخصات من إعدادي</span>
        </div>

        <div className="dv-legend">
            <span><i className="dv-legend-dot" />شرح كامل بالإنجليزي والعربي جنبه</span>
            <span><i className="dv-legend-dot" />صور بمفاتيح مرقّمة</span>
            <span><i className="dv-legend-dot" />أسئلة ومصادر لكل شابتر</span>
        </div>
        <div className="dv-credits">
            <span className="dv-credits-lead">صور المواد من Wikimedia Commons برخص مفتوحة.</span>
            <span className="dv-credits-names">صورة الغلاف: Warren Lieuallen (CC BY 4.0) · Otávio Astor Vaz Costa (CC BY 4.0) · Didier Descouens (CC BY-SA 4.0) · Lothar Schermelleh (CC BY-SA 3.0) · Tweenk (CC BY 3.0) · Rodw (CC BY-SA 4.0) · الجمعية العامة للأمم المتحدة (CC0) · Taufan prasetyo (CC BY-SA 4.0) · صورة الممر من أرشيف عام</span>
        </div>
    </>;
}

function SubjectPage({ indexKey }: { indexKey: string }) {
    const index = subjectIndexes[indexKey];
    if (!index) return null;
    return <>
        <ChapterSearch />
        <div className="dv-chapter-head dv-plain">
            <h1 className="dv-chapter-title">{index.en}</h1>
            <span className="dv-chapter-sub">{index.ar}</span>
        </div>
        <Callout title="محتويات الكتاب المصدري" tone="note">
            <Paragraph>دي أسماء فصول الكتاب اللي المادة متبنية عليه، بترتيبها في ملف المادة. الشباتر المشروحة اللي بتذاكرها من هنا ليها صفحة تانية، واللينك تحتها.</Paragraph>
            {index.note && <Paragraph>{index.note}</Paragraph>}
            <Paragraph><Link className="dv-index-link" to={`/${index.key}`}>افتح شباتر {index.ar} المشروحة</Link></Paragraph>
        </Callout>
        {shelfOf(index.key) && <Group label="الكتب" heading="الكتب">
            <BooksShelf shelfKey={index.key} />
        </Group>}
        {index.groups.map((group, groupIndex) => <Group key={groupIndex} label={group.label ?? 'الفصول'} heading>
            <div className="dv-list">
                {(() => {
                    /* The number beside a chapter is the book's own number, read from the id:
                       numbering by position called the book's chapter 7 «5.» in chemistry. */
                    let previous = 0;
                    return group.chapters.map((chapter, chapterIndex) => {
                        const found = /ch(\d+)$/.exec(chapter.id);
                        const number = found ? Number(found[1]) : chapterIndex + 1;
                        const gap = previous > 0 && number > previous + 1 ? { from: previous + 1, to: number - 1 } : null;
                        previous = number;
                        return <React.Fragment key={chapter.id}>
                            {gap && <p className="dv-index-gap">{gap.from === gap.to ? `شابتر ${dvNum(gap.from)} لسه بيتكتب` : `شباتر ${dvNum(gap.from)}–${dvNum(gap.to)} لسه بتتكتب`}</p>}
                            <Item
                                name={`${dvNum(number)}. ${chapter.en}`}
                                detail={`${chapter.ar} · ${chapter.detail}`}
                                tags={chapter.state === 'incomplete' ? ['الفصل لسه بيتكتب'] : undefined}
                            />
                        </React.Fragment>;
                    });
                })()}
            </div>
        </Group>)}
        <Caption>العناوين من فهرس المقرر، والترجمة العربية للتوضيح بس.</Caption>
    </>;
}

type NightSheet = { title_ar: string; title_en: string; points: string[]; numbers: string[]; traps: string[]; final_line?: string; chapter_number: number };
type BankQuestion = {
    stem: string; options: string[]; answer_index: number; answer_text?: string; explanation: string;
    /* The same question in English, shown first with the Arabic kept under it. */
    stemEn?: string; optionsEn?: string[]; explanationEn?: string;
};
type BankEssay = { q: string; a: string; qEn?: string; aEn?: string };
type BankChapter = { title_ar: string; title_en: string; chapter_number: number; mcq: BankQuestion[]; essays?: BankEssay[] };
type GlossTerm = { ar: string; en: string; definition: string; chapters: number[]; aliases?: string[] };

const sortChapters = <T extends { chapter_number: number }>(map: Record<string, T>) => Object.entries(map).sort((a, b) => a[1].chapter_number - b[1].chapter_number);
/* ---- ليلة الامتحان: one sheet per chapter, on its own page ---- */
function NightSheets({ source = 'histology', rows: rowsProp, subjectAr = 'هيستولوجي' }: { source?: string; rows?: [string, NightSheet][]; subjectAr?: string }) {
    const [fetched, setFetched] = useState<[string, NightSheet][] | null>(null);
    useEffect(() => {
        if (rowsProp) return undefined;
        let live = true;
        void loadNightRows(source).then((rows) => { if (live) setFetched(rows as unknown as [string, NightSheet][]); });
        return () => { live = false; };
    }, [source, rowsProp]);
    const rows = rowsProp ?? fetched;
    if (!rows) return <p className="dv-loading-note">بيجهّز الورقة…</p>;
    return <NightSheetBody rows={rows} subjectAr={subjectAr} source={source} />;
}

function NightSheetBody({ rows, subjectAr, source = 'histology' }: { rows: [string, NightSheet][]; subjectAr: string; source?: string }) {
    const [arabic, setArabic] = useSheetLang();
    const [enReady, setEnReady] = useState(false);
    useEffect(() => {
        if (arabic) return undefined;
        let live = true;
        void Promise.all(rows.map(([id]) => loadEnglishChapter(source, id).catch(() => undefined)))
            .then(() => { if (live) setEnReady(true); });
        return () => { live = false; };
    }, [arabic, rows, source]);
    const englishPoints = (id: string): string[] => {
        const entry = EN[id] as { sections?: { blocks?: { type?: string; branches?: { items?: { en?: string }[] }[] }[] }[] } | undefined;
        return (entry?.sections ?? []).flatMap((section) => (section.blocks ?? [])
            .filter((block) => block.type === 'mindmap')
            .flatMap((block) => (block.branches ?? []).flatMap((branch) => (branch.items ?? []).map((item) => item.en ?? '').filter(Boolean))));
    };
    const t = (arText: string, enText: string) => (arabic ? arText : enText);
    if (rows.length === 0) return <MissingState title="الحتة دي لسه بتتكمل" line="ورقة ليلة الامتحان مش منزّلة للمادة دي لسه." />;
    return <div className="dv-extra">
        <h1 className="dv-extra-h">{t('ليلة الامتحان', 'Exam night')}</h1>
        <p className="dv-extra-note">{t(`${subjectAr} · ${arDigits(rows.length)} شابتر في ورقة واحدة: النقط اللي بتتقال${rows.some(([, sheet]) => sheet.numbers.length > 0) ? '، الأرقام اللي تتحفظ' : ''}، والأخطاء اللي بتتكرر. دوس على الشابتر يفتح.`,
            `${dvNum(rows.length)} chapters on one sheet: the points that get said${rows.some(([, sheet]) => sheet.numbers.length > 0) ? ', the numbers worth memorising' : ''}, and the mistakes that repeat. Tap a chapter to open it.`)}</p>
        <SheetLangChip arabic={arabic} onToggle={() => setArabic(!arabic)} />
        {rows.map(([id, sheet]) => <details className="dv-extra-card" key={id}>
            <summary className="dv-extra-sum">
                <span className="dv-extra-n">{arDigits(sheet.chapter_number)}</span>
                <span className="dv-extra-t">{arabic ? sheet.title_ar : (sheet.title_en || sheet.title_ar)}</span>
            </summary>
            <h4 className="dv-extra-sub">{t('النقط', 'The points')}</h4>
            {arabic
                ? <ul className="dv-extra-list">{sheet.points.map((point, index) => <li key={index}>{point}</li>)}</ul>
                : enReady
                    ? (englishPoints(id).length > 0
                        ? <ul className="dv-extra-list" dir="ltr">{englishPoints(id).map((point, index) => <li key={index}>{point}</li>)}</ul>
                        /* A sheet with no English mind map keeps its Arabic points: nothing disappears
                           from a sheet because it was written in one language only. */
                        : <ul className="dv-extra-list" dir="rtl">{sheet.points.map((point, index) => <li key={index}>{point}</li>)}</ul>)
                    : <p className="dv-loading-note">Preparing the English sheet…</p>}
            {sheet.numbers.length > 0 && <>
                <h4 className="dv-extra-sub">{t('أرقام لازم تحفظها', 'Numbers worth memorising')}</h4>
                <ul className="dv-extra-list">{sheet.numbers.map((item, index) => <li key={index}>{item}</li>)}</ul>
            </>}
            {sheet.traps.length > 0 && <>
                <h4 className="dv-extra-sub">{t('أخطاء بتتكرر', 'Mistakes that repeat')}</h4>
                <ul className="dv-extra-list is-trap">{sheet.traps.map((item, index) => <li key={index}>{item}</li>)}</ul>
            </>}
            {sheet.final_line && <p className="dv-extra-final" dir="rtl">{sheet.final_line}</p>}
        </details>)}
    </div>;
}

/* ---- بنك الأسئلة: answer and explanation open on tap, never printed under the question ---- */
function QuestionBank({ source = 'histology', rows: rowsProp, subjectAr = 'هيستولوجي' }: { source?: string; rows?: [string, BankChapter][]; subjectAr?: string }) {
    const [fetched, setFetched] = useState<[string, BankChapter][] | null>(null);
    useEffect(() => {
        if (rowsProp) return undefined;
        let live = true;
        void loadBankRows(source).then((rows) => { if (live) setFetched(rows as unknown as [string, BankChapter][]); });
        return () => { live = false; };
    }, [source, rowsProp]);
    const rows = rowsProp ?? fetched;
    if (!rows) return <p className="dv-loading-note">بيجهّز بنك الأسئلة…</p>;
    return <BankBody rows={rows} subjectAr={subjectAr} />;
}

function BankBody({ rows, subjectAr }: { rows: [string, BankChapter][]; subjectAr: string }) {
    const [arabic, setArabic] = useSheetLang();
    const t = (arText: string, enText: string) => (arabic ? arText : enText);
    if (rows.length === 0) return <MissingState title="الحتة دي لسه بتتكمل" line="بنك الأسئلة مش منزّل للمادة دي لسه." />;
    const total = rows.reduce((sum, [, chapter]) => sum + chapter.mcq.length, 0);
    const essays = rows.reduce((sum, [, chapter]) => sum + (chapter.essays?.length ?? 0), 0);
    return <div className="dv-extra">
        <h1 className="dv-extra-h">{t('بنك الأسئلة', 'Question bank')}</h1>
        {/* A student revising on paper had no way to get these questions off the screen, so the
            bank carries its own print. The answers sit behind «الإجابة» and stay off the paper,
            which is what a question sheet is for. */}
        <div className="dv-bank-print">
            <PrintButton />
            <span className="dv-bank-print-note">{t('الأسئلة بتطبع، والإجابة والتعليل مطويين تحت كل سؤال ومش بيطلعوا في الورق.', 'The questions print; the answer and its explanation stay folded under each question and do not print.')}</span>
        </div>
        <p className="dv-extra-note">{t(`${subjectAr} · ${arDigits(total)} سؤال اختيار من متعدد و${arDigits(essays)} سؤال مقالي، مجموعين على شابتراتهم. الإجابة والتعليل تحت زرار «الإجابة».`,
            `${dvNum(total)} multiple-choice questions and ${dvNum(essays)} essay questions, gathered on their chapters. The answer and its explanation sit under the answer button.`)}</p>
        <SheetLangChip arabic={arabic} onToggle={() => setArabic(!arabic)} />
        {rows.map(([id, chapter]) => <section className="dv-extra-card is-open" key={id}>
            <h2 className="dv-extra-chapter"><span className="dv-extra-n">{arabic ? arDigits(chapter.chapter_number) : dvNum(chapter.chapter_number)}</span> {arabic ? chapter.title_ar : (chapter.title_en || chapter.title_ar)}</h2>
            {chapter.mcq.map((item, index) => <div className="dv-bank-q" key={index}>
                <p className="dv-bank-stem" dir={arabic ? undefined : 'ltr'}>{dvNum(index + 1)}. {arabic ? item.stem : (item.stemEn || item.stem)}</p>
                <ol className="dv-bank-options">{item.options.map((option, at) => <li key={at} dir={arabic ? undefined : 'ltr'}>
                    {arabic ? option : (item.optionsEn?.[at] || option)}
                </li>)}</ol>
                <details className="dv-bank-answer">
                    <summary>{t('الإجابة', 'Answer')}</summary>
                    <p className="dv-bank-right" dir={arabic ? undefined : 'ltr'}>{arabic ? (item.answer_text ?? item.options[item.answer_index]) : (item.optionsEn?.[item.answer_index] || item.answer_text || item.options[item.answer_index])}</p>
                    <p className="dv-bank-why" dir={arabic ? undefined : 'ltr'}>{arabic ? item.explanation : (item.explanationEn || item.explanation)}</p>
                    {item.source && (arabic || item.source.quoteEn) && <p className="dv-bank-src" dir={arabic ? undefined : 'ltr'}>{t('المصدر', 'Source')}: {item.source.section === null || item.source.section === undefined ? '' : `${t('القسم', 'section')} ${arDigits(item.source.section + 1)} — `}«{arabic ? item.source.quote : item.source.quoteEn}»</p>}
                </details>
            </div>)}
            {(chapter.essays?.length ?? 0) > 0 && <>
                <h3 className="dv-extra-sub">{t('أسئلة مقالية', 'Essay questions')}</h3>
                {chapter.essays!.map((essay, index) => <div className="dv-bank-q" key={`e-${index}`}>
                    <p className="dv-bank-stem" dir={arabic ? undefined : 'ltr'}>{arabic ? essay.q : (essay.qEn || essay.q)}</p>
                    <details className="dv-bank-answer">
                        <summary>{t('الإجابة', 'Answer')}</summary>
                        <p className="dv-bank-why" dir={arabic ? undefined : 'ltr'}>{arabic ? essay.a : (essay.aEn || essay.a)}</p>
                    </details>
                </div>)}
            </>}
        </section>)}
    </div>;
}

/* ---- المسرد: one alphabetical list for the subject ---- */
/* A Latin query is matched as a whole word, so «pH» finds pH and not sphincter; an Arabic one
   keeps the substring rule, because Arabic attaches prefixes and suffixes to the same word.
   A colloquial name the student uses («وجع السنان») is read as the library's own term.
   The hub search and each subject's glossary answer with these same two rules. */
const glossWordMatch = (hay: string, n: string) => {
    const safe = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^\\p{L}\\p{N}])${safe}($|[^\\p{L}\\p{N}])`, 'u').test(hay);
};

/* Sheet pages (glossary, question bank, exam night) follow the same choice as the chapter and
   the subject page: English first («بس الإنجليزي رئيسي», 25 Dec), the Arabic one tap away, and
   the visitor's pick kept under the same key. */
function useSheetLang(): [boolean, (arabic: boolean) => void] {
    const [arabic, setArabic] = useState(() => readLangPref());
    const set = (next: boolean) => { writeLangPref(next); setArabic(next); };
    return [arabic, set];
}

function SheetLangChip({ arabic, onToggle }: { arabic: boolean; onToggle: () => void }) {
    return <p><button
        type="button"
        className="dv-secbar-chip dv-lang-chip"
        aria-pressed={arabic}
        onClick={onToggle}
    >{arabic ? 'اقرأ بالإنجليزي' : 'اقرأ بالعربي'}</button></p>;
}

function GlossaryHub() {
    /* «/glossary» is the address people type for the glossary. Each subject keeps its own page at
       «/<subject>/glossary»; this one is the door to them: a search that answers in every subject
       at once, the number of terms each one carries, and the list itself. */
    const keys = Object.keys(subjectChapterLists);
    const [query, setQuery] = useState('');
    const [all, setAll] = useState<Record<string, GlossTerm[]> | null>(null);
    const [loading, setLoading] = useState(false);
    const needle = normalise(query.trim());
    useEffect(() => {
        if (needle.length < 2 || all) return;
        let alive = true;
        setLoading(true);
        void Promise.all(keys.map((key) => loadGlossTerms(key)
            .then((rows) => [key, rows as unknown as GlossTerm[]] as const)
            .catch(() => [key, [] as GlossTerm[]] as const)))
            .then((pairs) => { if (alive) { setAll(Object.fromEntries(pairs)); setLoading(false); } });
        return () => { alive = false; };
    }, [needle, all, keys.length]);
    const hits = (() => {
        if (!all || needle.length < 2) return [];
        const out: { key: string; term: GlossTerm }[] = [];
        const latinNeedle = /[a-zα-ω]/i.test(needle) && !/[\u0600-\u06FF]/.test(needle);
        const spoken = normalise(GLOSS_VERNACULAR[needle] || '');
        for (const key of keys) {
            for (const term of all[key] ?? []) {
                const hay = normalise(`${term.ar} ${term.en} ${(term.aliases || []).join(' ')}`);
                const hit = latinNeedle ? glossWordMatch(hay, needle) : (hay.includes(needle) || (spoken.length > 0 && hay.includes(spoken)));
                if (hit) out.push({ key, term });
                if (out.length >= 40) return out;
            }
        }
        return out;
    })();
    const total = Object.values(glossaryCounts).reduce((sum, n) => sum + n, 0);
    const [arabic, setArabic] = useSheetLang();
    const t = (arText: string, enText: string) => (arabic ? arText : enText);
    return <>
        <Header
            title={t('المسرد', 'Glossary')}
            fact={t(`${dvNum(total)} مصطلح في ${plural(keys.length, 'مادة واحدة', 'مادتين', 'مواد', 'مادة')}، عربي وإنجليزي`,
                `${dvNum(total)} terms across ${dvNum(keys.length)} subjects, Arabic with the English`)}
            intro={t('اكتب المصطلح بالعربي أو بالإنجليزي، أو اختار المادة.', 'Type the term in Arabic or English, or pick a subject.')}
        />
        <SheetLangChip arabic={arabic} onToggle={() => setArabic(!arabic)} />
        <div className="dv-prose">
            <input
                className="dv-hub-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('ابحث عن مصطلح في كل المواد', 'Search for a term in every subject')}
                aria-label={t('ابحث في المسرد', 'Search the glossary')}
            />
            {needle.length >= 2 && <div className="dv-hub-hits">
                {loading && <p className="dv-loading-note">{t('بيدوّر في المسارد…', 'Searching the glossaries…')}</p>}
                {!loading && hits.length === 0 && <p className="dv-hub-none">{t('مفيش مصطلح بالاسم ده في المسارد.', 'No term by that name in the glossaries.')}</p>}
                {hits.map(({ key, term }) => <Link key={`${key}-${term.en}`} className="dv-hub-hit" to={`/${key}/glossary?q=${encodeURIComponent(term.en || term.ar)}`}>
                    <b>{arabic ? term.ar : term.en}</b>
                    <small dir={arabic ? 'rtl' : 'ltr'}>{arabic ? (subjectOf(key)?.subject.ar ?? key) : (subjectOf(key)?.subject.en ?? key)}</small>
                </Link>)}
            </div>}
            <ul>
                {keys.map((key) => {
                    const subject = subjectOf(key)?.subject;
                    const arName = <span className="dv-gloss-hub-ar">{subject?.ar ?? key}</span>;
                    const enName = <span className="dv-gloss-hub-en" dir="ltr">{subject?.en ?? key}</span>;
                    return <li key={key}><Link className="dv-gloss-hub-link" to={`/${key}/glossary`}>{arabic ? arName : enName}<span className="dv-gloss-hub-count">{dvNum(glossaryCounts[key] ?? 0)}</span></Link></li>;
                })}
            </ul>
        </div>
    </>;
}

function Glossary({ source = 'histology', terms: termsProp, subjectAr = 'هيستولوجي' }: { source?: string; terms?: GlossTerm[]; subjectAr?: string }) {
    const [fetched, setFetched] = useState<GlossTerm[] | null>(null);
    useEffect(() => {
        if (termsProp) return undefined;
        let live = true;
        void loadGlossTerms(source).then((terms) => { if (live) setFetched(terms as unknown as GlossTerm[]); }).catch(() => { if (live) setFetched([] as unknown as GlossTerm[]); });
        return () => { live = false; };
    }, [source, termsProp]);
    const terms = termsProp ?? fetched;
    if (!terms) return <p className="dv-loading-note">بيجهّز المسرد…</p>;
    return <GlossaryBody terms={terms} subjectAr={subjectAr} subjectKey={source} />;
}

function GlossaryBody({ terms, subjectAr, subjectKey }: { terms: GlossTerm[]; subjectAr: string; subjectKey: string }) {
    /* A search hit links here with ?q=, so the reader lands on that entry instead of on eight
       hundred rows. Typing in the box then takes over. */
    const location = useLocation();
    const seed = new URLSearchParams(location.search).get('q') ?? '';
    const [query, setQuery] = useState(seed);
    const [arabic, setArabic] = useSheetLang();
    const t = (arText: string, enText: string) => (arabic ? arText : enText);
    useEffect(() => { setQuery(new URLSearchParams(location.search).get('q') ?? ''); }, [location.search]);
    if (terms.length === 0) return <MissingState title="الحتة دي لسه بتتكمل" line="المسرد مش منزّل للمادة دي لسه." />;
    /* The glossary runs to hundreds of terms on one page, so it answers as he types: the Arabic
       name, the Latin one, and «المينا» for «مينا» because the article is dropped on both sides. */
    const bare = (value: string) => normalise(value).replace(/(^|\s)ال/g, '$1');
    /* A term the chapters name but never explain has no definition; the note says how many do. */
    const defined = terms.filter((term) => (term.definition || '').trim().length > 0).length;
    const needle = bare(query);
    /* A Latin query is matched as a whole word, so «pH» finds pH and not sphincter; an Arabic one
       keeps the substring rule, because Arabic attaches prefixes and suffixes to the same word.
       A colloquial name the student uses («وجع السنان») is read as the library's own term. */
    const VERNACULAR: Record<string, string> = {
        'وجع السنان': 'أسنان', 'وجع الضرس': 'أسنان', 'الم السنان': 'أسنان', 'الم الأسنان': 'أسنان',
        'تسوس': 'تسوس', 'ضرس العقل': 'ضرس العقل', 'لثه': 'لثه', 'جير': 'جير', 'سنان': 'أسنان',
    };
    const latin = /[a-zα-ω]/i.test(needle) && !/[\u0600-\u06FF]/.test(needle);
    const wordMatch = (hay: string, n: string) => new RegExp(`(^|[^\\p{L}\\p{N}])${n.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&')}($|[^\\p{L}\\p{N}])`, 'u').test(hay);
    const headOf = (term: GlossTerm) => bare(`${term.ar} ${term.en} ${(term.aliases || []).join(' ')} ${((term as { syn?: string[] }).syn || []).join(' ')}`);
    const hayOf = (term: GlossTerm) => `${headOf(term)} ${bare(term.definition || '')}`;
    const alt = VERNACULAR[needle] || '';
    const hits = (term: GlossTerm) => {
        const head = headOf(term);
        const hay = hayOf(term);
        if (latin) return wordMatch(head, needle) || wordMatch(hay, needle);
        return hay.includes(needle) || (alt.length > 0 && hay.includes(bare(alt)));
    };
    /* The English view reads A-Z by the English term; the Arabic view keeps the glossary's own
       order, which follows the Arabic alphabet. */
    const ordered = arabic ? terms : [...terms].sort((a, b) => (a.en || a.ar).localeCompare(b.en || b.ar, 'en'));
    const matched = needle.length === 0 ? ordered : ordered.filter(hits);
    /* The term itself comes before a term that only mentions it in its definition. */
    const shown = needle.length === 0 ? matched : [...matched].sort((a, b) => {
        const rank = (term: GlossTerm) => {
            const head = headOf(term);
            const strong = latin ? wordMatch(head, needle) : head.includes(needle) || (alt.length > 0 && head.includes(bare(alt)));
            return strong ? 0 : 1;
        };
        return rank(a) - rank(b);
    });
    return <div className="dv-extra">
        <h1 className="dv-extra-h">{t('المسرد', 'Glossary')}</h1>
        <p className="dv-extra-note">{arabic
            ? `${subjectAr} · ${arDigits(terms.length)} مصطلح، بالعربي وجنبه اللاتيني أو الإنجليزي${defined === terms.length ? ' وتعريفه' : `، و${arDigits(defined)} منهم بتعريف من نص الشابتر`}، وكل مصطلح مربوط بالشابتر اللي جاي منه.`
            : `${subjectOf(subjectKey)?.subject.en ?? subjectKey} · ${dvNum(terms.length)} terms in English; the Arabic names are behind the translation button${defined === terms.length ? ' and a definition' : `, ${dvNum(defined)} of them with a definition from the chapter`}, each one linked to the chapter it comes from.`}</p>
        <SheetLangChip arabic={arabic} onToggle={() => setArabic(!arabic)} />
        <div className="dv-search">
            <input
                className="dv-search-input"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('دوّر على مصطلح بالعربي أو بالإنجليزي', 'Search a term in Arabic or English')}
                aria-label={t('ابحث في المسرد', 'Search the glossary')}
                autoComplete="off"
            />
        </div>
        {needle.length > 0 && <p className="dv-gloss-count">
            {shown.length === 0 ? t('مفيش مصطلح بالاسم ده في المسرد', 'No term by that name in the glossary') : t(`${arDigits(shown.length)} من ${arDigits(terms.length)} مصطلح`, `${dvNum(shown.length)} of ${dvNum(terms.length)} terms`)}
        </p>}
        {shown.map((term, index) => {
            const hasAr = (term.ar || '').trim().length > 0;
            const hasEn = (term.en || '').trim().length > 0;
            const arTerm = hasAr ? <span className="dv-gloss-ar">{term.ar}</span> : null;
            const enTerm = hasEn ? <span className="dv-gloss-en" dir="ltr">{term.en}</span> : null;
            const arDef = (term.definition || '').trim().length > 0 ? <p className="dv-gloss-def">{bidiNode(term.definition, `gd${index}`)}</p> : null;
            const enDef = (term.definitionEn || '').trim().length > 0 ? <p className="dv-gloss-def" dir="ltr">{bidiNode(term.definitionEn, `gde${index}`)}</p> : null;
            return <div className="dv-gloss-row" key={index}>
                {/* English first, and the Arabic stands in wherever the English is missing, so a
                    term never shows an empty head or an empty definition. */}
                <p className="dv-gloss-head">{arabic ? arTerm : (enTerm ?? arTerm)}</p>
                {arabic && (term.aliases || []).length > 0 && <p className="dv-gloss-alias">ويُسمى كمان: {(term.aliases || []).join(' · ')}</p>}
                {arabic ? arDef : (enDef ?? arDef)}
                <p className="dv-gloss-ch">{(term.chapters || []).map((number, position) => <span key={number}>{position > 0 ? ' · ' : null}<Link to={`/${subjectKey}/${subjectKey}-ch${String(number).padStart(2, '0')}`}>{t(`شابتر ${arDigits(number)}`, `Chapter ${dvNum(number)}`)}</Link></span>)}</p>
            </div>;
        })}
    </div>;
}

function Histology() {
    return <SubjectHome subjectKey="histology" list={histologyList} extras={[
        { to: '/histology/night', ar: 'ليلة الامتحان', note: 'ورقة لكل شابتر: النقط والأرقام والأخطاء' },
        { to: '/histology/bank', ar: 'بنك الأسئلة', note: 'أسئلة زيادة على كل شابتر، بالإجابة والتعليل' },
        { to: '/histology/glossary', ar: 'المسرد', note: 'كل مصطلحات المادة في لستة واحدة' },
    ]} />;
}

/* ---- a chapter's spoken summary: nothing renders until a real file exists ---- */
function ChapterAudio({ audio, en = false }: { audio: { src: string; seconds?: number; title?: string }; en?: boolean }) {
    const ref = React.useRef<HTMLAudioElement | null>(null);
    const [playing, setPlaying] = React.useState(false);
    const [position, setPosition] = React.useState(0);
    const [length, setLength] = React.useState(audio.seconds ?? 0);

    const toggle = () => {
        const element = ref.current;
        if (!element) return;
        if (playing) { element.pause(); setPlaying(false); return; }
        void element.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    };

    const clock = (value: number) => {
        if (!Number.isFinite(value) || value <= 0) return '0:00';
        const minutes = Math.floor(value / 60);
        const seconds = Math.floor(value % 60);
        return arDigits(`${minutes}:${String(seconds).padStart(2, '0')}`);
    };

    /* «دقيقة و48 ثانية» reads better than 1:48 under the button */
    const spoken = (value: number) => {
        const total = Math.max(0, Math.round(value || audio.seconds || 0));
        const minutes = Math.floor(total / 60);
        const seconds = total % 60;
        const minutePart = minutes === 0 ? '' : minutes === 1 ? 'دقيقة' : minutes === 2 ? 'دقيقتين' : `${arDigits(minutes)} دقايق`;
        const secondPart = seconds === 0 ? '' : seconds === 1 ? 'ثانية' : seconds === 2 ? 'ثانيتين' : `${arDigits(seconds)} ثانية`;
        if (minutePart && secondPart) return `${minutePart} و${secondPart}`;
        return minutePart || secondPart || 'دقيقة واحدة';
    };

    return <div className="dv-audio-row">
        <audio
            ref={ref}
            src={audio.src}
            preload="none"
            onLoadedMetadata={(event) => setLength(event.currentTarget.duration || audio.seconds || 0)}
            onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
            onEnded={() => { setPlaying(false); setPosition(0); }}
        />
        <button type="button" className="dv-audio-btn" onClick={toggle} aria-label={playing ? 'وقّف الملخص' : 'شغّل الملخص'}>
            {playing ? <span className="dv-audio-pause" aria-hidden="true" /> : <span className="dv-audio-play" aria-hidden="true" />}
        </button>
        <span className="dv-audio-text">
            <span className="dv-audio-h">{en ? 'Audio summary of the chapter' : 'ملخص صوتي للشابتر'}</span>
            <span className="dv-audio-t">{playing ? <><bdi dir="ltr">{clock(position)}</bdi> من <bdi dir="ltr">{clock(length)}</bdi></> : <bdi>{spoken(length)}</bdi>}</span>
        </span>
    </div>;
}

/* ---- مذاكرة النهاردة: three chapters a day, picked from what is still unread ---- */
/* ---- exam simulator: the student picks the chapters, the number and the clock ------- */
const EXAM_RUN_KEY = 'dv-exam-run.v1';
const EXAM_COUNT = 20;
const EXAM_COUNTS = [10, 20, 30, 40, 60];
/* 0 is «بدون وقت». */
const EXAM_MINUTES = [0, 5, 10, 15, 20, 30, 45];

const examClock = (seconds: number): string => {
    const safe = Math.max(0, Math.round(seconds));
    return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
};

const examPercent = (ok: number, total: number): number => (total > 0 ? Math.round((ok * 100) / total) : 0);

/** What a question asks for, in the student's words: the chapter's own MCQ, or one of the
    picture questions built from the chapter's key and labels. */
const examKind = (item: ExamQuestion): string => {
    if (item.kind !== 'figure') return 'من الشابتر';
    if (item.variant === 'function') return 'صورة ونص الشابتر';
    if (item.variant === 'pointer') return 'على الصورة · أرقام';
    return 'على الصورة';
};

/* Where the app lives: '' on a normal host, the file slug when the app runs inside the File host. */
const PRINT_BASE = (() => {
    try {
        const start = (window as unknown as { dvHost?: { initialRoute?: string } }).dvHost?.initialRoute ?? '/';
        const clean = start.split('?')[0].split('#')[0];
        const hit = clean.match(/^(.*?)\/(?:print|exam|books|about|sources|today|histology|anatomy|biology|physiology|biochemistry|hospital-management|human-rights|quality-in-dentistry|english)(?:\/|$)/);
        if (hit) return hit[1];
        return clean === '/' ? '' : clean.replace(/\/$/, '');
    } catch {
        return '';
    }
})();

/* The review links back to the chapter a question came from, by its English title. */
function chapterName(subjectKey: string, chapterId: string): string {
    const entry = (subjectChapterLists[subjectKey] ?? []).find((item) => item.id === chapterId);
    return entry ? `ارجع للشابتر: ${entry.en}` : 'ارجع للشابتر';
}

const chapterLabel = (subjectKey: string, chapterId: string): string =>
    (subjectChapterLists[subjectKey] ?? []).find((item) => item.id === chapterId)?.en ?? chapterId;

/* ---- the eight ready papers: fixed questions, each with the answer the paper carries -----
   Nothing here is drawn or shuffled. Every question keeps the chapter it was written against,
   so the reader can go back to the chapter that answers it. */
type PaperEssay = { chapter: string; question: string; questionEn?: string; answer: string; answerEn?: string };
type PaperMcq = { chapter: string; stem: string; stemEn?: string; options: string[]; optionsEn?: string[]; answer: string };
type Paper = { key: string; subject: string; title: string; essays: PaperEssay[]; mcq: PaperMcq[] };

function ExamPapers() {
    const [arabic, setArabic] = useSiteLanguage();
    const chip = <p><button type="button" className="dv-secbar-chip dv-lang-chip" aria-pressed={arabic} onClick={() => setArabic(!arabic)}>{arabic ? 'اقرأ بالإنجليزي' : 'اقرأ بالعربي'}</button></p>;
    const [openKey, setOpenKey] = useState('');
    const [papers, setPapers] = useState<Paper[] | null>(null);
    const [shown, setShown] = useState<number[]>([]);
    const [picked, setPicked] = useState<Record<number, string>>({});
    useEffect(() => {
        let alive = true;
        import('./content/exam-papers.json')
            .then((mod) => { if (alive) setPapers(((mod as { default?: unknown }).default ?? mod) as Paper[]); })
            .catch(() => { if (alive) setPapers([]); });
        return () => { alive = false; };
    }, []);
    useEffect(() => { setShown([]); setPicked({}); }, [openKey]);

    if (papers === null) return <p className="dv-exam-lead">Preparing the papers…</p>;
    /* A paper's label is its subject's name. Three papers carried a leftover number in their title
       ("Anatomy 1") from the days when a subject had two papers; the number belongs to the key, not
       to the label, so a title that is only "<subject> <number>" is shown as the subject. */
    const paperLabel = (item: Paper) => {
        const name = subjectOf(item.subject)?.subject.en ?? '';
        const numbered = item.title.match(/^(.*?)\s+\d+$/);
        return numbered && name && numbered[1] === name ? name : item.title;
    };

    const paper = papers.find((item) => item.key === openKey);
    if (!paper) {
        return <>
            <div className="dv-chapter-head dv-plain">
                <h1 className="dv-chapter-title">{arabic ? 'أوراق الامتحان' : 'Exam papers'}</h1>
                <span className="dv-chapter-sub">{arabic ? plural(papers.length, 'ورقة واحدة جاهزة', 'ورقتين جاهزتين', 'أوراق جاهزة', 'ورقة جاهزة') : `${dvNum(papers.length)} ready papers`}</span>
            </div>
            {chip}
            <p className="dv-exam-lead">{arabic ? 'كل ورقة عشرين سؤالًا مقاليًا بإجابتها وعشرين سؤال اختيار من متعدد، والأسئلة ثابتة بترتيبها، وكل سؤال مكتوب جنبه الشابتر اللي بيجاوب عليه.' : 'Each paper has twenty essay questions with their answers and twenty multiple-choice questions, in a fixed order, each one naming the chapter that answers it.'}</p>
            <div className="dv-exam-subjects">
                {papers.map((item) => <button key={item.key} type="button" className="dv-exam-subject" onClick={() => setOpenKey(item.key)}>
                    <span className="dv-exam-subject-h">{paperLabel(item)}</span>
                    <span className="dv-exam-subject-t">{arabic ? `${plural(item.essays.length, 'سؤال مقالي واحد', 'سؤالين مقاليين', 'أسئلة مقالية', 'سؤال مقالي')} و${plural(item.mcq.length, 'سؤال اختيار واحد', 'سؤالين اختيار', 'أسئلة اختيار', 'سؤال اختيار')}` : `${dvNum(item.essays.length)} essay questions and ${dvNum(item.mcq.length)} multiple-choice`}</span>
                </button>)}
            </div>
        </>;
    }

    const subject = subjectOf(paper.subject)?.subject;
    return <>
        <div className="dv-chapter-head dv-plain">
            <h1 className="dv-chapter-title">{paperLabel(paper)}</h1>
            <span className="dv-chapter-sub">{subject ? (arabic ? subject.ar : subject.en) : paper.subject}</span>
        </div>
        {chip}
        <p className="dv-exam-lead"><button type="button" className="dv-index-link" onClick={() => setOpenKey('')}>{arabic ? 'كل الأوراق' : 'All papers'}</button></p>

        <section className="dv-sim-block">
            <h2 className="dv-sim-h">{arabic ? 'أسئلة مقالية' : 'Essay questions'}</h2>
            <p className="dv-sim-t">{arabic ? 'جاوب الأول وبعدين افتح الإجابة.' : 'Answer first, then open the answer.'}</p>
            <ol className="dv-paper-list">
                {paper.essays.map((item, index) => <li key={index} className="dv-paper-q">
                    <p className="dv-paper-stem" dir={arabic ? undefined : 'ltr'}>{arabic ? item.question : (item.questionEn || item.question)}</p>
                    <p className="dv-paper-ch">{item.chapter}</p>
                    {shown.includes(index)
                        ? <p className="dv-paper-answer" dir={arabic ? undefined : 'ltr'}>{arabic ? item.answer : (item.answerEn || item.answer)}</p>
                        : <button type="button" className="dv-sim-chip" onClick={() => setShown((old) => [...old, index])}>{arabic ? 'الإجابة' : 'Answer'}</button>}
                </li>)}
            </ol>
        </section>

        <section className="dv-sim-block">
            <h2 className="dv-sim-h">{arabic ? 'اختيار من متعدد' : 'Multiple choice'}</h2>
            <p className="dv-sim-t">{arabic ? 'اختار إجابة، والصحيح بيتعلّم لوحده.' : 'Pick an answer; the correct one marks itself.'}</p>
            <ol className="dv-paper-list">
                {paper.mcq.map((item, index) => <li key={index} className="dv-paper-q">
                    <p className="dv-paper-stem" dir={arabic ? undefined : 'ltr'}>{arabic ? item.stem : (item.stemEn || item.stem)}</p>
                    <p className="dv-paper-ch">{item.chapter}</p>
                    <div className="dv-paper-opts">
                        {item.options.map((option, optIndex) => {
                            const letter = 'abcd'[optIndex] ?? '';
                            const state = picked[index] === undefined ? '' : letter === item.answer ? ' is-right' : picked[index] === letter ? ' is-wrong' : '';
                            return <button key={optIndex} type="button" className={`dv-sim-chip${state}`} onClick={() => setPicked((old) => ({ ...old, [index]: letter }))}>
                                <span dir={arabic ? undefined : 'ltr'}>{arabic ? option : (item.optionsEn?.[optIndex] || option)}</span>
                            </button>;
                        })}
                    </div>
                </li>)}
            </ol>
        </section>
    </>;
}

function Exam({ preset }: { preset?: string }) {
    /* The exam shows figures on its result sheet, and that sheet can be the first place a student
       sees one, so the fallback map is fetched when the page opens rather than when a subject does. */
    useEffect(() => { void ensureFigureInline(); }, []);
    const allSubjects = catalog.flatMap((year) => year.subjects.filter((item) => item.ready > 0));
    const [stage, setStage] = useState<'subjects' | 'setup' | 'run' | 'result'>(preset ? 'setup' : 'subjects');
    const [subject, setSubject] = useState<string>(preset ?? '');
    /* The paper draws figures from every chapter of the subject it asks about, so it is the one
       place that still wants a whole subject's pictures rather than one chapter's. */
    useEffect(() => { if (subject) void loadSubjectFigures(subject); }, [subject]);
    /* null means every chapter of the chosen scope, which is where the page starts. */
    const [chosen, setChosen] = useState<string[] | null>(null);
    const [countPick, setCountPick] = useState<number | 'all'>(EXAM_COUNT);
    const [minutes, setMinutes] = useState(20);
    const [withFigures, setWithFigures] = useState(false);
    const [paper, setPaper] = useState<ExamQuestion[]>([]);
    const [index, setIndex] = useState(0);
    const [answers, setAnswers] = useState<number[]>([]);
    const [deadline, setDeadline] = useState<number | null>(null);
    const [left, setLeft] = useState(0);
    const [spent, setSpent] = useState(0);
    /* Asking before a paper is handed in with blanks: a question left out counts against him, so
       he is told how many before it is too late to go back. */
    const [askSubmit, setAskSubmit] = useState(false);
    const [review, setReview] = useState(false);
    const [arabic, setArabic] = useSiteLanguage();
    const langChip = <p><button type="button" className="dv-secbar-chip dv-lang-chip" aria-pressed={arabic} onClick={() => setArabic(!arabic)}>{arabic ? 'اقرأ بالإنجليزي' : 'اقرأ بالعربي'}</button></p>;
    const enComplete = (item: ExamQuestion) => Boolean(item.qEn && item.optionsEn && item.optionsEn.length >= item.options.length && item.optionsEn.every(Boolean) && item.whyEn);
    const startedAt = useRef(0);
    const finishRef = useRef<(auto: boolean) => void>(() => {});

    /* The footer sits under the question card and takes half the screen before the student has
       answered anything, so it is hidden for as long as the exam page is mounted and comes back
       on every other page. */
    useEffect(() => {
        document.body.classList.add('is-exam');
        return () => document.body.classList.remove('is-exam');
    }, []);

    /* While a question is on screen the signup card stays away: a student mid-question was
       getting a forty-university form under it. It comes back on the result sheet, where the
       student has finished and the question of a saved name actually belongs. */
    useEffect(() => {
        document.body.classList.toggle('is-exam-run', stage === 'run');
        return () => document.body.classList.remove('is-exam-run');
    }, [stage]);

    /* The address decides the scope on every visit: /exam opens the subject list, /exam/histology
       opens the simulator already on that subject. */
    useEffect(() => {
        if (!preset) return;
        setSubject(preset);
        setChosen(null);
        setStage('setup');
    }, [preset]);

    const scopeKeys = useMemo(() => {
        if (subject === 'all') return chosen && chosen.length > 0 ? chosen : Object.keys(subjectChapterLists);
        return subject ? [subject] : [];
    }, [subject, chosen]);
    const scopeKey = scopeKeys.join(',');

    /* Every chip carries its own question count, whatever is picked at the moment. */
    const counts = useMemo(() => {
        const map: Record<string, number> = {};
        scopeKeys.forEach((key) => {
            examPool(key).forEach((item) => {
                if (!withFigures && item.kind !== 'mcq') return;
                if (!arabic && !enComplete(item)) return;
                const id = `${key}|${item.chapter}`;
                map[id] = (map[id] ?? 0) + 1;
            });
        });
        return map;
    }, [scopeKey, withFigures, arabic]);

    /* A single subject narrows the pool by chapter; «كل المواد» narrows it by subject instead. */
    const chapterFilter = useMemo<Record<string, string[]> | null>(() => {
        if (subject === 'all' || !subject) return null;
        return chosen && chosen.length > 0 ? { [subject]: chosen } : null;
    }, [subject, chosen]);

    const pool = useMemo(
        () => chapterPool(scopeKeys, chapterFilter, withFigures).filter((item) => arabic || enComplete(item)),
        [scopeKey, chosen, withFigures, chapterFilter, arabic],
    );

    /* A reload in the middle of a paper used to throw the attempt away, and closing the tab lost
       it as well. The run now lives in localStorage (the device's own memory) and comes back as it
       was, with the same questions, the same answers and the same clock; a run older than twelve
       hours is stale and is thrown away instead of resuming a paper he has long left. */
    const restoredRun = useRef(false);
    useEffect(() => {
        if (restoredRun.current) return;
        restoredRun.current = true;
        try {
            const raw = window.localStorage.getItem(EXAM_RUN_KEY);
            if (!raw) return;
            const saved = JSON.parse(raw) as { subject?: string; paper?: ExamQuestion[]; answers?: number[]; index?: number; deadline?: number | null; spent?: number; startedAt?: number };
            if (!saved.paper || saved.paper.length === 0) return;
            if (saved.paper.some((item) => !item.qEn || !item.optionsEn || !item.whyEn)) { try { window.localStorage.removeItem(EXAM_RUN_KEY); } catch { /* nothing to clear */ } return; }
            if (saved.startedAt && Date.now() - saved.startedAt > 12 * 60 * 60 * 1000) {
                try { window.localStorage.removeItem(EXAM_RUN_KEY); } catch { /* nothing to clear */ }
                return;
            }
            setSubject(saved.subject ?? '');
            setPaper(saved.paper);
            setAnswers(saved.answers && saved.answers.length === saved.paper.length ? saved.answers : saved.paper.map(() => -1));
            setIndex(Math.min(Math.max(0, saved.index ?? 0), saved.paper.length - 1));
            setDeadline(saved.deadline ?? null);
            setSpent(saved.spent ?? 0);
            startedAt.current = saved.startedAt ?? Date.now();
            setStage('run');
        } catch { /* nothing saved, or not readable: a fresh paper */ }
    }, []);

    useEffect(() => {
        if (stage !== 'run' || paper.length === 0) return;
        try {
            window.localStorage.setItem(EXAM_RUN_KEY, JSON.stringify({
                subject, paper, answers, index, deadline, spent, startedAt: startedAt.current,
            }));
        } catch { /* a full store is not a reason to break the exam */ }
    }, [stage, paper, answers, index, deadline, spent, subject]);

    /* Leaving the page mid-paper asks first: the attempt is kept, but a reload still costs the
       seconds the browser spends reloading. */
    useEffect(() => {
        if (stage !== 'run') return undefined;
        const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [stage]);

    const begin = (items: ExamQuestion[], seconds: number | null, isReview: boolean) => {
        setPaper(items);
        setAnswers(items.map(() => -1));
        setIndex(0);
        setReview(isReview);
        setSpent(0);
        setLeft(seconds ?? 0);
        setDeadline(seconds === null ? null : Date.now() + seconds * 1000);
        startedAt.current = Date.now();
        setStage('run');
        try { window.localStorage.removeItem(EXAM_RUN_KEY); } catch { /* nothing to clear */ }
    };

    const startExam = () => {
        const wanted = countPick === 'all' ? pool.length : Math.min(countPick, pool.length);
        const items = buildPaper({ subjects: scopeKeys, chapters: chapterFilter, count: wanted, seed: (Date.now() % 100000) + 1, withFigures, englishOnly: !arabic });
        if (items.length === 0) return;
        begin(items, minutes > 0 ? minutes * 60 : null, false);
    };

    const finish = () => {
        const ok = paper.reduce((total, item, position) => total + (answers[position] === item.answer ? 1 : 0), 0);
        const used = Math.max(0, Math.round((Date.now() - startedAt.current) / 1000));
        setSpent(used);
        setDeadline(null);
        setStage('result');
        try { window.localStorage.removeItem(EXAM_RUN_KEY); } catch { /* nothing to clear */ }
        if (review || paper.length === 0) return;
        recordExam(subject, ok, paper.length);
        const ch: Record<string, [number, number]> = {};
        paper.forEach((item, position) => {
            /* A chapter is only recorded for the questions he actually answered in it. Recording
               the untouched ones as wrong is what told the progress page he was weak in chapters
               he had never opened. */
            if (!(answers[position] >= 0)) return;
            const cell = ch[item.chapter] ?? [0, 0];
            cell[0] += answers[position] === item.answer ? 1 : 0;
            cell[1] += 1;
            ch[item.chapter] = cell;
        });
        const answeredNow = Object.values(ch).reduce((sum, cell) => sum + cell[1], 0);
        recordExamRun({ at: dayKey(), s: subject, ok, total: answeredNow || paper.length, t: used, ch });
    };
    useEffect(() => { finishRef.current = finish; });

    /* The clock is the paper's own: it starts with the first question, stops on the result, and
       hands the paper in by itself when it reaches zero. */
    /* A paper without a clock still shows how long it is taking: the same clock, counting up. */
    useEffect(() => {
        if (stage !== 'run' || deadline !== null) return;
        const id = window.setInterval(() => setSpent(Math.max(0, Math.round((Date.now() - startedAt.current) / 1000))), 1000);
        return () => window.clearInterval(id);
    }, [stage, deadline]);

    useEffect(() => {
        if (stage !== 'run' || deadline === null) return;
        const tick = () => {
            const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
            setLeft(remaining);
            if (remaining <= 0) finishRef.current(true);
        };
        tick();
        const id = window.setInterval(tick, 500);
        return () => window.clearInterval(id);
    }, [stage, deadline]);

    const toggleChapter = (id: string) => {
        const options = subject === 'all'
            ? Object.keys(subjectChapterLists)
            : (subjectChapterLists[subject] ?? []).map((item) => item.id);
        const current = chosen ?? options;
        const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
        setChosen(next.length === options.length ? null : next);
    };

    if (stage === 'subjects') {
        return <>
            <div className="dv-chapter-head dv-plain">
                <h1 className="dv-chapter-title">{arabic ? 'محاكي الامتحان' : 'Exam simulator'}</h1>
                <span className="dv-chapter-sub">{arabic ? 'اختار المادة' : 'Pick a subject'}</span>
            </div>
            {langChip}
            <p className="dv-exam-lead">{arabic ? 'بعد المادة بتختار الشباتر وعدد الأسئلة والوقت. الأسئلة من أسئلة الشباتر في المكتبة، من غير تكرار في نفس الجلسة، ومؤقّت بيعد لحد آخر سؤال.' : 'After the subject you pick the chapters, the number of questions and the time. The questions come from the library chapters, with no repeat in one session, and a timer runs to the last question.'}</p>
            <div className="dv-exam-subjects">
                {allSubjects.map((item) => <button key={item.key} type="button" className="dv-exam-subject" onClick={() => { setSubject(item.key); setChosen(null); setStage('setup'); }}>
                    <span className="dv-exam-subject-h">{item.en}</span>
                    <span className="dv-exam-subject-t">{plural(examPool(item.key).filter((question) => question.kind === 'mcq').length, 'سؤال واحد في المحاكي', 'سؤالين في المحاكي', 'أسئلة في المحاكي', 'سؤال في المحاكي')}</span>
                </button>)}
                <button type="button" className="dv-exam-subject" onClick={() => { setSubject('all'); setChosen(null); setStage('setup'); }}>
                    <span className="dv-exam-subject-h">{arabic ? 'كل المواد' : 'All subjects'}</span>
                    <span className="dv-exam-subject-t">امتحان شامل من كل مواد المكتبة</span>
                </button>
                <Link className="dv-exam-subject" to="/exam/papers">
                    <span className="dv-exam-subject-h">{arabic ? 'أوراق امتحان جاهزة' : 'Ready exam papers'}</span>
                    <span className="dv-exam-subject-t">ثمان أوراق: عشرين مقالي وعشرين اختيار في كل واحدة، بإجاباتها</span>
                </Link>
            </div>
        </>;
    }

    if (stage === 'setup') {
        const options = subject === 'all'
            ? Object.keys(subjectChapterLists).map((key) => ({ id: key, label: subjectOf(key)?.subject.en ?? key, n: Object.keys(counts).filter((cell) => cell.startsWith(`${key}|`)).reduce((total, cell) => total + counts[cell], 0) }))
            : (subjectChapterLists[subject] ?? []).map((item) => ({ id: item.id, label: item.en, n: counts[`${subject}|${item.id}`] ?? 0 }));
        const pickedCount = chosen === null ? options.length : chosen.length;
        const available = pool.length;
        const countChoices: (number | 'all')[] = [...EXAM_COUNTS.filter((value) => value < available), 'all'];
        const effective = countPick === 'all' ? available : Math.min(countPick, available);
        const total = subject === 'all' ? (arabic ? 'كل المواد' : 'All subjects') : (subjectOf(subject)?.subject.en ?? '');
        return <>
            <div className="dv-chapter-head dv-plain">
                <h1 className="dv-chapter-title">{arabic ? 'محاكي الامتحان' : 'Exam simulator'}</h1>
                <span className="dv-chapter-sub">{total}</span>
            </div>
            {langChip}
            <div className="dv-sim">
                <section className="dv-sim-block">
                    <h2 className="dv-sim-h">{arabic ? (subject === 'all' ? 'المواد' : 'الشباتر') : (subject === 'all' ? 'Subjects' : 'Chapters')}</h2>
                    <p className="dv-sim-t">{chosen === null ? (arabic ? (subject === 'all' ? 'كل المواد داخلين. دوس على أي واحد تشيله.' : 'كل الشباتر داخلين. دوس على أي واحد تشيله.') : (subject === 'all' ? 'Every subject is in. Tap one to leave it out.' : 'Every chapter is in. Tap one to leave it out.')) : `${dvNum(pickedCount)} ${arabic ? 'من' : 'of'} ${dvNum(options.length)} ${arabic ? 'داخلين.' : 'in.'}`}</p>
                    <div className="dv-sim-chips">
                        <button type="button" className={`dv-sim-chip${chosen === null ? ' is-on' : ''}`} onClick={() => setChosen(null)}>{arabic ? 'الكل' : 'All'}</button>
                        {options.map((option) => <button
                            key={option.id}
                            type="button"
                            className={`dv-sim-chip${chosen === null || chosen.includes(option.id) ? ' is-on' : ''}`}
                            onClick={() => toggleChapter(option.id)}
                        >{option.label}<span className="dv-sim-chip-n">{dvNum(option.n)}</span></button>)}
                    </div>
                </section>
                <section className="dv-sim-block">
                    <h2 className="dv-sim-h">{arabic ? 'عدد الأسئلة' : 'Questions'}</h2>
                    <p className="dv-sim-t">{available > 0 ? (arabic ? `${plural(available, 'سؤال واحد متاح', 'سؤالين متاحين', 'أسئلة متاحة', 'سؤال متاح')} من اللي مختاره.` : `${dvNum(available)} ${available === 1 ? 'question' : 'questions'} available in what you picked.`) : (arabic ? 'مفيش أسئلة في اللي مختاره. اختار شابتر تاني.' : 'No questions in what you picked. Pick another chapter.')}</p>
                    <div className="dv-sim-chips">
                        {countChoices.map((value) => <button
                            key={String(value)}
                            type="button"
                            className={`dv-sim-chip${countPick === value ? ' is-on' : ''}`}
                            onClick={() => setCountPick(value)}
                        >{value === 'all' ? 'الكل' : dvNum(value)}</button>)}
                    </div>
                </section>
                <section className="dv-sim-block">
                    <h2 className="dv-sim-h">{arabic ? 'الوقت' : 'Time'}</h2>
                    <div className="dv-sim-chips">
                        {EXAM_MINUTES.map((value) => <button
                            key={value}
                            type="button"
                            className={`dv-sim-chip${minutes === value ? ' is-on' : ''}`}
                            onClick={() => setMinutes(value)}
                        >{value === 0 ? 'بدون وقت' : plural(value, 'دقيقة واحدة', 'دقيقتين', 'دقايق', 'دقيقة')}</button>)}
                    </div>
                </section>
                <section className="dv-sim-block">
                    <h2 className="dv-sim-h">{arabic ? 'نوع الأسئلة' : 'Question type'}</h2>
                    <label className="dv-sim-check">
                        <input type="checkbox" checked={withFigures} onChange={(event) => setWithFigures(event.target.checked)} />
                        <span>ضيف أسئلة على صور الشابتر (نص الورقة صور، والباقي من البنك)</span>
                    </label>
                </section>
                <div className="dv-sim-start">
                    <span className="dv-sim-start-t">{available > 0
                        ? <>
                            <span>{plural(effective, 'سؤال واحد', 'سؤالين', 'أسئلة', 'سؤال')}</span>
                            <span>{minutes > 0 ? plural(minutes, 'دقيقة واحدة', 'دقيقتين', 'دقايق', 'دقيقة') : 'بدون وقت'}</span>
                        </>
                        : 'مفيش أسئلة'}</span>
                    <button type="button" className="dv-done-btn is-yes" disabled={available === 0} onClick={startExam}>ابدأ الامتحان</button>
                </div>
            </div>
        </>;
    }

    const question = paper[index];
    const score = paper.reduce((total, item, position) => total + (answers[position] === item.answer ? 1 : 0), 0);
    const answered = answers.filter((value) => value >= 0).length;
    /* The headline is the exam's own number, the way a real paper is marked: right answers out of
       the questions on the paper, and a question he left counts against him. His rate on the ones
       he actually answered is a smaller line under it, so both facts are visible and neither
       hides the other. The weakness board keeps reading the answered ones only. */
    const percent = examPercent(score, paper.length);
    const percentAnswered = examPercent(score, answered || paper.length);
    const leftBlank = paper.length - answered;

    if (stage === 'result') {
        const perChapter: Record<string, [number, number]> = {};
        const perKind: Record<string, [number, number]> = {};
        paper.forEach((item, position) => {
            /* Only what he answered: a chapter he never reached must not appear as 0%, and the
               weakness board must not be fed a score for a chapter nobody tested. */
            if (!(answers[position] >= 0)) return;
            const right = answers[position] === item.answer ? 1 : 0;
            const cell = perChapter[`${item.subject}|${item.chapter}`] ?? [0, 0];
            cell[0] += right;
            cell[1] += 1;
            perChapter[`${item.subject}|${item.chapter}`] = cell;
            const kind = examKind(item);
            const kindCell = perKind[kind] ?? [0, 0];
            kindCell[0] += right;
            kindCell[1] += 1;
            perKind[kind] = kindCell;
        });
        const chapterRows = Object.entries(perChapter)
            .map(([key, cell]) => {
                const [keySubject, chapterId] = key.split('|');
                return { key, label: chapterLabel(keySubject, chapterId), subject: keySubject, chapter: chapterId, ok: cell[0], total: cell[1], pct: examPercent(cell[0], cell[1]) };
            })
            .sort((a, b) => a.pct - b.pct || b.total - a.total);
        const kindRows = Object.entries(perKind).map(([label, cell]) => ({ label, ok: cell[0], total: cell[1], pct: examPercent(cell[0], cell[1]) }));
        /* The wrong list is the answered-and-wrong only; what he left blank is not in it. */
        const wrong = paper.filter((item, position) => answers[position] >= 0 && answers[position] !== item.answer);
        return <>
            <div className="dv-chapter-head dv-plain">
                <h1 className="dv-chapter-title">{review ? 'مراجعة الغلط' : 'نتيجة الامتحان'}</h1>
                <span className="dv-chapter-sub">{subject === 'all' ? 'كل المواد' : (subjectOf(subject)?.subject.en ?? '')}</span>
            </div>
            {/* Every number sits in its own <bdi>: an Arabic sentence with a Latin numeral in it
                is reordered by the browser otherwise, and «1 من 10» was reading as «10 من 1». */}
            <div className="dv-sim-score">
                <span className="dv-sim-score-n">جاوبت صح <bdi>{dvNum(score)}</bdi> من <bdi>{dvNum(paper.length)}</bdi> سؤال</span>
                <span className="dv-sim-score-p"><bdi>{dvNum(percent)}%</bdi></span>
                <span className="dv-sim-score-s">من اللي جاوبته: <bdi>{dvNum(percentAnswered)}%</bdi> (<bdi>{dvNum(answered)}</bdi> سؤال){leftBlank > 0 ? <>، وسبت <bdi>{dvNum(leftBlank)}</bdi> من غير إجابة</> : null}</span>
                {spent > 0 && <span className="dv-sim-score-s">الوقت <bdi>{examClock(spent)}</bdi></span>}
                {!review && <span className="dv-sim-score-a">{percent >= 80 ? 'تمام، كمّل على كده.' : percent >= 60 ? 'محتاج مراجعة على الشباتر اللي تحت.' : 'ابدأ بالشباتر اللي تحت.'}</span>}
            </div>
            <section className="dv-sim-block">
                <h2 className="dv-sim-h">أنهي شابتر غلط فيه</h2>
                <div className="dv-sim-rows">
                    {chapterRows.map((row) => <div key={row.key} className={`dv-sim-row${row.pct < 60 ? ' is-weak' : ''}`}>
                        <span className="dv-sim-row-h">{row.label}</span>
                        <span className="dv-sim-row-t">صح <bdi>{dvNum(row.ok)}</bdi> من <bdi>{dvNum(row.total)}</bdi></span>
                        <span className="dv-sim-row-p"><bdi>{dvNum(row.pct)}%</bdi></span>
                        <Link className="dv-sim-row-l" to={`/${row.subject}/${row.chapter}`}>الشابتر</Link>
                    </div>)}
                </div>
            </section>
            {kindRows.length > 1 && <section className="dv-sim-block">
                <h2 className="dv-sim-h">أنهي نوع أسئلة</h2>
                <div className="dv-sim-rows">
                    {kindRows.sort((a, b) => a.pct - b.pct).map((row) => <div key={row.label} className={`dv-sim-row${row.pct < 60 ? ' is-weak' : ''}`}>
                        <span className="dv-sim-row-h">{row.label}</span>
                        <span className="dv-sim-row-t">صح <bdi>{dvNum(row.ok)}</bdi> من <bdi>{dvNum(row.total)}</bdi></span>
                        <span className="dv-sim-row-p"><bdi>{dvNum(row.pct)}%</bdi></span>
                    </div>)}
                </div>
            </section>}
            <div className="dv-done-row">
                {wrong.length > 0 && <button type="button" className="dv-done-btn is-yes" onClick={() => begin(wrong, null, true)}>راجع الغلط (<bdi>{dvNum(wrong.length)}</bdi>)</button>}
                <button type="button" className="dv-done-btn is-no" onClick={() => { setStage('setup'); }}>امتحان جديد</button>
            </div>
            <details className="dv-sim-review">
                <summary>المراجعة كاملة (<bdi>{dvNum(paper.length)}</bdi>)</summary>
                <ol className="dv-quiz-review">
                    {paper.map((item, position) => {
                        const right = answers[position] === item.answer;
                        return <li key={item.key} className={right ? 'is-right' : 'is-wrong'}>
                            <span className="dv-quiz-mark">{right ? '✓' : '✗'}</span>
                            <span className="dv-quiz-review-q" dir={arabic ? undefined : 'ltr'}>{arabic ? item.q : (item.qEn || item.q)}</span>
                            {!right && <span className="dv-quiz-answer">{arabic ? 'إجابتك: ' : 'Your answer: '}{answers[position] >= 0 ? (arabic ? item.options[answers[position]] : (item.optionsEn?.[answers[position]] || item.options[answers[position]])) : (arabic ? 'مش محددة' : 'not chosen')}</span>}
                            <span className="dv-quiz-correct">{arabic ? 'الصح: ' : 'Correct: '}{arabic ? item.options[item.answer] : (item.optionsEn?.[item.answer] || item.options[item.answer])}</span>
                            <span className="dv-quiz-why" dir={arabic ? undefined : 'ltr'}>{arabic ? item.why : (item.whyEn || item.why)}</span>
                            <Link className="dv-quiz-back" to={`/${item.subject}/${item.chapter}`}>{chapterName(item.subject, item.chapter)}</Link>
                        </li>;
                    })}
                </ol>
            </details>
        </>;
    }

    const last = index === paper.length - 1;
    return <>
        <div className="dv-exam-bar">
            <span className="dv-quiz-progress">سؤال <bdi>{dvNum(index + 1)}</bdi> من <bdi>{dvNum(paper.length)}</bdi></span>
            {deadline !== null
                ? <span className={`dv-sim-clock${left <= 60 ? ' is-low' : ''}`}><bdi>{examClock(left)}</bdi></span>
                : <span className="dv-sim-clock is-off"><bdi>{examClock(spent)}</bdi></span>}
        </div>
        <div className="dv-exam-kind-line">
            <span className="dv-exam-kind">{examKind(question)}</span>
            <span className="dv-exam-kind">{chapterLabel(question.subject, question.chapter)}</span>
        </div>
        <div className="dv-sim-strip">
            {paper.map((item, position) => <button
                key={item.key}
                type="button"
                className={`dv-sim-dot${answers[position] >= 0 ? ' is-done' : ''}${position === index ? ' is-here' : ''}`}
                onClick={() => setIndex(position)}
            >{dvNum(position + 1)}</button>)}
        </div>
        {question.figure && <div className="dv-unit-figure dv-exam-figure">
            <img className="dv-figure" src={figureInline[question.figure.url] ?? question.figure.url} alt={question.figure.caption} loading="lazy" decoding="async" />
        </div>}
        {langChip}
        <p className="dv-quiz-q" dir={arabic ? undefined : 'ltr'}>{arabic ? question.q : (question.qEn || question.q)}</p>
        <div className="dv-quiz-opts">
            {question.options.map((option, position) => <button
                key={position}
                type="button"
                className={`dv-quiz-opt${answers[index] === position ? ' is-picked' : ''}`}
                onClick={() => {
                    const updated = answers.slice();
                    updated[index] = position;
                    setAnswers(updated);
                    /* the exam records the choice for item analysis; grading is untouched */
                    recordAttempt(question.key, position);
                }}
            >{arabic ? option : (question.optionsEn?.[position] || option)}</button>)}
        </div>
        <div className="dv-done-row">
            <button type="button" className="dv-done-btn is-no" disabled={index === 0} onClick={() => setIndex(index - 1)}>السابق</button>
            {last
                ? <button type="button" className="dv-done-btn is-yes" onClick={() => (leftBlank > 0 ? setAskSubmit(true) : finish())}>صحّح</button>
                : <button type="button" className="dv-done-btn is-yes" onClick={() => setIndex(index + 1)}>التالي</button>}
        </div>
        {askSubmit && <div className="dv-submit-warn" role="alertdialog" aria-label="فاضل أسئلة">
            <p>فاضل <bdi>{dvNum(leftBlank)}</bdi> سؤال من غير إجابة، وهيقلّلوا درجتك.</p>
            <div className="dv-submit-warn-row">
                <button type="button" className="dv-done-btn is-no" onClick={() => setAskSubmit(false)}>ارجع أكمل</button>
                <button type="button" className="dv-done-btn is-yes" onClick={() => { setAskSubmit(false); finish(); }}>سلّم على كده</button>
            </div>
        </div>}
        <div className="dv-sim-foot">
            <span>جاوبت <bdi>{dvNum(answered)}</bdi> من <bdi>{dvNum(paper.length)}</bdi></span>
            <button type="button" className="dv-sim-quit" onClick={() => (leftBlank > 0 ? setAskSubmit(true) : finish())}>صحّح وقفل</button>
        </div>
    </>;
}

/* ---- flashcards: the glossary on the front, its definition on the back -------------- */
const CARD_SIZES = [10, 20, 40];

function Cards({ preset }: { preset?: string }) {
    useProgress();
    /* The decks are built from the glossaries when this page opens, not when the app loads. */
    const [decksReady, setDecksReady] = useState(() => decksNow().length > 0);
    useEffect(() => {
        if (decksReady) return undefined;
        let live = true;
        void loadDecks().then(() => { if (live) setDecksReady(true); }).catch(() => { if (live) setDecksReady(true); });
        return () => { live = false; };
    }, [decksReady]);
    const [subject, setSubject] = useState<string>(preset ?? 'all');
    const [chosen, setChosen] = useState<string[] | null>(null);
    const [size, setSize] = useState(20);
    const [stage, setStage] = useState<'setup' | 'run' | 'done'>('setup');
    const [queue, setQueue] = useState<Card[]>([]);
    const [index, setIndex] = useState(0);
    const [flipped, setFlipped] = useState(false);
    const [tally, setTally] = useState({ again: 0, hard: 0, know: 0 });
    const [total, setTotal] = useState(0);
    /* The same language rule as a chapter: the card opens in English and one control under the
       title puts it into Arabic. The choice is the chapter's own key (readLangPref/writeLangPref),
       so a student who reads chapters in Arabic reads the cards in Arabic too. */
    /* The cards follow the reader's language like the rest of the library: English by default,
       Arabic one tap away. A term with no English definition yet says so under the Arabic one. */
    const [arabicCards, setArabicCards] = useState(() => readLangPref());
    useDocLang(!arabicCards);
    const t = (arText: string, enText: string) => (arabicCards ? arText : enText);
    const subjectName = (key: string) => (arabicCards ? (subjectOf(key)?.subject.ar ?? '') : (subjectOf(key)?.subject.en ?? ''));

    useEffect(() => {
        if (!preset) return;
        setSubject(preset);
        setChosen(null);
        setStage('setup');
    }, [preset]);

    const state = cardsState();
    const scoped = useMemo(() => {
        if (subject === 'all') return allCards();
        const deck = deckOf(subject);
        if (!deck) return [];
        if (!chosen || chosen.length === 0) return deck.cards;
        return deck.cards.filter((card) => card.chapters.some((id) => chosen.includes(id)));
    }, [subject, chosen, decksReady]);

    /* Due today, from this reader's own record only. A card he has never met is not work waiting
       for him: counting the whole deck told a brand-new reader «مستحق النهاردة: 5507 كارت» before he
       had opened a single card. Untouched cards only come into play when he starts his first review. */
    const touched = scoped.filter((card) => state[card.id] !== undefined);
    const due = touched.filter((card) => isDue(state[card.id])).length;
    const fresh = touched.length === 0;

    /* A cold load lands here before the decks exist; the page says it is preparing them instead of
       showing an empty subject list that looks like the library has no cards. */
    if (!decksReady) return <p className="dv-loading-note">بيجهّز الكروت…</p>;

    const startSession = () => {
        /* First review of a deck he has never opened: the cards he has met and due, and if he has
           met none, the first cards of the deck itself. */
        const pool = fresh ? scoped : touched.filter((card) => isDue(state[card.id]));
        const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(size, pool.length));
        if (shuffled.length === 0) return;
        setQueue(shuffled);
        setTotal(shuffled.length);
        setIndex(0);
        setFlipped(false);
        setTally({ again: 0, hard: 0, know: 0 });
        setStage('run');
    };

    const grade = (value: Grade) => {
        const card = queue[index];
        if (!card) return;
        recordCard(card.id, nextCard(cardsState()[card.id], value));
        setTally((current) => ({ ...current, [value]: current[value] + 1 }));
        const rest = [...queue];
        if (value === 'again') {
            /* «تاني» comes back inside this same session, three cards later. */
            const at = Math.min(rest.length, index + 4);
            rest.splice(at, 0, card);
        }
        setFlipped(false);
        if (index + 1 >= rest.length) { setQueue(rest); setStage('done'); return; }
        setQueue(rest);
        setIndex(index + 1);
    };

    if (stage === 'run') {
        const card = queue[index];
        if (!card) return null;
        return <>
            <div className="dv-chapter-head dv-plain">
                <h1 className="dv-chapter-title">{t('كروت المراجعة', 'Review cards')}</h1>
                <span className="dv-chapter-sub">{subject === 'all' ? t('كل المواد', 'All subjects') : subjectName(subject)}</span>
            </div>
            <div className="dv-exam-bar">
                <span className="dv-quiz-progress" dir={arabicCards ? undefined : 'ltr'}>{t('كارت', 'Card')} <bdi>{dvNum(index + 1)}</bdi> {t('من', 'of')} <bdi>{dvNum(queue.length)}</bdi></span>
                <span className="dv-exam-kind">{(subjectChapterLists[card.subject] ?? []).find((item) => item.id === card.chapters[0])?.en ?? (subjectOf(card.subject)?.subject.en ?? '')}</span>
            </div>
            <div className="dv-card">
                {arabicCards
                    ? <>
                        <span className="dv-card-term">{card.ar || card.en}</span>
                        {card.en && card.ar && <span className="dv-card-en" dir="ltr">{card.en}</span>}
                        {flipped
                            ? <p className="dv-card-def">{card.definition}</p>
                            : <button type="button" className="dv-card-flip" onClick={() => setFlipped(true)}>{t('اقلب الكارت', 'Flip the card')}</button>}
                    </>
                    : <>
                        <span className="dv-card-term" dir="ltr">{card.en || card.ar}</span>
                        {flipped
                            ? (card.definitionEn
                                ? <p className="dv-card-def" dir="ltr">{card.definitionEn}</p>
                                : <>
                                    <p className="dv-card-def" dir="rtl">{card.definition}</p>
                                    <span className="dv-card-pending">التعريف بالإنجليزي لسه بيتكتب — ده التعريف بالعربي.</span>
                                </>)
                            : <button type="button" className="dv-card-flip" onClick={() => setFlipped(true)}>{t('اقلب الكارت', 'Flip the card')}</button>}
                    </>}
            </div>
            {flipped
                ? <div className="dv-card-grades">
                    <button type="button" className="dv-card-grade is-again" onClick={() => grade('again')}>{t('تاني', 'Again')}</button>
                    <button type="button" className="dv-card-grade is-hard" onClick={() => grade('hard')}>{t('صعب', 'Hard')}</button>
                    <button type="button" className="dv-card-grade is-know" onClick={() => grade('know')}>{t('حفظت', 'Got it')}</button>
                </div>
                : <div className="dv-done-row is-cards">
                    <button type="button" className="dv-done-btn is-yes" onClick={() => setFlipped(true)}>{t('شوف التعريف', 'Show the definition')}</button>
                    <button type="button" className="dv-done-btn is-no" onClick={() => setStage('setup')}>{t('اقفل', 'Close')}</button>
                </div>}
            <div className="dv-sim-foot">
                <span dir={arabicCards ? undefined : 'ltr'}>{t('حفظت', 'Got it')} <bdi>{dvNum(tally.know)}</bdi> · {t('صعب', 'Hard')} <bdi>{dvNum(tally.hard)}</bdi> · {t('تاني', 'Again')} <bdi>{dvNum(tally.again)}</bdi></span>
            </div>
        </>;
    }

    if (stage === 'done') {
        return <>
            <div className="dv-chapter-head dv-plain">
                <h1 className="dv-chapter-title">{t('خلصت الجلسة', 'Session done')}</h1>
                <span className="dv-chapter-sub">{subject === 'all' ? t('كل المواد', 'All subjects') : subjectName(subject)}</span>
            </div>
            <div className="dv-sim-score">
                <span className="dv-sim-score-n">{t(`راجعت ${dvNum(total)} كارت`, `${dvNum(total)} cards reviewed`)}</span>
                <span className="dv-sim-score-s">{t('حفظت', 'Got it')} <bdi>{dvNum(tally.know)}</bdi></span>
                <span className="dv-sim-score-s">{t('صعب', 'Hard')} <bdi>{dvNum(tally.hard)}</bdi></span>
                <span className="dv-sim-score-s">{t('تاني', 'Again')} <bdi>{dvNum(tally.again)}</bdi></span>
                <span className="dv-sim-score-a">{t('الكروت اللي قلت عليها «تاني» أو «صعب» هترجعلك في الجلسة الجاية حسب إجابتك.', 'The cards you marked Again or Hard come back in a later session, on your own answer.')}</span>
            </div>
            <div className="dv-done-row">
                <button type="button" className="dv-done-btn is-yes" onClick={() => { setStage('setup'); }}>{t('جلسة تانية', 'Another session')}</button>
                <Link className="dv-done-btn is-no" to="/cards">{t('اختار مادة تانية', 'Pick another subject')}</Link>
            </div>
        </>;
    }

    const deckOptions = decksNow().map((deck) => ({ key: deck.key, label: arabicCards ? deck.ar : (deck.en || deck.ar), n: deck.cards.length }));
    const chapterOptions = subject === 'all' ? [] : Array.from(new Set((deckOf(subject)?.cards ?? []).flatMap((card) => card.chapters)))
        .map((id) => ({ id, label: (subjectChapterLists[subject] ?? []).find((item) => item.id === id)?.en ?? id, n: (deckOf(subject)?.cards ?? []).filter((card) => card.chapters.includes(id)).length }))
        .sort((a, b) => b.n - a.n);
    const toggleChapter = (id: string) => {
        const all = chapterOptions.map((option) => option.id);
        const current = chosen ?? all;
        const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
        setChosen(next.length === all.length ? null : next);
    };

    return <>
        <div className="dv-chapter-head dv-plain">
            <h1 className="dv-chapter-title">{t('كروت المراجعة', 'Review cards')}</h1>
            <span className="dv-chapter-sub">{subject === 'all' ? t('كل المواد', 'All subjects') : subjectName(subject)}</span>
        </div>
        <p><button
            type="button"
            className="dv-secbar-chip dv-lang-chip"
            aria-pressed={arabicCards}
            onClick={() => { const next = !arabicCards; writeLangPref(next); setArabicCards(next); }}
        >{arabicCards ? 'اقرأ بالإنجليزي' : 'اقرأ بالعربي'}</button></p>
        <div className="dv-sim">
            <section className="dv-sim-block">
                <h2 className="dv-sim-h">{t('المادة', 'Subject')}</h2>
                <p className="dv-sim-t">{t('الكروت من مسارد المكتبة: المصطلح قدام والتعريف ورا.', 'The cards come from the library glossaries: the term on the front, its definition on the back.')}</p>
            </section>
            <section className="dv-sim-block">
                <h2 className="dv-sim-h">{t('الجدول', 'The schedule')}</h2>
                <p className="dv-sim-t">{t('الجدول ثابت: ٣ أيام، ٧ أيام، ١٤ يومًا، ٣٠ يومًا. «حفظت» بيطلع الكارت خطوة، و«صعب» بيرجّعه بكرة، و«تاني» بيرجّعه في نفس الجلسة بعد تلات كروت.',
                    'The schedule is fixed: 3 days, 7 days, 14 days, 30 days. «Got it» moves the card one step up, «Hard» brings it back tomorrow, and «Again» brings it back in the same session after three cards.')}</p>
                <p className="dv-sim-t">{t('وده حدوده: مش بيقيس جودة استرجاعك، ولا بيغيّر الترتيب لوحده حسب أدائك، ولا بيعرف الفرق بين كارت سهل وكارت صعب غير من زرارك انت. الكروت من تعريفات المسارد، فالكارت بيختبر المصطلح وتعريفه مش سؤال امتحان.',
                    'And these are its limits: it does not measure how well you recall, it does not reorder on its own from your performance, and it knows the difference between an easy and a hard card only from your own button. The cards come from the glossary definitions, so a card tests the term and its definition, not an exam question.')}</p>
                <div className="dv-sim-chips">
                    <button type="button" className={`dv-sim-chip${subject === 'all' ? ' is-on' : ''}`} onClick={() => { setSubject('all'); setChosen(null); }}>{t('كل المواد', 'All subjects')}<span className="dv-sim-chip-n">{dvNum(allCards().length)}</span></button>
                    {deckOptions.map((option) => <button
                        key={option.key}
                        type="button"
                        className={`dv-sim-chip${subject === option.key ? ' is-on' : ''}`}
                        onClick={() => { setSubject(option.key); setChosen(null); }}
                    >{option.label}<span className="dv-sim-chip-n">{dvNum(option.n)}</span></button>)}
                </div>
            </section>
            {chapterOptions.length > 1 && <section className="dv-sim-block">
                <h2 className="dv-sim-h">{t('الشباتر', 'Chapters')}</h2>
                <p className="dv-sim-t">{chosen === null ? t('كل شباتر المادة داخلين. دوس على أي واحد تشيله.', 'Every chapter of the subject is in. Tap one to leave it out.') : t(`${dvNum(chosen.length)} من ${dvNum(chapterOptions.length)} داخلين.`, `${dvNum(chosen.length)} of ${dvNum(chapterOptions.length)} in.`)}</p>
                <div className="dv-sim-chips">
                    <button type="button" className={`dv-sim-chip${chosen === null ? ' is-on' : ''}`} onClick={() => setChosen(null)}>{t('الكل', 'All')}</button>
                    {chapterOptions.map((option) => <button
                        key={option.id}
                        type="button"
                        className={`dv-sim-chip${chosen === null || chosen.includes(option.id) ? ' is-on' : ''}`}
                        onClick={() => toggleChapter(option.id)}
                    >{option.label}<span className="dv-sim-chip-n">{dvNum(option.n)}</span></button>)}
                </div>
            </section>}
            <section className="dv-sim-block">
                <h2 className="dv-sim-h">{t('الجلسة', 'The session')}</h2>
                <p className="dv-sim-t">{fresh
                    ? t('لسه مفتحتش كروت من المجموعة دي. ابدأ أول مراجعة.', 'You have not opened a card from this set yet. Start the first review.')
                    : due > 0
                        ? <>{t('مستحق النهاردة:', 'Due today:')} <bdi>{dvNum(due)}</bdi> {t('كارت.', 'cards.')}</>
                        : t('مفيش كروت مستحقة النهاردة — جدد المراجعة وقت ما تحب.', 'Nothing is due today. Review again whenever you like.')}</p>
                <div className="dv-sim-chips">
                    {CARD_SIZES.map((value) => <button
                        key={value}
                        type="button"
                        className={`dv-sim-chip${size === value ? ' is-on' : ''}`}
                        onClick={() => setSize(value)}
                    >{t(plural(value, 'كارت واحد', 'كارت', 'كروت', 'كارت'), `${dvNum(value)} cards`)}</button>)}
                </div>
            </section>
            <div className="dv-sim-start">
                <span className="dv-sim-start-t" dir={arabicCards ? undefined : 'ltr'}>
                    <span>{t(plural(Math.min(size, fresh ? scoped.length : due), 'كارت واحد', 'كارت', 'كروت', 'كارت'), `${dvNum(Math.min(size, fresh ? scoped.length : due))} cards`)}</span>
                    <span>{fresh ? t('أول مراجعة', 'First review') : t('مستحق النهاردة', 'Due today')}</span>
                </span>
                <button type="button" className="dv-done-btn is-yes" disabled={!fresh && due === 0} onClick={startSession}>{fresh ? t('ابدأ أول مراجعة', 'Start the first review') : due === 0 ? t('مفيش كروت مستحقة', 'Nothing due') : t('ابدأ', 'Start')}</button>
            </div>
        </div>
    </>;
}

function ChapterQuiz({ id, questions: given, startNow = false, lang = 'ar' }: { id: string; questions?: QuizItem[]; startNow?: boolean; lang?: 'ar' | 'en' }) {
    const chapterQuiz = useLazyTable<Record<string, ChapterQuestion[]>>('quiz', () => import('./quiz').then((m) => m.chapterQuiz as never), {});
    const en = lang === 'en';
    const questions = given ?? chapterQuiz[id] ?? [];
    /* Answers already given come back with the chapter, so a finished quiz reopens on its result
       with the same marks instead of an empty sheet. */
    const saved = answersOf(id);
    const restored = questions.map((_, position) => saved[position] ?? -1);
    const allSaved = questions.length > 0 && restored.every((value) => value >= 0);
    const [stage, setStage] = useState<'ask' | 'quiz' | 'result'>(startNow ? 'quiz' : allSaved ? 'result' : 'ask');
    const [index, setIndex] = useState(0);
    const [answers, setAnswers] = useState<number[]>(startNow ? (given ?? []).map(() => -1) : allSaved ? restored : []);
    const [picked, setPicked] = useState<number | null>(null);
    const [declined, setDeclined] = useState(false);

    if (questions.length === 0) return null;

    const start = () => {
        setAnswers(questions.map(() => -1));
        setIndex(0);
        setPicked(null);
        setDeclined(false);
        setStage('quiz');
    };

    const question = questions[index];
    const last = index === questions.length - 1;

    const advance = () => {
        if (picked === null) return;
        recordAnswer(id, index, picked);
        recordAttempt(`${id}#${index}`, picked);
        const updated = answers.slice();
        updated[index] = picked;
        setAnswers(updated);
        setPicked(null);
        if (last) {
            const right = updated.reduce((total, answer, position) => total + (answer === questions[position]?.answer ? 1 : 0), 0);
            recordQuiz(id, right, questions.length);
            setStage('result');
        } else setIndex(index + 1);
    };

    const score = answers.reduce((total, answer, position) => total + (answer === questions[position]?.answer ? 1 : 0), 0);

    return <div className="dv-quiz">
        <h3 className="dv-quiz-h">{en ? 'Would you like to test yourself?' : 'تحب تجرّب نفسك؟'}</h3>

        {stage === 'ask' && <>
            <p className="dv-quiz-sub">{en ? `${questions.length} multiple-choice questions on this chapter, with the answers and the reasons at the end.` : `${questionsLine(questions.length)} اختيار من متعدد على الشابتر ده، وتصحيح وتعليل في الآخر.`}</p>
            <div className="dv-done-row">
                <button type="button" className="dv-done-btn is-yes" onClick={start}>{en ? 'Yes' : 'نعم'}</button>
                <button type="button" className="dv-done-btn is-no" onClick={() => setDeclined(true)}>{en ? 'No' : 'لا'}</button>
            </div>
            {declined && <p className="dv-done-note">{en ? 'Fine. The quiz stays here at the end of the chapter whenever you want it.' : 'تمام. الاختبار موجود هنا في آخر الشابتر وقت ما تحبه.'}</p>}
        </>}

        {stage === 'quiz' && <>
            <div className="dv-quiz-progress">{en ? `Question ${index + 1} of ${questions.length}` : <>سؤال {dvNum(index + 1)} من {dvNum(questions.length)}</>}</div>
            {/* The question reads in English first, everywhere: the exam is in English, and the
                Arabic stays under it as the translation, never instead of it. */}
            <p className="dv-quiz-q" dir="ltr">{bidiNode(question.qEn ?? question.q, `qq${index}`)}</p>
            {!en && question.qEn && question.qEn.trim() !== question.q.trim() && <p className="dv-quiz-q-ar" dir="rtl">{bidiNode(question.q, `qqar${index}`)}</p>}
            <div className="dv-quiz-opts">
                {question.options.map((option, position) => <button
                    key={option}
                    type="button"
                    dir={en ? 'ltr' : undefined}
                    className={`dv-quiz-opt${picked === position ? ' is-picked' : ''}`}
                    onClick={() => setPicked(position)}
                ><span dir="ltr">{bidiNode(question.optionsEn?.[position] ?? option, `qo${index}-${position}`)}</span>
                    {!en && question.optionsEn?.[position] && question.optionsEn[position].trim() !== option.trim() && <span className="dv-quiz-opt-ar" dir="rtl">{bidiNode(option, `qoa${index}-${position}`)}</span>}</button>)}
            </div>
            <div className="dv-done-row">
                <button type="button" className="dv-done-btn is-yes" onClick={advance} disabled={picked === null}>
                    {en ? (last ? 'Mark it' : 'Next') : (last ? 'صحّح' : 'التالي')}
                </button>
            </div>
        </>}

        {stage === 'result' && <>
            <div className="dv-quiz-score">
                <span className="dv-quiz-score-n">{en ? `${dvNum(score)} of ${dvNum(questions.length)}` : `${dvNum(score)} من ${dvNum(questions.length)}`}</span>
                <span className="dv-quiz-score-s">
                    {en ? (score === questions.length ? 'Every answer is right.' : score >= questions.length - 2 ? 'Very close. Review the ones below.' : 'Review the ones below and go back to the pages.')
                        : (score === questions.length ? 'كل الإجابات صح.' : score >= questions.length - 2 ? 'قريب جدًا، راجع اللي تحت.' : 'راجع اللي تحت وارجع للصفحات.')}
                </span>
            </div>
            <ol className="dv-quiz-review">
                {questions.map((item, position) => {
                    const right = answers[position] === item.answer;
                    return <li key={item.q} className={right ? 'is-right' : 'is-wrong'}>
                        <span className="dv-quiz-mark">{right ? '✓' : '✗'}</span>
                        <span className="dv-quiz-review-q" dir="ltr">{bidiNode(item.qEn ?? item.q, `rq${position}`)}</span>
                        {!en && item.qEn && item.qEn.trim() !== item.q.trim() && <span className="dv-quiz-review-q-ar" dir="rtl">{bidiNode(item.q, `rqa${position}`)}</span>}
                        {!right && <span className="dv-quiz-answer">{en ? 'Your answer: ' : 'إجابتك: '}{answers[position] >= 0 ? (en ? (item.optionsEn?.[answers[position]] ?? item.options[answers[position]]) : item.options[answers[position]]) : (en ? 'not chosen' : 'مش محددة')}</span>}
                        <span className="dv-quiz-correct">{en ? 'Correct: ' : 'الصح: '}<span dir="ltr">{item.optionsEn?.[item.answer] ?? item.options[item.answer]}</span>{!en && item.optionsEn?.[item.answer] && item.optionsEn[item.answer].trim() !== item.options[item.answer].trim() ? ' — ' + item.options[item.answer] : ''}</span>
                        <span className="dv-quiz-why" dir="ltr">{bidiNode(item.whyEn ?? item.why, `rw${position}`)}</span>
                        {!en && item.whyEn && item.whyEn.trim() !== item.why.trim() && <span className="dv-quiz-why-ar" dir="rtl">{bidiNode(item.why, `rwa${position}`)}</span>}
                        <Link className="dv-quiz-back" to={`/${item.subject}/${item.chapter}`}>{chapterName(item.subject, item.chapter)}</Link>
                    </li>;
                })}
            </ol>
            <div className="dv-done-row">
                <button type="button" className="dv-done-btn is-yes" onClick={start}>{en ? 'Try again' : 'جرّب تاني'}</button>
                <button type="button" className="dv-done-btn is-no" onClick={() => setStage('ask')}>{en ? 'Close' : 'اقفل'}</button>
            </div>
        </>}
    </div>;
}


type EnBlock = { type?: string; text?: string; rows?: string[][]; lines?: string[] };
type EnSection = { headingEn: string; blocks: EnBlock[]; arabic?: { ar: string; blocks: { t?: string; x?: string; lines?: string[] }[] } | null };
/* What the practice layer holds, and the sheet each row jumps to. */
const PRACTICE_ROWS: [string, string][] = [
    ['المصطلحات: الإنجليزي ومعاه العربي', 'dv-terms'],
    ['المصادر', 'dv-end'],
    ['الفيديوهات', 'dv-end'],
    ['أسئلة الاختيار من متعدد', 'dv-mcq'],
    ['الأسئلة المقالية', 'dv-essays'],
];

const PRACTICE_ROWS_EN: [string, string][] = [
    ['Terms', 'dv-terms'],
    ['Sources', 'dv-end'],
    ['Videos', 'dv-end'],
    ['Multiple choice', 'dv-mcq'],
    ['Essay questions', 'dv-essays'],
];

/* The English mirror is 13 MB of text that a student only asks for when they press
   «اقرأ بالإنجليزي». Loading it eagerly put the whole library in the first download, so it now
   arrives on demand; `enIndex` carries the only thing the page needs before that: which chapters
   have a mirror at all. */
const EN_INDEX: string[] = enIndexRaw as string[];
const EN: Record<string, { titleEn: string; sections: EnSection[] }> = {};
/* One file per chapter, English side. It used to be one file per subject, and before that all ten
   at once: a student reading biology-ch01 in English downloaded all sixteen biology chapters of it.
   The map is generated at build time beside the Arabic one, keyed the same way. */
const enLoadedChapters = new Map<string, Promise<void>>();
const loadEnglishChapter = (subjectKey: string, chapterId: string): Promise<void> => {
    const key = `${subjectKey}/${chapterId}`;
    if (EN[chapterId]) return Promise.resolve();
    const loader = chapterEnLoaders[key];
    if (!loader) return Promise.resolve();
    const already = enLoadedChapters.get(key);
    if (already) return already;
    /* A failed or hung load drops its entry and reports the failure, so the page can retry it and
       say so. Swallowing it here is what let a chapter render its headings with nothing under
       them: the wait had finished, so the page believed the English text had arrived. */
    const job = attempt(loader, 2).then((mod) => {
        const entry = (mod as { default?: unknown }).default ?? mod;
        EN[chapterId] = entry as { titleEn: string; sections: EnSection[] };
    }).catch((error) => { enLoadedChapters.delete(key); throw error; });
    enLoadedChapters.set(key, job);
    return job;
};

/* The English file keeps the writer's **bold** marks; render them as bold instead of printing them. */
/* A number range inside Arabic text must not break across a line at its dash: "5–" ending one
   line and "6 لتر" starting the next reads as a stray dash. Each run is isolated LTR and kept whole. */
/* «70S» in an Arabic cell came out as «S70»: the paragraph is RTL, the digits are weak, so the
   Latin letter jumped to the front. A cell that carries no Arabic letter reads left to right. */
const cellDir = (text: string): 'ltr' | 'auto' =>
    /[\u0621-\u064A]/.test(text) ? 'auto' : 'ltr';

/* A number or a Latin word inside Arabic text is its own run. It is isolated and left to right, and
   the punctuation that follows it belongs to the Arabic sentence, not to the Latin run: without this
   «Healthcare Quality And Practical Management In Dentistry.» broke the Arabic line and left the
   full stop on the wrong end. Every Arabic string in the library renders through this function, so
   the rule holds in the translation panels, the glossaries, the quiz explanations and the sources. */
const RUN = /(\d+(?:[.,]\d+)?(?:\s*[–-]\s*\d+(?:[.,]\d+)?)?\s*%?)|([A-Za-z][A-Za-z0-9]*(?:[ ,.'’&/+\-–][A-Za-z0-9]+)*)/g;
const arNumbers = (text: string) => text.split(RUN).map((piece, index) => {
    if (!piece) return null;
    if (/^\d/.test(piece)) return <bdi key={index} dir="ltr" style={{ whiteSpace: 'nowrap' }}>{piece}</bdi>;
    if (/^[A-Za-z]/.test(piece)) return <bdi key={index} dir="ltr" style={{ unicodeBidi: 'isolate' }}>{piece}</bdi>;
    return <React.Fragment key={index}>{piece}</React.Fragment>;
});


/* Abdullah's rule, 31 Dec: the explanation is English by default without exception, and the
   Arabic names in a glossary table live behind the translation button only. The English
   table therefore drops a column that is Arabic names (its header says so, or its cells are
   Arabic-dominant) and strips any Arabic run left inside a mixed cell, keeping the English
   beside it. Nothing is deleted: the Arabic panel under the section still renders the
   original table whole. */
const ARABIC_RUN = /[\u0600-\u06FF]+(?:\s+[\u0600-\u06FF]+)*/g;
const englishCell = (cell: string): string => {
    let out = String(cell ?? '').replace(ARABIC_RUN, ' ');
    out = out.replace(/«\s*»/g, ' ').replace(/\(\s*\)/g, ' ');
    out = out.replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
    out = out.replace(/^[—–\-/·\s]+/, '').replace(/[—–\-/·\s]+$/, '').trim();
    if (/^\((.+)\)$/.test(out)) out = out.slice(1, -1).trim();
    out = out.replace(/\b(called|is|as|it)\s+and\s+the\s+\w+\s+is$/i, '').trim();
    out = out.replace(/\b(called|is|as|it)$/i, '').trim();
    return out || '—';
};
const englishTableRows = (rows: string[][]): string[][] => {
    if (!rows.length) return rows;
    const width = Math.max(...rows.map((row) => row.length));
    const keep: number[] = [];
    for (let col = 0; col < width; col += 1) {
        const header = String(rows[0]?.[col] ?? '');
        const body = rows.slice(1).map((row) => String(row[col] ?? ''));
        const arabicLetters = body.join(' ').match(/[\u0600-\u06FF]/g)?.length ?? 0;
        const latinLetters = body.join(' ').match(/[A-Za-z]/g)?.length ?? 0;
        if (/arabic/i.test(header)) continue;
        if (arabicLetters > 0 && arabicLetters > latinLetters && width > 1) continue;
        keep.push(col);
    }
    const cols = keep.length ? keep : rows[0].map((_, col) => col);
    return rows.map((row) => cols.map((col) => englishCell(String(row[col] ?? ''))));
};

/* Latin punctuation written with a space in front of it reads as a gap in the Arabic line:
   «transverse , horizontal» becomes «transverse, horizontal». Only a Latin letter, digit or closing
   bracket before the space is touched, so Arabic punctuation keeps its own spacing. */
const fixLatinPunct = (text: string) => text.replace(/([A-Za-z0-9)]) +([,;:.!?])(?=[\s\u0600-\u06FF]|$)/g, '$1$2');
const renderBold = (text: string) => fixLatinPunct(text).split(/\*\*(.+?)\*\*/g).map((part, index) => {
    /* a bracketed Latin group in a table cell or a bold run is one unbreakable unit too */
    const body = /\([^()]*[A-Za-z][^()]*\)/.test(part)
        ? part.split(/(\([^()]*[A-Za-z][^()]*\):?)/g).map((piece, pieceIndex) => (
            /^\([^()]*[A-Za-z][^()]*\):?$/.test(piece)
                ? <bdi key={`b${index}-${pieceIndex}`} dir="ltr" className="dv-paren">{arNumbers(piece)}</bdi>
                : <React.Fragment key={`t${index}-${pieceIndex}`}>{arNumbers(piece)}</React.Fragment>
        ))
        : arNumbers(part);
    return index % 2 === 1 ? <b key={index}>{body}</b> : <span key={index}>{body}</span>;
});

/* English body for the chapters that have one, with the chapter's own current Arabic under it on demand.
   Arabic is read from the live chapter data and paired to the English by section title, never by position,
   so an Arabic edit shows up here at once and an Arabic section the English file never had still renders. */
const normAr = (text?: string) => (text ?? '').replace(/\s+/g, ' ').trim();

type ReaderFigure = {
    /* a drawing whose text is inside the picture ships one file per language: the Arabic url
       above and urlEn here. Nothing else in the library carries text inside the image, so a
       figure without urlEn falls back to url and behaves exactly as it did before. */
    urlEn?: string;
    url: string; caption: string; credit?: string; narrow?: boolean; maxWidth?: number;
    key?: { n: number; ar: string; en: string }[];
    labels?: { ar: string; en: string }[];
    marks?: { n: number; x: number; y: number }[];
    section?: number;
};

/* The English file carries the English text only, so the figures live on the Arabic chapter and
   are rendered here from it. A student reading in English used to read a chapter with no drawing
   at all, which is the one thing a picture library cannot afford. */
function EnglishBody({ id, arabic, figures = [], titleAr = '', titleEn = '' }: { id: string; arabic: { ar: string; blocks: { t?: string; x?: string; lines?: string[] }[] }[]; figures?: ReaderFigure[]; titleAr?: string; titleEn?: string }) {
    const [showArabic, setShowArabic] = useState(false);
    /* A section's translation opens under that section, not in place of the page: the English
       is what he reads, and the Arabic is what he drops into when a sentence does not land. */
    const [openSections, setOpenSections] = useState<Record<number, boolean>>({});
    const entry = EN[id];
    if (!entry) return null;
    const live = arabic ?? [];
    const liveIndex = new Map<string, number>();
    live.forEach((section, index) => {
        const key = normAr(section.ar);
        if (key && !liveIndex.has(key)) liveIndex.set(key, index);
    });
    const pairs = entry.sections.map((section) => {
        const key = normAr(section.arabic?.ar);
        const at = key ? liveIndex.get(key) : undefined;
        return { section, at: typeof at === 'number' ? at : -1 };
    });
    const used = new Set(pairs.filter((pair) => pair.at >= 0).map((pair) => pair.at));
    /* A section whose Arabic heading was never written down still has its Arabic text in the
       chapter, in the chapter's own order. When the two lists are the same length, an English
       section with no matching heading takes the Arabic section at its own position, so no
       section is left with nothing to show; a chapter whose structure really differs still
       falls back to the whole Arabic below. */
    if (live.length === pairs.length) {
        pairs.forEach((pair, index) => {
            if (pair.at >= 0 || used.has(index)) return;
            pair.at = index;
            used.add(index);
        });
    }
    /* When the English file was written against a different Arabic structure, per-section pairing would put
       most of the chapter in the wrong place. Then the Arabic is shown whole, in the chapter's own order. */
    const paired = used.size;
    const wholeArabic = live.length > 0 && paired * 2 < live.length;
    const arabicOnly = wholeArabic ? [] : live.map((section, index) => ({ section, index })).filter((row) => !used.has(row.index));
    let cursor = 0;
    const takeArabicOnlyBefore = (limit: number) => {
        const rows = [];
        while (cursor < arabicOnly.length && (limit < 0 || arabicOnly[cursor].index < limit)) {
            rows.push(arabicOnly[cursor]);
            cursor += 1;
        }
        return rows;
    };
    const renderArabicOnly = (rows: { section: { ar: string; blocks: { t?: string; x?: string; lines?: string[] }[] }; index: number }[]) => rows.map((row) => (
        <section className="dv-en-sec" key={`ar-only-${row.index}`}>
            <h2 className="dv-en-h" dir="rtl">{arNumbers(row.section.ar)}</h2>
            {row.section.blocks.filter((block) => (block.x ?? '').trim().length > 0 || block.t === 'table' || block.t === 'mindmap' || block.t === 'map').map((block, position) => (
                block.t === 'mindmap' || block.t === 'map'
                    ? (() => {
                        const mind = block as { hub?: { ar?: string }; branches?: { ar?: string; items?: { ar?: string }[] }[] };
                        return <div className="dv-en-ar" dir="rtl" key={position}>
                            {mind.hub?.ar && <p className="dv-en-ar"><b>{renderBold(mind.hub.ar)}</b></p>}
                            {(mind.branches ?? []).map((branch, branchIndex) => <div key={branchIndex}>
                                {branch.ar && <p className="dv-en-ar"><b>{renderBold(branch.ar)}</b></p>}
                                {(branch.items ?? []).map((item, itemIndex) => <p className="dv-en-ar" key={itemIndex}>{renderBold(item.ar ?? '')}</p>)}
                            </div>)}
                        </div>;
                    })()
                : block.t === 'table'
                    ? <div className="dv-table-wrap" dir="rtl" key={position}><table className="dv-table">
                        <tbody>
                            {(block.rows ?? []).map((row, rowIndex) => <tr key={rowIndex}>
                                {row.map((cell, cellIndex) => rowIndex === 0
                                    ? <th key={cellIndex} dir="auto">{renderBold(cell)}</th>
                                    : <td key={cellIndex} dir="auto">{renderBold(cell)}</td>)}
                            </tr>)}
                        </tbody>
                    </table></div>
                    : <p className="dv-en-ar" dir="rtl" key={position}>{renderBold(block.x ?? '')}</p>
            ))}
        </section>
    ));
    return <div className="dv-en">
        <div className="dv-en-head">
            <span className="dv-en-title">English</span>
            <button type="button" className="dv-en-toggle" aria-pressed={showArabic} onClick={() => setShowArabic((value) => !value)}>
                {showArabic ? 'إخفاء كل الترجمات' : 'افتح الترجمة كلها'}
            </button>
        </div>
        {/* The chapter's own name is the page's main heading: the English reader used to open on a
            section list with no h1 at all, so a screen reader started at the first section and a
            search engine saw no title in the content. */}
        <div className="dv-en-title-block">
            <h1 className="dv-en-h1" dir="ltr" title={titleAr || undefined}>{titleEn || id}</h1>
            {/* The English view carries no Arabic, so the Arabic name of the chapter is not printed
                under the English one; the Arabic view is where the Arabic name lives. */}
            <ChapterAudioBlock id={id} en />
        </div>
        {pairs.map(({ section, at }, index) => {
            const arabicSection = !wholeArabic && at >= 0 ? live[at] : undefined;
            const onlyHere = takeArabicOnlyBefore(at);
            return <div key={index}>
                {showArabic && renderArabicOnly(onlyHere)}
                <section className="dv-en-sec" id={`en-sec-${index}`}>
                    <h2 className="dv-en-h" dir="ltr"><span className="dv-en-num">{index + 1}.</span> {renderBold(section.headingEn)}</h2>
                    {section.blocks.map((block, position) => {
                        /* pair by position over ALL blocks: filtering to text-only blocks first
                           dropped every Arabic table and shifted the rest under the wrong English. */
                        const arBlock = arabicSection?.blocks?.[position];
                        const kind = block.type ?? 'paragraph';
                        return <React.Fragment key={position}>
                        <div className={`dv-en-block is-${kind}`}>
                            {kind === 'sub'
                                ? <h3 className="dv-en-sub" dir="ltr">{renderBold(block.text ?? '')}</h3>
                                : kind === 'mindmap'
                                    /* the drawn map carries its own two languages, so the English sheet draws
                                       the same board the Arabic one does instead of an empty paragraph */
                                    ? <MindMapBoard hub={block.hub} branches={block.branches} en />
                                    : kind === 'map'
                                    /* The English side had no mind-map branch at all. A map block fell through to the
                                       paragraph case and printed block.text, which a map block does not carry, so every
                                       English reader got an empty line under the heading and only the summary below it,
                                       even in the chapters whose English tree was already written out in full.
                                       A map block with no tree in it draws nothing rather than an empty frame. */
                                    ? ((block.lines ?? []).some((line) => line.trim().length > 0)
                                        ? <div className="dv-en-map" dir="ltr"><MindMap lines={(block.lines ?? []).filter((line) => line.trim().length > 0)} terms={[]} idPrefix={`en-map-${index}-${position}`} /></div>
                                        : null)
                                    : kind === 'table'
                                    /* the wrapper is what keeps a wide table inside the page: without it the
                                       table drew 413px wide inside a 328px column and ran off the screen */
                                    ? <div className="dv-table-wrap is-en" dir="ltr"><table className="dv-en-table"><tbody>
                                        {englishTableRows(block.rows ?? []).map((row, rowIndex, rows) => <tr key={rowIndex}>
                                            {row.map((cell, cellIndex) => rowIndex === 0
                                                ? <th key={cellIndex}>{renderBold(cell)}</th>
                                                : <td key={cellIndex} data-label={(rows[0] ?? []).length > 2 && cellIndex > 0 ? String(rows[0]?.[cellIndex] ?? '') : undefined}>{renderBold(cell)}</td>)}
                                        </tr>)}
                                    </tbody></table></div>
                                    : <p className={`dv-en-text${kind === 'bullet' ? ' is-bullet' : ''}`} dir="ltr">{renderBold(block.text ?? '')}</p>}

                        </div>
                        {figures.filter((figure) => figure.section === at + 1 && figure.section_index === position).map((figure, figureIndex) => <FigureBlock
                            key={`en-fig-in-${index}-${position}-${figureIndex}`}
                            figure={figure}
                            preferEn
                            englishView
                            idPrefix={`en-${id}-${index}-${position}-${figureIndex}`}
                        />)}
                        </React.Fragment>;
                    })}
                    {(showArabic || openSections[index]) && arabicSection && <div className="dv-en-tr" dir="rtl">
                        <span className="dv-en-tr-h">{renderBold(arabicSection.ar)}</span>
                        {arabicSection.blocks.filter((block) => (block.x ?? '').trim().length > 0 || block.t === 'table' || block.t === 'mindmap' || block.t === 'map').map((block, position) => (
                            block.t === 'mindmap' || block.t === 'map'
                                ? (() => {
                                    const mind = block as { hub?: { ar?: string }; branches?: { ar?: string; items?: { ar?: string }[] }[] };
                                    return <div className="dv-en-ar" dir="rtl" key={position}>
                                        {mind.hub?.ar && <p className="dv-en-ar"><b>{renderBold(mind.hub.ar)}</b></p>}
                                        {(mind.branches ?? []).map((branch, branchIndex) => <div key={branchIndex}>
                                            {branch.ar && <p className="dv-en-ar"><b>{renderBold(branch.ar)}</b></p>}
                                            {(branch.items ?? []).map((item, itemIndex) => <p className="dv-en-ar" key={itemIndex}>{renderBold(item.ar ?? '')}</p>)}
                                        </div>)}
                                    </div>;
                                })()
                            : block.t === 'table'
                                ? <div className="dv-table-wrap" dir="rtl" key={position}><table className="dv-table">
                                    <tbody>
                                        {(block.rows ?? []).map((row, rowIndex) => <tr key={rowIndex}>
                                            {row.map((cell, cellIndex) => rowIndex === 0
                                                ? <th key={cellIndex} dir={cellDir(String(cell ?? ''))}>{renderBold(cell)}</th>
                                                : <td key={cellIndex} dir={cellDir(String(cell ?? ''))}><bdi dir={cellDir(String(cell ?? ''))}>{renderBold(cell)}</bdi></td>)}
                                        </tr>)}
                                    </tbody>
                                </table></div>
                                : <p className="dv-en-ar" dir="rtl" key={position}>{renderBold(block.x ?? '')}</p>
                        ))}
                    </div>}
                    {!showArabic && arabicSection && <button
                        type="button"
                        className="dv-en-tr-btn"
                        aria-expanded={Boolean(openSections[index])}
                        onClick={() => setOpenSections((value) => ({ ...value, [index]: !value[index] }))}
                    >{openSections[index] ? 'إخفاء الترجمة' : 'انقر للترجمة'}</button>}
                </section>
                {figures.filter((figure) => figure.section === at + 1 && typeof figure.section_index !== 'number').map((figure, figureIndex) => <FigureBlock
                    key={`en-fig-${index}-${figureIndex}`}
                    figure={figure}
                    preferEn
                    englishView
                    idPrefix={`en-${id}-${index}-${figureIndex}`}
                />)}
            </div>;
        })}
        {figures.filter((figure) => typeof figure.section !== 'number').map((figure, figureIndex) => <FigureBlock
            key={`en-fig-rest-${figureIndex}`}
            figure={figure}
            preferEn
            englishView
            idPrefix={`en-${id}-rest-${figureIndex}`}
        />)}
        {showArabic && wholeArabic && <div className="dv-en-whole">
            <h3 className="dv-en-h" dir="rtl">الشابتر بالعربي</h3>
            {renderArabicOnly(live.map((section, index) => ({ section, index })))}
        </div>}
        {showArabic && renderArabicOnly(takeArabicOnlyBefore(-1))}
    </div>;
}

function ChapterDone({ id, nextChapter, prevChapter, base = '/histology', questions, lang = 'ar' }: { id: string; nextChapter?: Chapter; prevChapter?: Chapter; base?: string; questions?: QuizItem[]; lang?: 'ar' | 'en' }) {
    const progress = useChapterProgress();
    const finished = progress.isDone(id);
    /* The record is in this page's memory the moment he marks the chapter, and a link is a fresh
       load of the page: so the address is written here, where the record actually is, and not on
       a progress page he would have to reach through a reload that had already lost it. */
    /* Anyone who has finished a chapter at all gets the button on the page he is on: the record is
       not tied to the chapter he happens to be reading. */
    const recordCode = addressCode();
    const addressLink = recordCode ? pathWithCode(`${base}/${id}`, recordCode) : '';
    const [codeCopied, setCodeCopied] = useState(false);
    const copyCode = async () => {
        try {
            await navigator.clipboard.writeText(recordCode);
            setCodeCopied(true);
            window.setTimeout(() => setCodeCopied(false), 2500);
        } catch {
            /* the frame refuses the clipboard: the link above is the way that always works */
        }
    };
    /* The chain he asked for: finished? -> would you like to test yourself? -> the chapter's own questions. */
    const [step, setStep] = useState<'ask' | 'try' | 'quiz' | 'quiet' | 'scored'>('ask');
    const quiz = questions ?? [];
    const canQuiz = quiz.length > 0;
    /* The English view shows no Arabic: this card is part of the chapter, so its words follow the
       language the chapter is being read in. */
    const en = lang === 'en';

    const openQuiz = () => setStep('quiz');

    return <div className="dv-done-card">
        {step !== 'quiz' && <>
            <h3 className="dv-done-h">{en ? 'Have you finished this chapter?' : 'هل أنهيت الشابتر؟'}</h3>
        {addressLink && <div className="dv-link-code">
            <Link className="file-button is-compact" data-variant="primary" to={addressLink}>{en ? 'Update my progress link' : 'حدّث لينك تقدّمي'}</Link>
            <button type="button" className="dv-en-tr-btn" onClick={copyCode}>{codeCopied ? (en ? 'Copied ✓' : 'اتنسخ ✓') : (en ? 'Copy my progress code' : 'انسخ كود تقدّمي')}</button>
            <span className="dv-link-code-note">{en ? 'Press «Update my progress link» and the address above carries what you finished, so any reload or bookmark brings it back. If you are closing the page, copy the code and keep it with you.' : arNumbers('دوس «حدّث لينك تقدّمي» والعنوان فوق هيبقى شايل اللي خلصته، وبعدها أي reload أو bookmark بيرجّعه. ولو هتقفل الصفحة، انسخ الكود وخليه معاك.')}</span>
        </div>}
        {finished && recordCode && <div className="dv-code-once">
            <span className="dv-code-once-h">{en ? 'This is your progress code' : 'ده كود تقدّمك'}</span>
            <code className="dv-code-once-v" dir="ltr">{recordCode}</code>
            <span className="dv-code-once-n">{en ? 'It brings back what you finished on any other device, and after any library update. Take it with you or send it to yourself before you close.' : 'بيه بترجع اللي خلصته على أي جهاز تاني، وبعد أي تحديث للمكتبة. خُده معاك أو ابعته لنفسك قبل ما تقفل.'}</span>
        </div>}
            {finished
                ? <p className="dv-done-state">{en ? '✓ This chapter is marked finished, and the mark shows in the chapter list.' : '✓ متسجل إنك خلصت الشابتر ده، والعلامة ظاهرة في قايمة الفصول.'}</p>
                : <p className="dv-done-state">{en ? 'Press yes so it is marked finished in the chapter list, and the next chapter opens for you.' : 'دوس نعم عشان يتعلّم إنه خلص في قايمة الفصول، ويظهرلك الشابتر اللي بعده.'}</p>}

            {step === 'ask' && !finished && <div className="dv-done-row">
                <button type="button" className="dv-done-btn is-yes" onClick={() => {
                    progress.mark(id);
                    /* The quiz may already have been answered on the chapter page, above this card.
                       Marking the chapter finished then completes the promise on the progress page:
                       the score from those answers is recorded now, not asked for a second time. */
                    const saved = answersOf(id);
                    const answeredAll = quiz.length > 0 && quiz.every((_, position) => saved[position] !== undefined);
                    if (answeredAll) {
                        const score = quiz.reduce((total, question, position) => total + (saved[position] === question.answer ? 1 : 0), 0);
                        recordQuiz(id, score, quiz.length);
                        setStep('scored');
                        return;
                    }
                    setStep(canQuiz ? 'try' : 'ask');
                }}>{en ? 'Yes' : 'نعم'}</button>

            {step === 'scored' && <p className="dv-done-note">{en ? 'Your score from the chapter questions is recorded and shows on the progress page.' : 'اتسجلت درجتك من إجاباتك على أسئلة الشابتر، وهي ظاهرة في صفحة التقدّم.'}</p>}
                <button type="button" className="dv-done-btn is-no" onClick={() => setStep('quiet')}>{en ? 'Not yet' : 'لسه'}</button>
            </div>}

            {step === 'try' && canQuiz && <>
                <p className="dv-done-note dv-try-q">{en ? 'Would you like to test yourself?' : 'تحب تجرّب نفسك؟'}</p>
                <div className="dv-done-row">
                    <button type="button" className="dv-done-btn is-yes" onClick={openQuiz}>{en ? 'Yes' : 'نعم'}</button>
                    <button type="button" className="dv-done-btn is-no" onClick={() => setStep('quiet')}>{en ? 'No' : 'لا'}</button>
                </div>
            </>}

            {step === 'quiet' && <>
                <p className="dv-done-note">{en ? 'Fine, the chapter is left unmarked. You can come back to it any time.' : 'تمام، سيبنا الشابتر من غير علامة. تقدر ترجعله في أي وقت.'}</p>
                {canQuiz && <button type="button" className="dv-quiet-quiz" onClick={openQuiz}>{en ? `Would you like to test yourself on this chapter? (${quiz.length} questions)` : `تحب تجرّب نفسك في الشابتر ده؟ (${dvNum(quiz.length)} سؤال)`}</button>}
            </>}

            {/* next and previous are part of reading in order, so they are always here and do
                not wait for an answer to «هل أنهيت الشابتر؟» */}
            {(prevChapter || nextChapter) && <div className="dv-done-row">
                {prevChapter && <Link className="file-button is-compact" data-variant="secondary" to={`${base}/${prevChapter.id}`}>{en ? 'Previous chapter: ' : 'الشابتر اللي قبله: '}{prevChapter.en}</Link>}
                {nextChapter && <Link className="file-button is-compact" data-variant="primary" to={`${base}/${nextChapter.id}`}>{en ? 'Next chapter: ' : 'الشابتر اللي بعده: '}{nextChapter.en}</Link>}
            </div>}
            {(finished || step === 'quiet') && <div className="dv-done-row">
                <button type="button" className="dv-done-undo" onClick={() => { progress.unmark(id); setStep('ask'); }}>{en ? 'Remove the mark' : 'شيل العلامة'}</button>
            </div>}
        </>}

        {step === 'quiz' && canQuiz && <ChapterQuiz id={id} questions={quiz} startNow lang={lang} />}
    </div>;
}

type ReaderPage =
    | { kind: 'title' }
    | { kind: 'types' }
    | { kind: 'section'; section: Section }
    | { kind: 'end' };

function useChapterContent(subject: string, id: string) {
    const [map, setMap] = useState<ChapterMap | null>(null);
    useEffect(() => {
        let alive = true;
        /* The text lands first and the chapter's own pictures follow, so a slow picture never
           holds up the words. The second set carries the same chapters and exists only to
           re-render once the figures are in memory. */
        loadChapters(subject)
            .then((loaded) => {
                if (!alive) return;
                setMap(loaded);
                ensureFiguresFor(subject, id)
                    .then(() => { if (alive) setMap({ ...loaded }); })
                    .catch(() => undefined);
            })
            .catch(() => { if (alive) setMap({}); });
        return () => { alive = false; };
    }, [subject, id]);
    return map;
}

function ChapterReader({ id }: { id: string }) {
    const chaptersContent = useLazyTable<Record<string, { sections?: Section[] }>>('chapters', () => import('./chapter').then((m) => m.chaptersContent as never), {});
    const chapterQuiz = useLazyTable<Record<string, ChapterQuestion[]>>('quiz', () => import('./quiz').then((m) => m.chapterQuiz as never), {});
    const arabicVideos = useLazyTable<Record<string, { url: string; title: string; titleEn?: string; channel: string; channelEn?: string; duration?: string; note?: string; noteEn?: string; match?: string; also?: { url: string; title: string; titleEn?: string; channel: string; channelEn?: string; note?: string; noteEn?: string }[] }>>('aravideos', () => import('./videos-ar').then((m) => m.arabicVideos as never), {});
    const map = useChapterContent('histology', id);
    const rich = map ? map[id] : undefined;
    if (!map) return <div className="dv-loading">جاري تحميل الشابتر…</div>;
    if (rich) return <RichChapterReader id={id} data={rich} />;
    const sections = chaptersContent[id] ?? [];
    const videos = chapterVideos[id] ?? [];
    const pdf = chapterPdf[id];
    const chapter = chapters.find((item) => item.id === id);

    const pages: ReaderPage[] = [{ kind: 'title' }];
    if (id === 'epithelium') pages.push({ kind: 'types' });
    sections.forEach((section) => pages.push({ kind: 'section', section }));
    pages.push({ kind: 'end' });

    const total = pages.length;

    const chapterIndex = chapters.findIndex((item) => item.id === id);
    const nextChapter = chapterIndex >= 0 ? chapters[chapterIndex + 1] : undefined;

    const runningHead = <header className="dv-sheet-run">
        <span>{chapter?.ar ?? 'Histology'}</span>
        <span className="en">{chapter?.en ?? 'Histology'}</span>
    </header>;

    const pageNumber = (position: number) => <div className="dv-sheet-foot dv-foot3">
        <span className="dv-foot-brand">Dentaverse Library</span>
        <span className="dv-foot-num">{dvNum(position + 1)} / {dvNum(total)}</span>
        <span className="dv-foot-subject">Histology</span>
    </div>;

    return <div className="dv-reader dv-reader-scroll">
        {pages.map((current, index) => <React.Fragment key={index}>
        {current.kind === 'title' && <article className="dv-sheet dv-sheet-title dv-opener">
            <div className="dv-opener-mark">
                <span className="dv-mark">Dentaverse Library</span>
                <img className="dv-opener-logo" src={logo} alt="Dentaverse" width={18} height={18} />
            </div>
            <h1 className="dv-opener-ar">{chapter?.ar}</h1>
            <span className="dv-opener-en">{chapter?.en}</span>
            <span className="dv-opener-rule" />
            <span className="dv-opener-count">{dvNum(sections.length)} أقسام بالعربي، والمصطلحات بالإنجليزي · {dvNum(total)} صفحة</span>
            <div className="dv-toc">
                <span className="dv-toc-h">في الشابتر</span>
                <ul>
                    {sections.map((section) => <li key={section.id}>
                        <span className="dv-toc-ar">{section.ar}</span>
                        <span className="dv-toc-dots" />
                        <span className="dv-toc-en">{section.en}</span>
                    </li>)}
                </ul>
            </div>
            {pdf && <div className="dv-download">
                <ButtonLink href={pdf} variant="secondary" compact>تحميل الشابتر PDF</ButtonLink>
                <span className="dv-download-note">ملف كامل بالعربي ومصطلحاته بالإنجليزي · يفتح في Google Drive بحساب a98ala@gmail.com</span>
            </div>}
        </article>}

        {current.kind === 'types' && <article className="dv-sheet">
            <h2 className="dv-sheet-h2">أنواع النسيج الطلائي</h2>
            <span className="dv-sheet-h2-en">Epithelium types</span>
            <EpitheliumTypes />
            <p className="dv-p">أشكال بتتكرر في الأسئلة، والفرق بينها في حاجتين: عدد الطبقات وشكل الخلية.</p>
            <p className="dv-p-en">Shapes that keep coming up in questions; what separates them is the number of layers and the cell shape.</p>
        </article>}

        {current.kind === 'section' && <article className="dv-sheet">
            <h2 className="dv-sheet-h2">{current.section.ar}</h2>
            <span className="dv-sheet-h2-en">{current.section.en}</span>
            {current.section.image && <FigureBlock
                idPrefix={`${id}-s${index}`}
                figure={{
                    url: current.section.image.src,
                    caption: current.section.image.alt,
                    key: current.section.image.key,
                    marks: current.section.image.marks,
                }}
            />}
            {current.section.bodyAr.map((paragraph) => <p className="dv-p" key={paragraph}>{paragraph}</p>)}
            {current.section.pointsAr && <ul className="dv-points">
                {current.section.pointsAr.map((point) => <li key={point}>{point}</li>)}
            </ul>}
            {current.section.bodyEn.map((paragraph) => <p className="dv-p-en" key={paragraph}>{paragraph}</p>)}
            {current.section.pointsEn && <ul className="dv-points-en">
                {current.section.pointsEn.map((point) => <li key={point}>{point}</li>)}
            </ul>}
            {current.section.image && <Caption>{current.section.image.credit}</Caption>}
        </article>}

        {current.kind === 'end' && <article className="dv-sheet dv-sheet-title">
            <span className="dv-sheet-kicker">آخر الشابتر</span>
            <h2 className="dv-sheet-h2">خلص {chapter?.ar}</h2>
            <span className="dv-sheet-h2-en">{chapter?.en}</span>
            {arabicVideos[id] && <a className="dv-video-row is-ar" href={arabicVideos[id].url} target="_blank" rel="noopener noreferrer">
                <span className="dv-video-play" aria-hidden="true" />
                <span className="dv-video-row-text">
                    <span className="dv-video-row-h">شرح عربي{arabicVideos[id].match === 'closest' && <span className="dv-video-tag">أقرب حاجة</span>}</span>
                    <span className="dv-video-row-t"><bdi>{practiceLayer ? (arabicVideos[id].titleEn || arabicVideos[id].title) : arNumbers(arabicVideos[id].title)}</bdi> · <bdi>{practiceLayer ? (arabicVideos[id].channelEn || arabicVideos[id].channel) : arabicVideos[id].channel}</bdi> · <bdi dir="ltr">{arabicVideos[id].duration}</bdi></span>
                    {arabicVideos[id].note && <span className="dv-video-row-note">{arabicVideos[id].note}</span>}
                </span>
            </a>}
            {videos.length > 0 && <div className="dv-videos">
                <h3 className="dv-videos-h">فيديوهات الشابتر</h3>
                <ul className="dv-video-links">
                    {videos.map((video) => <li key={video.url}>
                        <a className="dv-video-link" href={video.url} target="_blank" rel="noopener noreferrer">{video.channel}</a>
                        {video.gap && <span className="dv-video-gap">ناقص: {video.gap}</span>}
                    </li>)}
                </ul>
            </div>}
            {id === 'epithelium' && <div className="dv-list dv-sheet-list">
                {chapterQuiz.epithelium && <Item
                    name="اختبر نفسك"
                    detail={`${questionsLine(chapterQuiz.epithelium.length)} على الفصل بتصحيح فوري وتعليل`}
                    action={<Link className="file-button is-compact" data-variant="primary" to="/histology/epithelium/quiz">ابدأ الاختبار</Link>}
                />}
                <Item
                    name="ورقة ليلة الامتحان"
                    detail="صفحة واحدة للطباعة، ونسختها PDF في المحادثة"
                    action={<Link className="file-button is-compact" data-variant="secondary" to="/histology/epithelium/sheet">افتح الورقة</Link>}
                />
                <Item
                    name="خطة المذاكرة"
                    detail="لو عايز تقسّم الفصول على الأيام لحد الامتحان"
                    action={<Link className="file-button is-compact" data-variant="secondary" to="/plan">افتح الخطة</Link>}
                />
            </div>}
            {id !== 'epithelium' && <p className="dv-sheet-lead">الاختبار وورقة المراجعة موجودين لفصل Epithelium بس دلوقتي.</p>}
            <ChapterDone id={id} nextChapter={nextChapter} questions={chapterQuiz[id]} />
            <div className="dv-actions-row">
                <Link className="file-button is-compact" data-variant="secondary" to="/histology">ارجع للفصول</Link>
            </div>
        </article>}

        </React.Fragment>)}
    </div>;
}


/** Wraps the chapter's own terms wherever they appear in a paragraph, so the meaning is one tap away.
    Only a whole word is ever wrapped: matching inside a longer word used to split it, so
    «heterochromatin» came out as «chromatinhetero» on an RTL line. */
function withTerms(text: string, terms: { ar: string; en: string }[], keyPrefix: string): React.ReactNode {
    const wanted = new Map<string, { ar: string; en: string }>();
    terms.forEach((term) => {
        if (term.en && term.en.length >= 4) wanted.set(term.en.toLowerCase(), term);
        if (term.ar && term.ar.length >= 4) wanted.set(term.ar, term);
    });
    if (wanted.size === 0) return text;
    const parts = text.split(/(\p{L}[\p{L}\p{M}]*)/u);
    return parts.map((part, index) => {
        const hit = wanted.get(part) ?? wanted.get(part.toLowerCase());
        if (!hit) return <React.Fragment key={`${keyPrefix}-${index}`}>{part}</React.Fragment>;
        return <button
            key={`${keyPrefix}-${index}`}
            type="button"
            className="dv-term-hit-word"
            onClick={(event) => {
                const parent = (event.currentTarget.parentElement as HTMLElement | null);
                const already = parent?.querySelector('.dv-term-pop');
                if (already) { already.remove(); return; }
                const pop = document.createElement('span');
                pop.className = 'dv-term-pop';
                pop.textContent = `${hit.ar} · ${hit.en}`;
                event.currentTarget.insertAdjacentElement('afterend', pop);
            }}
        >{part}</button>;
    });
}

/** Credits the library writes itself. The Arabic is what the Arabic page prints; the English
    view prints the English line, because a reader there cannot read the Arabic one. */
const LIBRARY_CREDITS_EN: Record<string, string> = {
    'رسم توضيحي من إعداد المكتبة': 'Illustration prepared by the library',
    'رسم توضيحي من إعداد المكتبة · © Dentaverse Library': 'Illustration prepared by the library · © Dentaverse Library',
};

/** A credit line names the author and the licence. Some figures carry the licence in its own
    field instead of inside the credit text, so it is added here: a picture is never shown
    without the licence it came under, on the page or in print. */
function creditWithLicense(credit: string | undefined, license: string | undefined): string {
    const line = String(credit ?? '').trim();
    const licence = String(license ?? '').trim();
    if (!licence) return line;
    const flat = (text: string) => text.toLowerCase().replace(/\s+/g, ' ').trim();
    if (flat(line).includes(flat(licence))) return line;
    return line ? `${line} · ${licence}` : licence;
}

/** A table that only some routes read, fetched once and shared by every component that asks. */
const tableCache = new Map<string, unknown>();
function useLazyTable<T>(key: string, load: () => Promise<T>, empty: T): T {
    const [value, setValue] = useState<T>(() => (tableCache.has(key) ? (tableCache.get(key) as T) : empty));
    useEffect(() => {
        if (tableCache.has(key)) return undefined;
        let live = true;
        load().then((data) => { tableCache.set(key, data); if (live) setValue(data); }).catch(() => {});
        return () => { live = false; };
    }, [key]);
    return value;
}

/** A figure that opens bigger on tap, with its numbered key wired to the numbers. */
function FigureBlock({ figure, idPrefix, showArabic = true, preferEn = false, englishView = false }: { figure: { url: string; urlEn?: string; caption: string; credit?: string; license?: string; source_url?: string; narrow?: boolean; maxWidth?: number; key?: { n: number; ar: string; en: string }[]; labels?: { ar: string; en: string }[]; marks?: { n: number; x: number; y: number }[] }; idPrefix: string; preferEn?: boolean; englishView?: boolean }) {
    const [zoomed, setZoomed] = useState(false);
    /* Whether the picture itself has arrived: the reserved box shows a placeholder until it does. */
    const [loaded, setLoaded] = useState(false);
    /* Fit or the drawing's own size. A visible + and − step between them; the double tap stays as a
       shortcut for anyone who finds it, but it is never the only way to reach the detail. */
    const [zoomActual, setZoomActual] = useState(false);
    useEffect(() => {
        if (!zoomed) { setZoomActual(false); return; }
        /* Escape closes from any zoom level, whatever has focus inside the overlay */
        const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setZoomed(false); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [zoomed]);
    const [hot, setHot] = useState<number | null>(null);
    const [captionText, splitCredit] = splitCaption(figure.caption);
    /* The English caption table is 102 KB and only a figure needs it, so it is fetched when the
       first figure renders rather than shipped with every page. */
    const [enTable, setEnTable] = useState<Record<string, string> | null>(null);
    useEffect(() => {
        if (enTable) return undefined;
        let live = true;
        import('./content/figure-captions-en.json').then((mod) => { if (live) setEnTable((mod.default || mod) as Record<string, string>); }).catch(() => {});
        return () => { live = false; };
    }, [enTable]);
    const enCaption = (enTable && enTable[figure.url]) || '';
    /* A credit line names the source and the licence. The address belongs in the source link,
       so a URL pasted into the credit text is stripped here and the link below carries it. */
    const creditRaw = ((figure as { credit?: string }).credit || splitCredit).replace(/\s*[\u00b7,\u2013\u2014-]\s*https?:\/\/\S+/g, '').trim();
    /* The link already goes to Commons, so the source is named once, inside the link:
       a credit that ends with the source name drops that tail instead of saying it twice. */
    const namesCommons = /Wikimedia Commons|ويكيميديا كومنز/.test(creditRaw);
    const credit = namesCommons
        ? creditRaw.replace(/(?:\s*[·,]\s*Wikimedia Commons|\s*،\s*(?:عبر\s*)?ويكيميديا كومنز)\s*$/, '').trim()
        : creditRaw;
    const creditLinkLabel = namesCommons ? (englishView ? 'Source on Wikimedia Commons' : 'المصدر على ويكيميديا كومنز') : (englishView ? 'Source' : 'المصدر');
    /* Credits are written in Arabic in the content files, with the source and the licence phrase
       mixed in. The English view says the same credit in English: the phrases below are the whole
       vocabulary those credits use, and each one is replaced, never added to. */
    const englishCredit = (text: string): string => text
        .replace(/ملك عام\s*\(\s*Public domain\s*\)/gi, 'Public domain')
        .replace(/ملك عام\s*\(\s*public domain\s*\)/gi, 'Public domain')
        .replace(/ملك عام/gi, 'Public domain')
        .replace(/رسم توضيحي من إعداد المكتبة/g, 'Illustration prepared by the library')
        .replace(/غير معروف/g, 'Unknown')
        .replace(/علاء/g, 'Alaa')
        .replace(/عبر ويكيميديا كومنز/g, 'via Wikimedia Commons')
        .replace(/ويكيميديا كومنز/g, 'Wikimedia Commons')
        .replace(/رخصة/g, 'licence')
        .replace(/ترجمة\s*:/g, 'translated by')
        .replace(/\(الصورة الأصلية\)/g, '(original image)')
        .replace(/\(المسمّيات العربية\)/g, '(Arabic labels)')
        .replace(/أُزيلت العلامات النصية من الصورة/g, 'the text labels were removed from the image')
        .replace(/،/g, ',')
        .replace(/\s+/g, ' ')
        .trim();
    /* A credit the library wrote itself is Arabic text, so the English view says it in English.
       Any new library credit goes in this map and is then handled the same way everywhere. */
    const creditShown = creditWithLicense(englishView ? englishCredit(LIBRARY_CREDITS_EN[credit.trim()] ?? credit) : credit, (figure as { license?: string }).license);
    /* the licence line names the author and the licence; the link is the page a reader can check it on */
    const creditSource = (figure as { source_url?: string }).source_url || '';
    /* the English body asks for the English drawing; a figure with no urlEn keeps the one file */
    const figureUrl = preferEn && figure.urlEn ? figure.urlEn : figure.url;
    /* Only a figure with an image behind it draws one. A key with no file used to fall back to a
       relative path that 404s on every page, and the browser printed the alt text where the
       picture should be; the caption and credit still stand on their own. */
    const source = figureInline[figureUrl] ?? '';
    /* The box reserves the picture's own shape from the first paint. Before this, a figure whose
       inlined map had not arrived yet drew nothing at all, so the section collapsed and then pushed
       everything below it down when the image landed. */
    const dims = (figureDims as Record<string, number[]>)[figureUrl];
    const figureRef = useRef<HTMLImageElement | null>(null);
    /* A data URI that is already decoded when React attaches its handler never fires onLoad, so the
       box would keep its placeholder over a picture that is right there. Check the element itself.
       This sits after figureUrl on purpose: reading it above its declaration throws at render. */
    useEffect(() => {
        const el = figureRef.current;
        if (!el) { setLoaded(false); return; }
        if (el.complete && el.naturalWidth > 0) { setLoaded(true); return; }
        /* The element's own load event, not React's: a picture that finishes decoding between the
           render and the effect would otherwise never report itself, and the placeholder would sit
           on top of a picture that is already there. */
        const done = () => setLoaded(true);
        el.addEventListener('load', done);
        const timer = window.setTimeout(() => { if (el.complete && el.naturalWidth > 0) setLoaded(true); }, 1200);
        return () => { el.removeEventListener('load', done); window.clearTimeout(timer); };
    }, [figureUrl]);
    const reserved = dims && dims[0] > 0 && dims[1] > 0 ? `${dims[0]} / ${dims[1]}` : '4 / 3';
    /* a figure whose key came back as a slug instead of a list renders without numbers, never crashes */
    const keyRows = Array.isArray(figure.key) ? figure.key.filter((item) => item && typeof item === 'object' && 'n' in item) : [];
    /* A drawing whose own labels are English only: the Arabic sits under it as a plain
       bilingual list, without numbers, because the picture has no numbers to point at. */
    const labelRows = Array.isArray(figure.labels) ? figure.labels.filter((item) => item && typeof item === 'object' && (item.ar || item.en)) : [];
    return <figure className="dv-unit-figure">
        <div
            className="dv-zoom"
            style={{
                ...(figure.maxWidth ? { maxWidth: `${figure.maxWidth}px`, margin: '0 auto' } : figure.narrow ? { maxWidth: '68%', margin: '0 auto' } : {}),
                ...(loaded ? {} : { aspectRatio: reserved }),
            }}
        >
            {source ? <img
                className="dv-figure"
                src={source}
                width={dims ? dims[0] : undefined}
                height={dims ? dims[1] : undefined}
                ref={figureRef}
                onLoad={() => setLoaded(true)}
                /* The alt text speaks the language of the caption on the page: an English reader
                   was getting an Arabic alt, which screen readers and search both read. */
                alt={englishView && enCaption ? enCaption : captionText}
                loading="lazy"
                decoding="async"
                onClick={() => setZoomed(true)}
            /> : null}
            {!zoomed && figure.marks?.map((mk) => <span key={mk.n} className="dv-pin" style={{ left: `${mk.x}%`, top: `${mk.y}%` }}>{arDigits(mk.n)}</span>)}
        </div>
        <figcaption className="dv-figure-caption" dir={englishView ? 'ltr' : 'rtl'}>
            {enCaption && englishView && <span className="dv-figure-caption-en" dir="ltr">{enCaption}</span>}
            {/* English view prints the English caption only; the bilingual key below keeps both languages. */}
            {/* A figure with no English caption keeps its Arabic one instead of going blank. */}
            {(!englishView || !enCaption) && <span dir="rtl">{captionText}</span>}
        </figcaption>
        {creditShown && <span className="dv-figure-credit">{creditShown}{creditSource ? <> · <a className="dv-figure-credit-link" href={creditSource} target="_blank" rel="noopener noreferrer">{creditLinkLabel}</a></> : null}</span>}
        {/* The labels follow the language of the view: in the English page the two columns fill
            left to right, so the list reads in the same order as the figure it labels. */}
        {labelRows.length > 0 && <ul className="dv-figure-labels" dir={englishView ? 'ltr' : 'rtl'}>
            {labelRows.map((item, position) => <li key={position}>{!englishView && <span className="dv-figure-label-ar">{arNumbers(item.ar)}</span>}{item.en ? <span className="dv-figure-label-en" dir="ltr">{item.en}</span> : null}</li>)}
        </ul>}
        {keyRows.length > 0 && <ol className="dv-key" dir={englishView ? 'ltr' : 'rtl'}>
            {keyRows.map((item) => <li key={item.n} id={`${idPrefix}-k${item.n}`} className={hot === item.n ? 'is-hot' : undefined}>
                <button
                    type="button"
                    className="dv-key-n"
                    onClick={() => setHot((value) => (value === item.n ? null : item.n))}
                >{arDigits(item.n)}</button>
                {(!englishView || !item.en) && <span className="dv-key-ar">{item.ar}</span>}
                <span className="dv-key-en">{item.en}</span>
            </li>)}
        </ol>}
            {/* Tapping a drawing opens it full screen instead of growing the column it sits in: the old
            in-place zoom pushed every line below it down the page and still could not show a wide
            drawing at a readable size on a phone. The overlay is portalled to the body so the
            reader's own overflow cannot clip it, and nothing moves in the page underneath. */}
        {typeof document !== 'undefined' && zoomed && source ? createPortal(
            <div
                className="dv-figure-zoom"
                role="dialog"
                aria-modal="true"
                aria-label={englishView ? 'Figure, full screen' : 'الشكل بالحجم الكامل'}
                onClick={() => setZoomed(false)}
                onKeyDown={(event) => { if (event.key === 'Escape') setZoomed(false); }}
            >
                <div className="dv-figure-zoom-bar" onClick={(event) => event.stopPropagation()}>
                    <button type="button" className="dv-figure-zoom-btn" aria-label={englishView ? 'Zoom in' : 'تكبير'} onClick={() => setZoomActual(true)}>+</button>
                    <button type="button" className="dv-figure-zoom-btn" aria-label={englishView ? 'Fit to screen' : 'ملء الشاشة'} onClick={() => setZoomActual(false)}>−</button>
                    <button type="button" autoFocus className="dv-figure-zoom-close" aria-label={englishView ? 'Close' : 'إغلاق'} onClick={() => setZoomed(false)}>✕</button>
                </div>
                {/* a double tap swaps between fitting the screen and the drawing's own size, where
                    the smallest label in a chart is finally readable and the overlay pans */}
                <img
                    className={zoomActual ? 'is-actual' : undefined}
                    src={source}
                    alt={englishView && enCaption ? enCaption : captionText}
                    onClick={(event) => event.stopPropagation()}
                    onDoubleClick={() => setZoomActual((value) => !value)}
                />
            </div>,
            document.body,
        ) : null}
</figure>;
}

/** Inline markdown the content pass uses: **bold** only, plus latin numbers and ranges kept
    left-to-right inside an Arabic line (5–10 must not flip to 10–5). No HTML is ever injected. */
function richText(text: string, terms: { ar: string; en: string }[], keyPrefix: string): React.ReactNode {
    const nodes: React.ReactNode[] = [];
    text = fixLatinPunct(text);
    /* A bracketed Latin group is one left-to-right unit, brackets included, with the glossary chips
       inside it. Split into pieces the brackets are neutral characters in an Arabic line: the group
       broke across lines, the opening bracket dangled at the end of one and the colon landed at the
       start of the next. Inside the group the words wrap only at their own spaces. */
    text.split(/(\([^()]*[A-Za-z][^()]*\):?)/g).forEach((segment, segmentIndex) => {
        if (!segment) return;
        if (/^\([^()]*[A-Za-z][^()]*\):?$/.test(segment)) {
            nodes.push(<bdi key={`${keyPrefix}-g${segmentIndex}`} dir="ltr" className="dv-paren">{withTerms(segment, terms, `${keyPrefix}-g${segmentIndex}`)}</bdi>);
            return;
        }
        segment.split('**').forEach((chunk, chunkIndex) => {
            if (!chunk) return;
            const strong = chunkIndex % 2 === 1;
            /* Numbers and Latin runs are isolated here too: this is the table and list renderer, and a
               Latin word inside an Arabic cell broke the line exactly the way the translation panel did. */
            chunk.split(/(\d+(?:[.,]\d+)?(?:\s*[–-]\s*\d+(?:[.,]\d+)?)?\s*%?)|([A-Za-z][A-Za-z0-9]*(?:[ ,.'’&/+\-–][A-Za-z0-9]+)*)/g).forEach((piece, pieceIndex) => {
                if (!piece) return;
                const key = `${keyPrefix}-${segmentIndex}-${chunkIndex}-${pieceIndex}`;
                const body = /^\d/.test(piece)
                    ? <bdi dir="ltr" style={{ whiteSpace: 'nowrap' }}>{piece}</bdi>
                    : /^[A-Za-z]/.test(piece)
                        ? <bdi dir="ltr" style={{ unicodeBidi: 'isolate' }}>{piece}</bdi>
                        : withTerms(piece, terms, key);
                nodes.push(strong ? <strong key={key}>{body}</strong> : <React.Fragment key={key}>{body}</React.Fragment>);
            });
        });
    });
    return <>{nodes}</>;
}

/** The content pass writes its mind map as a tree of box-drawing glyphs. Turn each line into a
    depth and a label, so it lays out as an indented list instead of a fixed-width block that
    would scroll sideways on a phone. */
/* The drawn map the owner asked for: a hub with the chapter's own branches around it, each
   branch a colour and a few short points. It is built for a phone first: two columns either side
   of a spine, so nothing has to be pinched open to be read at 390. */
type MindBranch = { ar: string; en: string; color: string; items: { ar: string; en: string }[] };
function MindMapBoard({ hub, branches, en = false }: { hub: { ar: string; en: string }; branches: MindBranch[]; en?: boolean }) {
    return <div className="dv-mm">
        <div className="dv-mm-brand"><img className="dv-mm-logo" src={logo} alt="" /><span>Dentaverse Library</span></div>
        <div className="dv-mm-hub">
            <span className="dv-mm-ring" aria-hidden="true" />
            <span className="dv-mm-hub-text">
                {en
                    ? <b className="dv-mm-hub-en" dir="ltr">{hub.en}</b>
                    : <><b className="dv-mm-hub-ar dv-mm-lead">{hub.ar}</b><i className="dv-mm-hub-en dv-mm-sub" dir="ltr">{hub.en}</i></>}
            </span>
        </div>
        <div className="dv-mm-spine" aria-hidden="true" />
        <div className="dv-mm-grid">
            {branches.map((branch, index) => <section
                className="dv-mm-card"
                key={index}
                style={{ ['--mm' as string]: branch.color } as React.CSSProperties}
            >
                <h3 className="dv-mm-tab">
                    {en
                        ? <span className="dv-mm-tab-en" dir="ltr">{branch.en}</span>
                        : <><span className="dv-mm-tab-ar dv-mm-lead">{branch.ar}</span><span className="dv-mm-tab-en dv-mm-sub" dir="ltr">{branch.en}</span></>}
                </h3>
                <ul className="dv-mm-items">
                    {branch.items.map((item, at) => <li key={at}>
                        {en
                            ? <span className="dv-mm-item-en" dir="ltr">{item.en}</span>
                            : <><span className="dv-mm-item-ar dv-mm-lead">{item.ar}</span><span className="dv-mm-item-en dv-mm-sub" dir="ltr">{item.en}</span></>}
                    </li>)}
                </ul>
            </section>)}
        </div>
    </div>;
}

function MindMap({ lines, terms, idPrefix }: { lines: string[]; terms: { ar: string; en: string }[]; idPrefix: string }) {
    /* The content pass draws its trees with box characters, and the exact spacing around them
       varies (│ ├── , │   ├── , ├── ), so depth is counted by the characters themselves: every
       vertical bar is one level, and a branch glyph is the level the line sits on. Counting
       spaces instead left the glyphs in the text and the whole map rendered as one paragraph. */
    const leads = lines.map((line) => (line.match(/^[\s│├└─]*/) ?? [''])[0]);
    const glyphs = leads.map((lead) => lead.search(/[├└]/));
    /* How far one level is indented: the smallest positive distance a branch glyph sits from the
       start of its line. It is 2 characters in the Arabic trees and 4 in the English ones. Depth
       used to be counted from the vertical bars alone, which left the children of a tree's last
       branch sitting as siblings of their parent, because that branch has no bar column left to
       continue. Counting the glyph's own position fixes those rows and moves nothing else. */
    const levelWidth = Math.min(...glyphs.filter((at) => at > 0), 4);
    const rows = lines.map((line, index) => ({
        depth: glyphs[index] < 0 ? 0 : Math.floor(glyphs[index] / levelWidth) + 1,
        text: line.slice(leads[index].length).trim(),
    })).filter((row) => row.text.length > 0);
    /* A rail continues past this row only when a later row is still inside that same level,
       which is what makes the connector read as a branch instead of a ladder of dashes. */
    const continues = rows.map((row, index) => {
        const rails: boolean[] = [];
        for (let level = 0; level < row.depth; level += 1) {
            let open = false;
            for (let next = index + 1; next < rows.length; next += 1) {
                if (rows[next].depth <= level) break;
                open = true;
            }
            rails.push(open);
        }
        return rails;
    });
    return <div className="dv-map">
        {rows.map((row, position) => <div
            key={position}
            className={`dv-map-row${row.depth === 0 ? ' is-root' : row.depth === 1 ? ' is-branch' : ''}`}
            style={row.depth === 0 ? undefined : { paddingInlineStart: `${row.depth * 20}px` }}
        >
            {row.depth > 0 && <span className="dv-map-rails" aria-hidden="true">
                {continues[position].map((open, level) => {
                    const isElbow = level === row.depth - 1;
                    const next = rows[position + 1];
                    /* The row's own column carries the line down to its children, so it
                       continues only when the next row is deeper. A sibling closes it. */
                    const extend = isElbow ? Boolean(next && next.depth > row.depth) : open;
                    return <span
                        key={level}
                        className={`dv-map-rail${isElbow ? ' is-elbow' : ''}${extend ? ' is-open' : ''}`}
                    />;
                })}
            </span>}
            <span className="dv-map-text">{richText(row.text, terms, `${idPrefix}-${position}`)}</span>
        </div>)}
    </div>;
}

/** An essay question whose model answer stays folded until he opens it. */
function EssayCard({ item, terms, idPrefix, en = false }: { item: { q: string; a: string; qEn?: string; aEn?: string }; terms: { ar: string; en: string }[]; idPrefix: string; en?: boolean }) {
    const q = en ? (item.qEn || item.q) : item.q;
    const a = en ? (item.aEn || item.a) : item.a;
    /* the explanation is the product: an essay answer opens with the page, not behind a tap */
    return <details className="dv-essay" open>
        <summary>
            <span className="dv-essay-q" dir={en ? 'ltr' : undefined}>{richText(q, terms, `${idPrefix}-q`)}</span>
            <span className="dv-essay-open">{en ? 'Show the answer' : 'اعرض الإجابة'}</span>
        </summary>
        <p className="dv-essay-a" dir={en ? 'ltr' : undefined}>{richText(a, terms, `${idPrefix}-a`)}</p>
    </details>;
}

function RichBody({ blocks, terms = [], moreDetails = false }: { blocks: RichBlock[]; terms?: { ar: string; en: string }[]; moreDetails?: boolean }) {
    const out: React.ReactNode[] = [];
    let list: string[] = [];
    let listStart = 0;
    let bullets: string[] = [];
    let bulletStart = 0;
    const flush = () => {
        if (bullets.length > 0) {
            out.push(<ul className="dv-points" key={`u${bulletStart}`}>{bullets.map((item, position) => <li key={position}>{richText(item, terms, `u${bulletStart}-${position}`)}</li>)}</ul>);
            bullets = [];
        }
        if (list.length === 0) return;
        out.push(<ol className="dv-points" key={`l${listStart}`}>{list.map((item, position) => <li key={position}>{richText(item, terms, `l${listStart}-${position}`)}</li>)}</ol>);
        list = [];
    };
    blocks.forEach((block, position) => {
        if (block.t === 'map') {
            flush();
            out.push(<MindMap key={`mm${position}`} lines={block.lines} terms={terms} idPrefix={`mm${position}`} />);
            return;
        }
        if (block.t === 'mindmap') {
            flush();
            out.push(<MindMapBoard key={`mb${position}`} hub={block.hub} branches={block.branches} />);
            return;
        }
        if (block.t === 'essay') {
            flush();
            out.push(<EssayCard key={`es${position}`} item={block} terms={terms} idPrefix={`es${position}`} />);
            return;
        }
        if (block.t === 'table') {
            flush();
            const head = block.rows[0] ?? [];
            out.push(<div className="dv-table-wrap" key={`t${position}`}><table className="dv-table">
                <tbody>
                    {block.rows.map((row, rowIndex) => <tr key={rowIndex}>
                        {row.map((cell, cellIndex) => rowIndex === 0
                            ? <th key={cellIndex} dir={cellDir(String(cell ?? ''))}>{richText(cell, terms, `th${position}-${rowIndex}-${cellIndex}`)}</th>
                            : <td key={cellIndex} dir={cellDir(String(cell ?? ''))} data-label={String(head[cellIndex] ?? '')}><bdi dir={cellDir(String(cell ?? ''))}>{richText(cell, terms, `td${position}-${rowIndex}-${cellIndex}`)}</bdi></td>)}
                    </tr>)}
                </tbody>
            </table></div>);
            return;
        }
        if (block.t === 'li') {
            if (bullets.length > 0) flush();
            if (list.length === 0) listStart = position;
            list.push(block.x);
            return;
        }
        if (block.t === 'ul') {
            if (list.length > 0) flush();
            if (bullets.length === 0) bulletStart = position;
            bullets.push(block.x);
            return;
        }
        flush();
        if (block.t === 'h') {
            /* Some chapters store the subsection as one block whose text is a heading line
               followed by the explanation. Rendering the whole string in an h3 turned the
               explanation into a giant bold heading, so the first line is the heading and
               everything after it is body text. */
            const [headLine, ...restLines] = String(block.x ?? '').split('\n');
            out.push(<h3 className="dv-sheet-h3" key={position}>{richText(headLine, terms, `h${position}`)}</h3>);
            const restText = restLines.join(' ').trim();
            if (restText) out.push(<p className="dv-p" key={`hb${position}`}>{richText(restText, terms, `hb${position}`)}</p>);
        }
        else if (block.t === 'sum') out.push(<p className="dv-summary" key={position}><span className="dv-summary-label">الخلاصة في سطر</span>{richText(block.x, terms, `s${position}`)}</p>);
        else if (block.t === 'more') out.push(<p className="dv-more-p is-open" key={position}>
            {/* This note used to be folded behind «اقرا أكتر» in the Arabic view and open in the
                English one, so a first-year reading Arabic passed nine toggles a chapter without
                knowing a definition was inside them, and two reviewers reported the notes as
                missing content. The label stays; the toggle does not. */}
            <span className="dv-more-label">اقرا أكتر</span>{' '}{richText(block.x, terms, `m${position}`)}
        </p>);
        else out.push(<p className="dv-p" key={position}>{richText(block.x, terms, `p${position}`)}</p>);
    });
    flush();
    return <>{out}</>;
}

/** The section's own opening sentence, used as its one-line summary. Never invented text. */
function firstSentence(blocks: RichBlock[]): string {
    const paragraph = blocks.find((block) => block.t === 'p' || block.t === 'li');
    if (!paragraph || !('x' in paragraph)) return '';
    const text = paragraph.x.trim();
    const cut = text.split(/(?<=[.!؟])\s/)[0] || text;
    return cut.length > 170 ? `${cut.slice(0, 167).trim()}…` : cut;
}

/** One ten-second check per section, taken from the chapter's own quiz bank. */
function SectionCheck({ question, onAnswered }: { question?: { q: string; options: string[]; answer: number; why: string }; onAnswered: () => void }) {
    const [picked, setPicked] = useState<number | null>(null);
    if (!question) return null;
    return <div className="dv-check">
        <span className="dv-check-label">اختبر نفسك في ثانية</span>
        <p className="dv-check-q">{question.q}</p>
        <div className="dv-check-options">
            {question.options.map((option, index) => <button
                key={index}
                type="button"
                className={`dv-check-option${picked === null ? '' : index === question.answer ? ' is-right' : index === picked ? ' is-wrong' : ''}`}
                onClick={() => { if (picked === null) { setPicked(index); onAnswered(); } }}
            >{option}</button>)}
        </div>
        {picked !== null && <p className="dv-check-why">{question.why}</p>}
    </div>;
}

type QuizItem = { q: string; options: string[]; answer: number; why: string; section?: number; qEn?: string; optionsEn?: string[]; whyEn?: string };

/** The chapter's whole MCQ bank on one page: pick an option, the right one and the reason show.
    Every pick is kept in the record, so the marks and the score are still there on the next visit. */

/* A question, an option or an explanation is a plain string, so a karyotype like 45,X inside an
   Arabic line was drawn as X,45: the numbers and the Latin letter swapped places. Anything with no
   Arabic in it at all is one left-to-right isolate; a mixed line is split so each Latin or numeric
   run keeps its own order. In genetics the digits are the answer, so this is not cosmetic. */
const ARABIC = /[\u0600-\u06FF]/;
function bidiNode(text: string, keyPrefix: string): React.ReactNode {
    if (!text) return null;
    /* A bracketed Latin group is one left-to-right unit here too: this renderer serves the term
       cards, which kept splitting «(Middle nasal concha)» across two lines after the chapter body
       had stopped. */
    if (/\([^()]*[A-Za-z][^()]*\)/.test(text)) {
        return <>{text.split(/(\([^()]*[A-Za-z][^()]*\):?)/g).map((piece, index) => (
            /^\([^()]*[A-Za-z][^()]*\):?$/.test(piece)
                ? <bdi key={`${keyPrefix}-bp${index}`} dir="ltr" className="dv-paren">{piece}</bdi>
                : <React.Fragment key={`${keyPrefix}-bt${index}`}>{piece}</React.Fragment>
        ))}</>;
    }
    if (!ARABIC.test(text)) return <bdi dir="ltr" style={{ unicodeBidi: 'isolate' }}>{text}</bdi>;
    /* A Latin term in brackets is one LTR run including its brackets: split apart, the brackets are
       neutral characters and the Arabic paragraph mirrors them to the wrong side, so «(sagittal
       plane):» was drawn as «( : sagittal plane )». */
    const parts = text.split(/(\(?[A-Za-z0-9]+(?:[.,:+\u2013\u2014\/&'\u2019_%=-][A-Za-z0-9]+)*(?: [A-Za-z0-9]+(?:[.,:+\u2013\u2014\/&'\u2019_%=-][A-Za-z0-9]+)*)*\)?)/g);
    /* A colon or full stop after a Latin word at the end of an Arabic line is drawn on the wrong
       side: the browser sets it between the Arabic and the Latin instead of at the end of the line.
       Emitting it in its own right-to-left isolate just before the Latin run puts it back where the
       reader expects it. */
    const trailing = /^[\s]*[:.،;!?][\s]*$/;
    const lastFilled = parts.reduce((last, piece, index) => (piece && piece.trim() ? index : last), -1);
    const nodes: { text: string; latin?: boolean; punct?: boolean }[] = [];
    parts.forEach((piece, index) => {
        if (!piece) return;
        const latin = /^[A-Za-z0-9]/.test(piece);
        const previous = nodes[nodes.length - 1];
        if (!latin && index === lastFilled && trailing.test(piece) && previous?.latin) {
            const moved = nodes.pop()!;
            nodes.push({ text: piece.trim(), punct: true });
            nodes.push(moved);
            return;
        }
        nodes.push({ text: piece, latin });
    });
    return <bdi dir="rtl" style={{ unicodeBidi: 'isolate' }}>{nodes.map((node, index) => {
        if (node.punct) return <bdi key={`${keyPrefix}-p${index}`} dir="rtl" style={{ unicodeBidi: 'isolate' }}>{node.text}</bdi>;
        if (node.latin) return <bdi key={`${keyPrefix}-${index}`} dir="ltr" style={{ unicodeBidi: 'isolate' }}>{node.text}</bdi>;
        return <React.Fragment key={`${keyPrefix}-${index}`}>{node.text}</React.Fragment>;
    })}</bdi>;
}

function QuizSet({ items, id, lang = 'ar' }: { items: QuizItem[]; id: string; lang?: 'ar' | 'en' }) {
    /* One language at a time: the English reading shows the English question, and the Arabic
       sits behind «اقرأ بالعربي». A question with no English yet falls back to its Arabic so the
       sheet is never empty. */
    const en = lang === 'en';
    const [picked, setPicked] = useState<Record<number, number>>(() => answersOf(id));
    /* Only the mistakes the student can still do something about: a question answered wrong is
       the one worth a second look, and it is also the only one he is allowed to answer again. */
    const [onlyWrong, setOnlyWrong] = useState(false);
    const answered = Object.keys(picked).length;
    const wrongPositions = items.reduce<number[]>((list, item, position) => {
        if (picked[position] !== undefined && picked[position] !== item.answer) list.push(position);
        return list;
    }, []);
    const right = items.reduce((total, item, position) => total + (picked[position] === item.answer ? 1 : 0), 0);
    /* This bank and the stepper at the end of the chapter are the same quiz, so a set that is
       answered all the way through records its score here too. Without this the answers were
       kept but the score never was, and «درجته بتتحفظ هنا» on the progress page could not be
       reached by a student who took the quiz on this page. It only marks the chapter as tested
       once the chapter itself is finished, so a half-read chapter does not jump to «اختبرت». */
    const complete = items.length > 0 && items.every((_, position) => picked[position] !== undefined);
    useEffect(() => {
        if (!complete || statusOf(id) < 2) return;
        const saved = recordOf(id);
        if (saved && saved.ok === right && saved.total === items.length) return;
        recordQuiz(id, right, items.length);
    }, [complete, right, id, items.length]);
    return <div className="dv-mcq">
        {answered > 0 && <p className="dv-mcq-score">
            {en
                ? <span>Correct <strong>{dvNum(right)}</strong> of <strong>{dvNum(items.length)}</strong></span>
                : <span>أجبت صح <strong>{dvNum(right)}</strong> من <strong>{dvNum(items.length)}</strong></span>}
            {answered < items.length && <span className="dv-mcq-score-rest">{en ? ` · ${dvNum(items.length - answered)} left` : ` · فاضل ${dvNum(items.length - answered)}`}</span>}
        </p>}
        {wrongPositions.length > 0 && <div className="dv-mcq-filter">
            <button
                type="button"
                className={`dv-mcq-filter-btn${onlyWrong ? ' is-on' : ''}`}
                aria-pressed={onlyWrong}
                onClick={() => setOnlyWrong((value) => !value)}
            >{en
                ? <>Review my mistakes ({dvNum(wrongPositions.length)})</>
                : <>راجع الغلط ({dvNum(wrongPositions.length)})</>}</button>
        </div>}
        {items.map((item, questionIndex) => {
            const chosen = picked[questionIndex];
            const wasWrong = chosen !== undefined && chosen !== item.answer;
            if (onlyWrong && !wasWrong) return null;
            return <div className="dv-mcq-item" key={questionIndex}>
                <p className="dv-mcq-q" dir={en ? 'ltr' : undefined}><span className="dv-mcq-n">{dvNum(questionIndex + 1)}</span>{bidiNode(en ? (item.qEn ?? item.q) : item.q, `q${questionIndex}`)}</p>
                {wasWrong && <p className="dv-mcq-flag" dir={en ? 'ltr' : undefined}>{en ? 'You got this one wrong before' : 'غلطت في دي قبل كده'}</p>}
                <div className="dv-mcq-opts">
                    {item.options.map((option, optionIndex) => {
                        const state = chosen === undefined ? '' : optionIndex === item.answer ? ' is-right' : optionIndex === chosen ? ' is-wrong' : '';
                        return <button
                            key={optionIndex}
                            type="button"
                            dir={en ? 'ltr' : undefined}
                            className={`dv-mcq-opt${state}`}
                            onClick={() => {
                                /* A right answer is settled; a wrong one can be tried again, which is
                                   the only way the marker and the dashboard row can ever clear. */
                                if (chosen !== undefined && chosen === item.answer) return;
                                recordAnswer(id, questionIndex, optionIndex);
                                recordAttempt(`${id}#${questionIndex}`, optionIndex);
                                setPicked((value) => ({ ...value, [questionIndex]: optionIndex }));
                            }}
                        ><span className="dv-mcq-opt-txt">{bidiNode(en ? (item.optionsEn?.[optionIndex] ?? option) : option, `o${questionIndex}-${optionIndex}`)}</span></button>;
                    })}
                </div>
                {chosen !== undefined && <p className="dv-mcq-why" dir={en ? 'ltr' : undefined}>{bidiNode(en ? (item.whyEn ?? item.why) : item.why, `w${questionIndex}`)}</p>}
            </div>;
        })}
    </div>;
}

/* The chapter's real word count, read off its own blocks so the opener never shows a typed number. */
const chapterWords = (data: RichChapter): number => {
    const count = (text: string) => text.split(/\s+/).filter(Boolean).length;
    let words = 0;
    data.sections.forEach((section) => section.blocks.forEach((block) => {
        if ('x' in block) words += count(block.x);
        else if (block.t === 'table') block.rows.forEach((row) => row.forEach((cell) => { words += count(cell); }));
        else if (block.t === 'map') block.lines.forEach((line) => { words += count(line); });
        else if (block.t === 'essay') words += count(block.q) + count(block.a);
    }));
    return words;
};

type ShelfEntry = { id: string; en: string; ar: string };

/* Which language a chapter opens in. English is the default: Abdullah said «بس الإنجليزي رئيسي»
   (25 Dec), so a visitor who has never chosen gets the English reading, and the Arabic stays one
   tap away. A visitor who picks Arabic has that choice kept (this host can refuse storage, so the
   module keeps it too) and every chapter after it opens in Arabic. */
const LANG_KEY = 'dv-chapter-lang';
/* English is what a first-time reader gets; a reader who presses «اقرأ بالعربي» keeps that choice
   (main, 31 Dec: the choice is saved and applied on load, across chapters, subject pages and the
   auxiliary pages). Storage can be refused by the host, so a failure just means English again. */
const readLangPref = (): boolean => {
    try {
        const stored = localStorage.getItem(LANG_KEY);
        if (stored === 'ar' || stored === 'en') return stored === 'ar';
    } catch { /* storage refused: English, the default */ }
    return false;
};
/* The page language follows what the reader chose. English reading mode sets lang="en" dir="ltr"
   on the document, Arabic sets them back; screen readers and search engines read the attribute,
   not the styling. */
function useDocLang(english: boolean) {
    useEffect(() => {
        const root = document.documentElement;
        root.lang = english ? 'en' : 'ar';
        root.dir = english ? 'ltr' : 'rtl';
        return () => { root.lang = 'ar'; root.dir = 'rtl'; };
    }, [english]);
}

const writeLangPref = (arabic: boolean) => {
    try { localStorage.setItem(LANG_KEY, arabic ? 'ar' : 'en'); } catch { /* nothing to save */ }
};

/* The reading language is one setting for the whole site. Every page with its own reader starts
   from the stored choice and writes it back when it changes, so /exam and the rest no longer open
   in English for a reader who reads in Arabic. */
function useSiteLanguage(): [boolean, (next: boolean) => void] {
    const [arabic, setArabicState] = useState<boolean>(() => readLangPref());
    const setArabic = (next: boolean) => { writeLangPref(next); setArabicState(next); };
    return [arabic, setArabic];
}

function RichChapterReader({ id, data, subject = 'Histology', backTo = '/histology', shelf }: { id: string; data: RichChapter; subject?: string; backTo?: string; shelf?: ShelfEntry[] }) {
    const arabicVideos = useLazyTable<Record<string, { url: string; title: string; titleEn?: string; channel: string; channelEn?: string; duration?: string; note?: string; noteEn?: string; match?: string; also?: { url: string; title: string; titleEn?: string; channel: string; channelEn?: string; note?: string; noteEn?: string }[] }>>('aravideos', () => import('./videos-ar').then((m) => m.arabicVideos as never), {});
    const list: ShelfEntry[] = shelf ?? chapters;
    const chapter = list.find((item) => item.id === id);
    const pdf = chapterPdf[id];
    const chapterIndex = list.findIndex((item) => item.id === id);
    const nextChapter = chapterIndex >= 0 ? list[chapterIndex + 1] : undefined;
    const prevChapter = chapterIndex > 0 ? list[chapterIndex - 1] : undefined;
    /* One featured explanation per chapter: the chapter's own `video` field when the content pass
       supplies it, otherwise the first verified video already in the chapter data. */
    const audioTrack = data.audio ?? chapterAudio[id];
    const featuredVideo = data.video ?? (data.videos ?? [])[0];
    const restVideos = (data.videos ?? []).filter((video) => video.url !== featuredVideo?.url);

    /* Opening a chapter is the first state, and it is what «كمّل من مكانك» points back to. */
    useEffect(() => { markOpened(id); }, [id]);

    useEffect(() => {
        if (!pendingScroll) return;
        const target = pendingScroll;
        let tries = 0;
        const timer = window.setInterval(() => {
            const element = document.getElementById(target);
            tries += 1;
            if (element) {
                pendingScroll = null;
                window.clearInterval(timer);
                /* Images above the terms page load after it mounts and push it down, so settle the
                   scroll a few times instead of trusting the first position. */
                [0, 400, 900, 1600].forEach((delay) => window.setTimeout(() => {
                    const again = document.getElementById(target);
                    if (again) again.scrollIntoView({ block: 'start' });
                }, delay));
            } else if (tries > 25) {
                window.clearInterval(timer);
            }
        }, 100);
        return () => window.clearInterval(timer);
    }, [id]);

    type Page =
        | { kind: 'title' }
        | { kind: 'sec'; i: number }
        | { kind: 'fig'; i: number }
        | { kind: 'mcq' }
        | { kind: 'essays' }
        | { kind: 'terms' }
        | { kind: 'english' }
        | { kind: 'practice' }
        | { kind: 'end' };

    /* A search result opens the chapter at the section that discusses the term: the reader renders
       every section on one page, so the address carries the section and this scrolls to it once. */
    useEffect(() => {
        const at = Number(new URLSearchParams(window.location.search).get('at'));
        if (!Number.isFinite(at) || at < 0) return;
        let tries = 0;
        const jump = () => {
            /* The Arabic body numbers its sections `sec-N` and the English body `en-sec-N`, so the
               address has to find whichever one the chapter is showing. */
            const target = document.getElementById(`sec-${at}`) ?? document.getElementById(`en-sec-${at}`);
            if (target) {
                /* The reader's own bar sits over the top of the page, so the section starts just
                   under it instead of behind it. */
                const top = window.scrollY + target.getBoundingClientRect().top - 84;
                window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
                return;
            }
            if (tries++ < 12) window.setTimeout(jump, 120);
        };
        jump();
    }, [id]);

    const figures = data.figures ?? [];
    const quiz = data.quiz ?? [];
    const total = data.sections.length;
    /* A figure that names its section sits in that section; the rest spread evenly, the way the
       chapter was written. A tagged figure is never counted in the spread, so it shows once. */
    const figuresOf = (position: number): number[] => {
        const tagged = figures.flatMap((figure, index) => (figure.section === position + 1 ? [index] : []));
        const untagged = figures.flatMap((figure, index) => (typeof figure.section === 'number' ? [] : [index]));
        const before = Math.round((position * untagged.length) / total);
        const after = Math.round(((position + 1) * untagged.length) / total);
        return [...tagged, ...untagged.slice(before, after)];
    };
    /* A chapter that has an English body reads in English as the page. The Arabic opener and the
       Arabic sections sit behind one control, «الشابتر بالعربي», and the practice sheets stay in
       both views. «ترجم» inside the English sheet translates a single section; this control
       reveals the Arabic chapter. Two different jobs, two different labels. */
    const hasEnglish = EN_INDEX.includes(id);
    /* A chapter opens in English, by the owner's instruction: the explanation is in English and a
       «اقرأ بالعربي» control under it puts the whole chapter into Arabic. The choice is remembered
       per device, so a student who switched once keeps it. */
    /* A search result carries the section that discusses the term, and that section is the Arabic
       text, so arriving from a search opens the chapter in Arabic with that section in view. Any
       other visit keeps the language the student chose. */
    const [arabicChapter, setArabicChapter] = useState(() => readLangPref());
    /* On a wide screen the chapter index is folded into one line («في الشابتر — 41») so the chapter
       itself starts where it should; on a phone it stays an open strip, because there is no room to
       spend on a toggle and the strip is the only index the reader has. */
    const [idxOpen, setIdxOpen] = useState(false);
    /* A group that fits its card stays unbreakable. A group that cannot fit wraps at its own spaces
       instead of shrinking: without this the unbreakable box holds the card's list item open and
       spills the card out of the page, which is worse than a wrapped group. */
    useEffect(() => {
        const fit = () => {
            document.querySelectorAll<HTMLElement>('.dv-paren').forEach((el) => {
                const card = (el.closest('.dv-sheet, .dv-idea, .dv-gloss-card, td, .dv-reader') as HTMLElement | null) || el.parentElement;
                if (!card) return;
                /* Unbreakable unless it actually sticks out of its card: a width comparison misfires
                   when the card is measured before its own layout settles, and the group then stays
                   wrapped for good. */
                el.style.whiteSpace = 'nowrap';
                const gr = el.getBoundingClientRect();
                const cr = card.getBoundingClientRect();
                /* A group that cannot fit wraps at its own spaces where it stands. Giving it its own
                   line was tried and reverted: most too-wide groups sit in running paragraphs, and
                   breaking the line before and after them would break paragraph flow in chapters
                   that are otherwise clean. */
                if (gr.width > 0 && (gr.left < cr.left - 1 || gr.right > cr.right + 1)) el.style.whiteSpace = 'normal';
            });
        };
        fit();
        /* re-run after the fonts and the page settle, and again once everything has loaded */
        const ids = [window.setTimeout(fit, 400), window.setTimeout(fit, 1500)];
        window.addEventListener('load', fit);
        return () => { ids.forEach((id) => window.clearTimeout(id)); window.removeEventListener('load', fit); };
    });
    /* The English text arrives on demand; this flag re-renders the page once it is here. */
    const [enLoaded, setEnLoaded] = useState(false);
    /* the chapter's own subject, from the address it belongs to: `/anatomy/...` is anatomy */
    const subjectKey = backTo.replace(/^\//, '').split('/')[0];
    useEffect(() => {
        if (!arabicChapter && !enLoaded) void loadEnglishChapter(subjectKey, id).then(() => setEnLoaded(true));
    }, [arabicChapter, enLoaded, subjectKey]);
    const everyPage: Page[] = [{ kind: 'title' }];
    if (hasEnglish) everyPage.push({ kind: 'english' });
    /* On a chapter that reads in English first, everything after the English sheet is the Arabic
       practice layer. One sheet names it and says why it is Arabic, so nobody reads the quiz as a
       translation that failed. In the Arabic view the chapter speaks for itself and the sheet is dropped. */
    if (hasEnglish) everyPage.push({ kind: 'practice' });
    data.sections.forEach((_, position) => everyPage.push({ kind: 'sec', i: position }));
    if (data.deep && (data.quiz?.length ?? 0) > 0) everyPage.push({ kind: 'mcq' });
    if ((data.essays?.length ?? 0) > 0) everyPage.push({ kind: 'essays' });
    everyPage.push({ kind: 'terms' });
    everyPage.push({ kind: 'end' });
    /* The practice layer is only claimed once the English sheet is actually in hand: before that the
       page showed Arabic body text under English chrome, which is how three English buttons turned up
       at the end of an Arabic chapter. */
    const practiceLayer = hasEnglish && !arabicChapter && enLoaded;
    useDocLang(practiceLayer);
    /* The practice sheet is the index of the chapter's five blocks (terms, sources, videos, the
       question bank and the essays). It used to be dropped in the Arabic view, which left the
       Arabic reader without the list the English reader had; it now appears in both, and only
       its explanation of the English body is conditional. */
    /* The opener stays in both readings. It used to be dropped in the English one, and with it the
       PDF button and the full «في الشابتر» list went too, so an English reader had neither. Only the
       Arabic section sheets are dropped there, because the English body is its own sheet. */
    const pages: Page[] = practiceLayer
        ? everyPage.filter((page) => page.kind !== 'sec')
        : everyPage.filter((page) => page.kind !== 'english');

    /* The content pass marks its own summary line and its own «اقرا أكتر» paragraph. Use them when
       they are there; fall back to the first sentence for the chapters that carry no marker. */
    /* The section's own check: a question tagged for it, or the old positional rotation for the
       chapters whose bank carries no tags. Never a question about a different topic. */
    /* Only a question the content pass tied to this section. Reusing one of the five
       end-of-chapter questions here showed the same question twice on one page. */
    const checkFor = (position: number): QuizItem | undefined => quiz.find((item) => item.section === position);

    const summaryOf = (position: number) => {
        const blocks = data.sections[position].blocks;
        const marked = blocks.find((block) => block.t === 'sum');
        if (marked && 'x' in marked) return marked.x;
        return firstSentence(blocks);
    };
    /* The section's opening paragraph is its lead, and only when the section really opens with one.
       A paragraph that sits further down stays where the content pass put it. The whole paragraph
       is shown: it used to be cut to two sentences and the rest dropped from the body. */
    const leadBlockOf = (position: number) => {
        const first = data.sections[position].blocks[0];
        return first && first.t === 'p' && 'x' in first ? first : undefined;
    };
    const leadOf = (position: number) => leadBlockOf(position)?.x ?? '';
    const restOf = (position: number) => {
        const blocks = data.sections[position].blocks;
        const more = blocks.filter((block) => block.t === 'more');
        const lead = leadBlockOf(position);
        const rest = blocks.filter((block) => block.t !== 'p' && block.t !== 'sum' && block.t !== 'more');
        const extra = blocks.filter((block) => block.t === 'p' && block !== lead);
        return [...more, ...extra, ...rest];
    };
    /* Deep chapters read straight through: the section's own blocks keep their order, and only the
       marked «اقرا أكتر» paragraphs stay folded. */
    const deepRest = (position: number) => {
        const blocks = data.sections[position].blocks;
        const lead = leadBlockOf(position);
        return blocks.filter((block) => block !== lead);
    };
    const isWhy = (heading: string) => /^ليه الكلام ده مهم/.test(heading.trim());
    const [tick, setTick] = useState(0);
    useEffect(() => {
        document.documentElement.classList.add('dv-reel-mode');
        return () => { document.documentElement.classList.remove('dv-reel-mode'); };
    }, []);
    const markAndRefresh = (index: number) => { markRead(id, index); setTick((value) => value + 1); };

    const runningHead = <header className="dv-sheet-run">
        <span>{chapter?.ar ?? data.titleAr}</span>
        <span className="en">{chapter?.en ?? data.titleEn}</span>
    </header>;

    const pageNumber = (position: number) => <div className="dv-sheet-foot dv-foot3">
        <span className="dv-foot-brand">Dentaverse Library</span>
        <span className="dv-foot-num">{dvNum(position + 1)} / {dvNum(pages.length)}</span>
        <span className="dv-foot-subject">{subject}</span>
    </div>;

    /* One list of section names for the index, taken from whichever reading is on screen. */
    const indexLabels: string[] = arabicChapter
        ? data.sections.map((section) => section.ar)
        : ((EN[id]?.sections ?? []) as { headingEn?: string }[]).map((section) => section.headingEn ?? '');
    return <Boundary><div className="dv-reader dv-reader-scroll">
        {/* A chapter is a page of the library, so it carries the library's own mark at the top like
            every other page; a reader who lands here from a link can always get back. */}
        <div className="dv-secbar" data-tick={tick}>
            {/* One step back, from the top of the chapter: the page he came from, not the home page.
                A chapter opened from a link has no history behind it, and that is when it goes home. */}
            <button
                type="button"
                className="dv-secbar-chip dv-back-btn"
                aria-label="رجوع"
                onClick={() => {
                    if (window.history.length > 1) window.history.back();
                    else window.location.assign('/');
                }}
            ><span aria-hidden="true">→</span> رجوع</button>
            {/* A chapter is sixty screens long; this chip lives in the strip that stays at the top,
                so getting back up never depends on a floating button that covers the text. */}
            <button
                type="button"
                className="dv-secbar-chip dv-top-btn"
                aria-label="فوق"
                title="فوق"
                onClick={() => {
                    /* instant, and on the element that actually scrolls: a smooth scroll read
                       straight after the tap looked like a half-screen jump, and the scroller here
                       is the document, not necessarily the window */
                    const scroller = (document.scrollingElement || document.documentElement) as HTMLElement;
                    scroller.scrollTop = 0;
                    document.body.scrollTop = 0;
                    window.scrollTo(0, 0);
                }}
            ><span aria-hidden="true">↑</span></button>
            {hasEnglish && <button
                type="button"
                className="dv-secbar-chip dv-lang-chip"
                aria-pressed={arabicChapter}
                onClick={() => { const next = !arabicChapter; writeLangPref(next); if (next) setArabicChapter(true); else void loadEnglishChapter(subjectKey, id).then(() => setArabicChapter(false)); }}
            ><span className="dv-lang-words">{arabicChapter ? 'Read in English' : 'اقرأ بالعربي'}</span></button>}
            {/* The index serves both readings: an English reader opens the chapter in English, so an
                index that only existed in the Arabic view left him with none. The English headings come
                from the English file and jump to the English sections. */}
            {indexLabels.length > 0 && <span className="dv-secbar-h">في الشابتر</span>}
            {indexLabels.length > 0 && <button
                type="button"
                className={`dv-secbar-chip dv-idx-toggle${idxOpen ? ' is-open' : ''}`}
                aria-expanded={idxOpen}
                aria-controls="dv-secbar-list"
                onClick={() => setIdxOpen(open => !open)}
            ><span className="dv-idx-words">{arabicChapter ? 'في الشابتر' : 'In this chapter'} — </span>{dvNum(indexLabels.length)} <span aria-hidden="true">{idxOpen ? '▲' : '▼'}</span></button>}
            {indexLabels.length > 0 && <div id="dv-secbar-list" className={`dv-secbar-list${idxOpen ? ' is-open' : ''}`}>
                {/* the bar carries no title on a phone, so the panel says which chapter this is */}
                <span className="dv-secbar-list-title">{arabicChapter ? (chapter?.ar ?? data.titleAr) : (chapter?.en ?? data.titleEn)}</span>
                {indexLabels.map((label, position) => <button
                    key={position}
                    type="button"
                    className={`dv-secbar-chip${arabicChapter && isRead(id, position) ? ' is-read' : ''}`}
                    onClick={() => {
                        const target = document.getElementById(`${arabicChapter ? 'sec' : 'en-sec'}-${position}`);
                        if (target) target.scrollIntoView({ block: 'start' });
                        /* picking a section closes the panel: the reader wants the section, not the list */
                        setIdxOpen(false);
                    }}
                ><span className="dv-idx-num">{dvNum(position + 1)}</span><span className="dv-idx-label">{label}</span></button>)}
            </div>}
        </div>
        {pages.map((current, index) => <React.Fragment key={index}>
            {current.kind === 'title' && <article className="dv-sheet dv-sheet-title dv-opener">
                {/* The chapter's own name comes first. It used to sit under a full-width cover
                    figure and a table of contents, so a student opening a chapter on a phone saw
                    an image and a list before he saw what he had opened. */}
                <div className="dv-opener-mark">
                    <span className="dv-mark">Dentaverse Library</span>
                    <img className="dv-opener-logo" src={logo} alt="Dentaverse" width={18} height={18} />
                </div>
                {/* The reading language leads: an English reader opens on the English name with the
                    Arabic under it, and the Arabic reader the other way round. Same two strings. */}
                <h1 className="dv-opener-ar">{arabicChapter ? data.titleAr : data.titleEn}</h1>
                <span className="dv-opener-en">{arabicChapter ? data.titleEn : data.titleAr}</span>
                <span className="dv-opener-rule" />
                <ChapterAudioBlock id={id} />
                <span className="dv-opener-count">{plural(data.sections.length, 'قسم', 'قسمين', 'أقسام', 'قسم')} بالعربي، والمصطلحات بالإنجليزي · {dvNum(pages.length)} صفحة</span>
                <span className="dv-opener-meta">{dvNum(chapterWords(data))} كلمة · {figures.length > 0 ? `${plural(figures.length, 'صورة واحدة', 'صورتين', 'صور', 'صورة')} مشروحة` : 'من غير صور'}</span>
                <span className="dv-opener-updated">صدرت في {arabicDate(CONTENT_UPDATED)}</span>
                {figures[0] && figureInline[figures[0].url] && <img className="dv-opener-hero" src={figureInline[figures[0].url]} alt="" />}
                {/* The print view is a route in this same app, so it is always opened in place.
                    It used to be an absolute link in a new tab whenever the app was not framed,
                    and that tab lands on the content host with no lease and shows nothing but
                    "Content lease required". Staying inside the app keeps the lease with the page. */}
                <Link className="dv-pdf-btn" to={`/print/${backTo.replace(/^\//, '')}/${id}`}>تحميل الشابتر PDF</Link>
                {/* Folded on load in both readings: open, a 41-section list pushed the first
                    paragraph two and a half screens down a phone. The strip at the top of the page
                    opens it in one tap, and the two readings now start the same way. */}
                <details className="dv-toc">
                    {/* The header follows its own rows: an Arabic header over forty-one English rows
                        reads as an unfinished block. Nothing else in the chrome changes. */}
                    <summary className="dv-toc-h">{arabicChapter
                        ? <>في الشابتر · {plural(data.sections.length, 'قسم', 'قسمين', 'أقسام', 'قسم')}</>
                        : <>In this chapter · {dvNum(data.sections.length)} {data.sections.length === 1 ? 'section' : 'sections'}</>}</summary>
                    <ul>
                        {data.sections.map((section, position) => <li key={position}>
                            <a className="dv-toc-row" href={arabicChapter ? `#sec-${position}` : `#en-sec-${position}`}>
                                <span className="dv-toc-ar">{arabicChapter ? section.ar : (indexLabels[position] || section.ar)}</span>
                                <span className="dv-toc-dots" />
                                <span className="dv-toc-en">{dvNum(position + 1)}</span>
                            </a>
                        </li>)}
                    </ul>
                </details>
                {pdf && <div className="dv-download">
                    <ButtonLink href={pdf} variant="secondary" compact>تحميل الشابتر PDF</ButtonLink>
                    <span className="dv-download-note">ملف كامل بالعربي ومصطلحاته بالإنجليزي · يفتح في Google Drive بحساب a98ala@gmail.com</span>
                </div>}
            </article>}

            {current.kind === 'sec' && <article className={`dv-sheet dv-unit dv-idea${isWhy(data.sections[current.i].ar) ? ' dv-why' : ''}${data.sections[current.i].kind ? ` dv-kind dv-kind-${data.sections[current.i].kind}` : ''}`} id={`sec-${current.i}`}>
                {data.sections[current.i].kind === 'case' && <span className="dv-kind-badge">حالة سريرية</span>}
                {data.sections[current.i].kind === 'practice' && <span className="dv-kind-badge">حالة عملية</span>}
                {data.sections[current.i].kind === 'expect' && <span className="dv-kind-badge">أسئلة متوقعة في الامتحان</span>}
                {data.sections[current.i].kind === 'map' && <span className="dv-kind-badge">خريطة ذهنية</span>}
                <h2 className="dv-sheet-h2">{data.sections[current.i].ar}</h2>
                {leadOf(current.i) && <p className="dv-p dv-idea-lead">{richText(leadOf(current.i), data.terms, `lead${current.i}`)}</p>}
                {figuresOf(current.i).map((figureIndex) => <FigureBlock
                    key={figureIndex}
                    figure={figures[figureIndex]}
                    idPrefix={`${id}-${current.i}-${figureIndex}`}
                />)}
                {data.deep
                    ? <RichBody blocks={deepRest(current.i)} terms={data.terms} moreDetails />
                    : <>
                        <p className="dv-summary"><span className="dv-summary-label">الخلاصة في سطر</span>{richText(summaryOf(current.i), data.terms, `sum${current.i}`)}</p>
                        <details className="dv-more">
                            <summary>اقرا أكتر</summary>
                            <RichBody blocks={restOf(current.i)} terms={data.terms} />
                        </details>
                    </>}
                <SectionCheck
                    question={checkFor(current.i)}
                    onAnswered={() => markAndRefresh(current.i)}
                />
            </article>}

            {current.kind === 'mcq' && <article className="dv-sheet" id="dv-mcq">
                {practiceLayer && <span className="dv-sheet-kicker">Practice layer · English</span>}
                <h2 className="dv-sheet-h2">{practiceLayer ? 'Multiple choice' : 'أسئلة اختيار من متعدد'}</h2>
                <span className="dv-sheet-h2-en">{practiceLayer ? `Multiple choice · ${(data.quiz ?? []).length} questions` : arNumbers(`Multiple choice · ${questionsLine((data.quiz ?? []).length)}`)}</span>
                <QuizSet items={data.quiz} id={id} lang={practiceLayer ? 'en' : 'ar'} />
            </article>}

            {current.kind === 'english' && <article className="dv-sheet dv-sheet-en" id="dv-english">
                {/* The English text is a file of its own. Until it is here the sheet says it is
                    loading instead of drawing headings with nothing under them, which is what a
                    student saw when that file hung. */}
                {EN[id]
                    ? <EnglishBody id={id} arabic={data.sections} titleAr={data.titleAr} titleEn={data.titleEn} figures={data.figures as unknown as ReaderFigure[] | undefined} />
                    : <ContentLoading />}
            </article>}

            {current.kind === 'practice' && <article className="dv-sheet dv-sheet-practice" id="dv-practice">
                <h2 className="dv-sheet-h2">{practiceLayer ? 'Practice layer' : 'طبقة التدريب'}</h2>
                {!practiceLayer && <span className="dv-sheet-h2-en">Practice layer</span>}
                {practiceLayer
                    ? <p className="dv-practice-note-en" dir="ltr">The practice layer: terms, sources, videos, the chapter questions and the essays. The questions and the exam papers are in English here; press «اقرأ بالعربي» for the Arabic.</p>
                    : <p className="dv-practice-note">طبقة التدريب اللي تحت: المصطلحات والمصادر والفيديوهات وأسئلة الشابتر والمقالي. دوس على أي سطر يوديك لناحيته.</p>}
                {/* The rows jump to their sheet. They are buttons, not links: the app routes on the
                    hash, so an href="#dv-mcq" would replace the chapter address instead of scrolling. */}
                <ul className="dv-practice-list">
                    {(practiceLayer ? PRACTICE_ROWS_EN : PRACTICE_ROWS).map(([label, target]) => <li key={target + label}>
                        <button type="button" className="dv-practice-link" onClick={() => {
                            const element = document.getElementById(target);
                            if (element) element.scrollIntoView({ block: 'start' });
                        }}>
                            <span>{label}</span>
                            <span className="dv-practice-arrow" aria-hidden="true">↓</span>
                        </button>
                    </li>)}
                </ul>
            </article>}

            {current.kind === 'essays' && <article className="dv-sheet" id="dv-essays">
                {practiceLayer && <span className="dv-sheet-kicker">Practice layer · English</span>}
                <h2 className="dv-sheet-h2">{practiceLayer ? 'Essay questions' : 'أسئلة مقالية'}</h2>
                {!practiceLayer && <span className="dv-sheet-h2-en">{arNumbers(`Essay questions · ${questionsLine(data.essays?.length ?? 0)}`)}</span>}
                <div className="dv-essay-list">
                    {(data.essays ?? []).map((item, position) => <EssayCard key={position} item={item} terms={data.terms} idPrefix={`essay${position}`} en={practiceLayer} />)}
                </div>
            </article>}

            {current.kind === 'terms' && <article className="dv-sheet" id="dv-terms">
                {practiceLayer && <span className="dv-sheet-kicker">Practice layer · English</span>}
                <h2 className="dv-sheet-h2">{practiceLayer ? 'Terms' : 'مصطلحات الشابتر'}</h2>
                {!practiceLayer && <span className="dv-sheet-h2-en">Terms</span>}
                <ul className="dv-terms">
                    {(data.terms ?? []).map((term, index) => <li key={`${term.en}-${index}`}>
                        {!practiceLayer && <span className="dv-term-ar">{term.ar}</span>}
                        <span className="dv-term-en">{term.en}</span>
                        {!practiceLayer && (term.aliases || []).length > 0 && <span className="dv-term-alias">ويُسمى كمان: {(term.aliases || []).join(' · ')}</span>}
                    </li>)}
                </ul>
            </article>}

            {current.kind === 'end' && <article className="dv-sheet dv-sheet-title" id="dv-end">
                <span className="dv-sheet-kicker">{practiceLayer ? 'End of chapter' : 'آخر الشابتر'}</span>
                <h2 className="dv-sheet-h2">{practiceLayer ? 'In short' : `خلص ${data.titleAr}`}</h2>
                <span className="dv-sheet-h2-en">{data.titleEn}</span>
                {audioTrack && <ChapterAudio audio={audioTrack} en={practiceLayer} />}
                {featuredVideo && <a className="dv-video-row" href={featuredVideo.url} target="_blank" rel="noopener noreferrer">
                    <span className="dv-video-play" aria-hidden="true" />
                    <span className="dv-video-row-text">
                        <span className="dv-video-row-h">{featuredVideo.grammarOnlyNote ? (practiceLayer ? 'Grammar only' : 'شرح القواعد فقط') : (practiceLayer ? 'Chapter explained on YouTube' : 'شرح الشابتر على يوتيوب')}</span>
                        <span className="dv-video-row-t">{practiceLayer ? ((featuredVideo as { titleEn?: string }).titleEn || featuredVideo.title) : arNumbers(featuredVideo.title)}{featuredVideo.channel ? ` · ${featuredVideo.channel}` : ''}</span>
                        {featuredVideo.grammarOnlyNote && <span className="dv-video-row-note">{featuredVideo.grammarOnlyNote}</span>}
                        {(featuredVideo as { note?: string; noteEn?: string }).note && <span className="dv-video-row-note">{practiceLayer ? ((featuredVideo as { noteEn?: string }).noteEn || (featuredVideo as { note?: string }).note) : (featuredVideo as { note?: string }).note}</span>}
                    </span>
                </a>}
                {arabicVideos[id] && <a className="dv-video-row is-ar" href={arabicVideos[id].url} target="_blank" rel="noopener noreferrer">
                    <span className="dv-video-play" aria-hidden="true" />
                    <span className="dv-video-row-text">
                        <span className="dv-video-row-h">{practiceLayer ? 'Arabic explanation' : 'شرح عربي'}{arabicVideos[id].match === 'closest' && <span className="dv-video-tag">{practiceLayer ? 'closest match' : 'أقرب حاجة'}</span>}</span>
                        <span className="dv-video-row-t"><bdi>{practiceLayer ? (arabicVideos[id].titleEn || arabicVideos[id].title) : arNumbers(arabicVideos[id].title)}</bdi> · <bdi>{practiceLayer ? (arabicVideos[id].channelEn || arabicVideos[id].channel) : arabicVideos[id].channel}</bdi> · <bdi dir="ltr">{arabicVideos[id].duration}</bdi></span>
                        {arabicVideos[id].note && <span className="dv-video-row-note">{practiceLayer ? (arabicVideos[id].noteEn || arabicVideos[id].note) : arabicVideos[id].note}</span>}
                    </span>
                </a>}
                {(arabicVideos[id]?.also ?? []).map((extra) => <a className="dv-video-row is-ar" key={extra.url} href={extra.url} target="_blank" rel="noopener noreferrer">
                    <span className="dv-video-play" aria-hidden="true" />
                    <span className="dv-video-row-text">
                        <span className="dv-video-row-h">{practiceLayer ? 'Arabic explanation, complementary' : 'شرح عربي مكمّل'}</span>
                        <span className="dv-video-row-t"><bdi>{practiceLayer ? (extra.titleEn || extra.title) : extra.title}</bdi> · <bdi>{practiceLayer ? (extra.channelEn || extra.channel) : extra.channel}</bdi></span>
                        {extra.note && <span className="dv-video-row-note">{practiceLayer ? (extra.noteEn || extra.note) : extra.note}</span>}
                    </span>
                </a>)}
                {restVideos.length > 0 && <details className="dv-video-more">
                    <summary>{restVideos.length === 1 ? (practiceLayer ? 'Another video for the chapter' : 'فيديو تاني للشابتر') : (practiceLayer ? `More videos for the chapter (${restVideos.length})` : `فيديوهات تانية للشابتر (${dvNum(restVideos.length)})`)}</summary>
                    <ul className="dv-video-links">
                        {restVideos.map((video) => <li key={video.url}>
                            <a className="dv-video-link" href={video.url} target="_blank" rel="noopener noreferrer">{video.channel}</a>
                            <span className="dv-video-gap">{practiceLayer ? ((video as { titleEn?: string }).titleEn || video.title) : video.title}</span>
                            {video.grammarOnlyNote && <span className="dv-video-gap">{practiceLayer ? 'Grammar only: ' : 'القواعد فقط: '}{video.grammarOnlyNote}</span>}
                        </li>)}
                    </ul>
                </details>}
                {((data as { books?: { title: string; titleEn?: string; kind: 'book' | 'summary' | 'chapter'; url: string; note?: string; noteEn?: string }[] }).books?.length ?? 0) > 0 && <div className="dv-sources dv-chapter-books">
                    <h3 className="dv-videos-h">{practiceLayer ? 'The book and the summary for this subject' : 'كتاب المادة والملخص'}</h3>
                    <ul className="dv-video-links">
                        {(data as { books?: { title: string; titleEn?: string; kind: string; url: string; note?: string; noteEn?: string }[] }).books!.map((book) => <li key={book.url}>
                            <a className="dv-video-link" href={book.url} target="_blank" rel="noopener noreferrer">
                                <bdi>{practiceLayer ? (book.kind === 'summary' ? 'Master summary: ' : book.kind === 'chapter' ? 'Book chapter: ' : 'Book: ') : (book.kind === 'summary' ? 'ملخص شامل: ' : book.kind === 'chapter' ? 'فصل من الكتاب: ' : 'كتاب: ')}{practiceLayer ? (book.titleEn || book.title) : book.title}</bdi>
                            </a>
                            {book.note && <span className="dv-video-row-note">{practiceLayer ? (book.noteEn || book.note) : book.note}</span>}
                        </li>)}
                    </ul>
                </div>}
                {(data.sources?.length ?? 0) > 0 && <div className="dv-sources">
                    <h3 className="dv-videos-h">{practiceLayer ? 'Sources' : 'المصادر'}</h3>
                    <ul className="dv-video-links">
                        {(data.sources ?? []).map((source, index) => {
                            /* A source can be a book or a lecture handout that has no address: 22 of them
                               across the library. Those were rendered as a link with an empty href, so
                               clicking one reloaded the page, and every one of them shared the empty
                               string as a React key. A source without an address is now plain text. */
                            const url = (source.url ?? '').trim();
                            const label = practiceLayer ? ((source as { titleEn?: string }).titleEn || source.title) : source.title;
                            return <li key={url || `s${index}`}>
                                {url
                                    ? <a className="dv-video-link" href={url} target="_blank" rel="noopener noreferrer">{label}</a>
                                    : <span className="dv-video-link is-plain">{label}</span>}
                            </li>;
                        })}
                    </ul>
                </div>}
                <ChapterDone id={id} nextChapter={nextChapter} prevChapter={prevChapter} base={backTo} questions={data.quiz} lang={practiceLayer ? 'en' : 'ar'} />
                <div className="dv-actions-row">
                    <Link className="file-button is-compact" data-variant="secondary" to={backTo}>{arabicChapter ? 'ارجع للفصول' : 'Back to chapters'}</Link>
                    {/* the print control also sits at the end of the chapter, so a reader who
                        reopened mid-way never has to scroll back to the top to find it */}
                    {(rescueIds as string[]).includes(id) && <Link className="file-button is-compact" to={`/rescue/${subjectKey}/${id}`}>{arabicChapter ? 'أنقذني قبل السكشن' : 'Save me before the section'}</Link>}
                    <Link className="file-button is-compact" data-variant="primary" to={`/print/${backTo.replace(/^\//, '')}/${id}`}>{arabicChapter ? arNumbers('طباعة الشابتر / حفظ PDF') : 'Print chapter / save PDF'}</Link>
                </div>
            </article>}
        </React.Fragment>)}

    </div></Boundary>;
}

/** A print address that matches no chapter still has to say so, never print a blank page. */
/* ---- الحالة الموحّدة لأي حتة لسه مش منزّلة: عنوان واحد وسطر واحد وطريق رجوع ---- */
function MissingState({ title, line, subjectKey }: { title: string; line: string; subjectKey?: string }) {
    return <section className="dv-sheet dv-sheet-title" id="dv-missing">
        <span className="dv-sheet-kicker">لسه مش جاهزة</span>
        <h2 className="dv-sheet-h2">{title}</h2>
        <span className="dv-sheet-h2-en">Not ready yet</span>
        <p className="dv-p">{line}</p>
        <div className="dv-actions-row">
            {subjectKey && <Link className="file-button is-compact" data-variant="primary" to={`/${subjectKey}`}>ارجع للمادة</Link>}
            <Link className="file-button is-compact" data-variant={subjectKey ? 'secondary' : 'primary'} to="/">ارجع للرئيسية</Link>
        </div>
    </section>;
}


/* An address from before the cards page was named /cards: the old link and any bookmark that kept
   it land on the page itself instead of on «الحتة دي لسه بتتكمل». */
function RedirectTo({ to }: { to: string }) {
    const navigate = useNavigate();
    useEffect(() => { navigate(to, { replace: true }); }, [navigate, to]);
    return null;
}

function PageMissing() {
    const start = (() => {
        try {
            const host = window as unknown as { instinctFile?: { initialRoute?: string }; dvHost?: { initialRoute?: string } };
            const raw = host.instinctFile?.initialRoute ?? host.dvHost?.initialRoute ?? window.location.pathname;
            return raw.split('?')[0].split('#')[0];
        } catch { return '/'; }
    })();
    const first = start.split('/').filter(Boolean)[0] ?? '';
    const known = ['histology', 'anatomy', 'biology', 'physiology', 'biochemistry', 'hospital-management', 'human-rights', 'quality-in-dentistry', 'english'];
    return <MissingState
        title="الصفحة مش موجودة"
        line="اللينك ده مش موجود في المكتبة. ارجع للرئيسية، أو افتح مادة من القائمة."
        subjectKey={known.includes(first) ? first : undefined} />;
}

function PrintMissing() {
    /* The printed sheet reads in the language it is printed in: English sets the page
       left-to-right, so the sources and the answers line up the way an English sheet should. */
    return <div className="dv-print" dir={arabic ? 'rtl' : 'ltr'}>
        <header className="dv-print-head">
            <span className="dv-print-mark">Dentaverse Library</span>
            <h1>الشابتر مش موجود في العنوان ده</h1>
            <p>عنوان الطباعة بياخد مفتاح المادة ومعرّف الشابتر زي ما هما في الفهرس، مش اسم المادة كامل.</p>
        </header>
        <section className="dv-print-sec">
            <h2>الوصول الصح</h2>
            <p className="dv-p">{arNumbers('افتح الشابتر من صفحة المادة، وبعدها دوس «طباعة الشابتر / حفظ PDF» في آخر صفحة الشابتر. اللينك اللي بيتولد هناك هو اللي بيطبع الشابتر كامل.')}</p>
            <ul className="dv-print-sources">
                <li><Link to="/">كل المواد</Link></li>
            </ul>
        </section>
    </div>;
}

function PrintChapter({ id }: { id: string }) {
    const chaptersContent = useLazyTable<Record<string, { sections?: Section[] }>>('chapters', () => import('./chapter').then((m) => m.chaptersContent as never), {});
    const sections = chaptersContent[id] ?? [];
    const chapter = chapters.find((item) => item.id === id);
    /* The printed sheet reads in the language it is printed in: English sets the page
       left-to-right, so the sources and the answers line up the way an English sheet should. */
    return <div className="dv-print" dir={arabic ? 'rtl' : 'ltr'}>
        <div className="dv-print-head">
            <span className="dv-print-brand">Dentaverse Library</span>
            <h1 className="dv-print-title">{chapter ? `${chapter.en} — ${chapter.ar}` : 'Histology'}</h1>
        </div>
        {sections.map((section) => <section className="dv-print-section" key={section.id}>
            <h2 className="dv-print-h2">{section.ar}<span className="dv-print-en">{section.en}</span></h2>
            {section.image && <img className="dv-print-figure" src={section.image.src} alt={section.image.alt} />}
            {section.bodyAr.map((paragraph) => <p className="dv-p" key={paragraph}>{paragraph}</p>)}
            {section.pointsAr && <ul className="dv-points">
                {section.pointsAr.map((point) => <li key={point}>{point}</li>)}
            </ul>}
            {section.bodyEn.map((paragraph) => <p className="dv-p-en" key={paragraph}>{paragraph}</p>)}
            {section.pointsEn && <ul className="dv-points-en">
                {section.pointsEn.map((point) => <li key={point}>{point}</li>)}
            </ul>}
            {section.image && <p className="dv-print-credit">{section.image.credit}</p>}
        </section>)}
    </div>;
}

/* The closing line belongs to the reading pages, not under a question or a one-page sheet. */
function useQuietClosing() {
    useEffect(() => {
        document.body.classList.add('is-quiz');
        return () => document.body.classList.remove('is-quiz');
    }, []);
}

function Quiz() {
    useQuietClosing();
    const [arabic, setArabic] = useSiteLanguage();
    const [index, setIndex] = useState(0);
    const [picked, setPicked] = useState<number | null>(null);
    const [score, setScore] = useState(0);
    const [finished, setFinished] = useState(false);
    const question = quiz[index];

    const choose = (option: number) => {
        if (picked !== null) return;
        setPicked(option);
        if (option === question.answer) setScore((value) => value + 1);
    };

    const next = () => {
        if (index + 1 >= quiz.length) setFinished(true);
        else { setIndex(index + 1); setPicked(null); }
    };

    const restart = () => { setIndex(0); setPicked(null); setScore(0); setFinished(false); };

    if (finished) {
        return <>
            <Header
                title="نتيجة الاختبار"
                fact={`${dvNum(score)} من ${dvNum(quiz.length)}`}
                intro={score >= 8
                    ? 'مستوى كويس. راجع بس الأسئلة اللي غلطت فيها قبل الامتحان.'
                    : score >= 5
                        ? 'أساس كويس، لكن فيه نقط محتاجة مراجعة. اقرأ التعليل تحت كل سؤال غلطت فيه.'
                        : 'محتاج ترجع للفصل تاني. اقرأ الملخص وبعدها أعد الاختبار.'}
            />
            <Group label="الأسئلة" heading>
                <div className="dv-list">
                    {quiz.map((item, itemIndex) => <Item
                        key={item.q}
                        name={`${dvNum(itemIndex + 1)}. ${item.q}`}
                        detail={item.why}
                        tags={[`الإجابة الصحيحة: ${item.options[item.answer]}`]}
                    />)}
                </div>
            </Group>
            <div className="dv-actions-row">
                <button type="button" className="file-button is-compact dv-primary" onClick={restart}>أعد الاختبار</button>
                <Link className="file-button is-compact" data-variant="secondary" to="/histology/epithelium">ارجع للفصل</Link>
            </div>
        </>;
    }

    return <>
        <Header
            title="اختبر نفسك"
            fact={`سؤال ${dvNum(index + 1)} من ${dvNum(quiz.length)}`}
            intro="اختار إجابة واحدة. هتعرف صح ولا غلط فورًا، ومعاها التعليل."
        />
        <Group label="السؤال" heading>
            <p><button type="button" className="dv-secbar-chip dv-lang-chip" aria-pressed={arabic} onClick={() => setArabic(!arabic)}>{arabic ? 'اقرأ بالإنجليزي' : 'اقرأ بالعربي'}</button></p>
            <div className="dv-question" dir={arabic ? undefined : 'ltr'}>{arabic ? question.q : (question.qEn || question.q)}</div>
            <div className="dv-options">
                {question.options.map((option, optionIndex) => {
                    const state = picked === null
                        ? 'idle'
                        : optionIndex === question.answer
                            ? 'correct'
                            : optionIndex === picked
                                ? 'wrong'
                                : 'muted';
                    return <button
                        key={option}
                        type="button"
                        className="dv-option"
                        data-state={state}
                        onClick={() => choose(optionIndex)}
                    >{arabic ? option : (question.optionsEn?.[optionIndex] || option)}</button>;
                })}
            </div>
            {picked !== null && <div className="dv-feedback" data-correct={picked === question.answer} role="status">
                <strong>{picked === question.answer ? 'صح' : 'غلط'}</strong>
                <p dir={arabic ? undefined : 'ltr'}>{arabic ? question.why : (question.whyEn || question.why)}</p>
            </div>}
            {picked !== null && <div className="dv-actions-row">
                <button type="button" className="file-button is-compact dv-primary" onClick={next}>
                    {index + 1 >= quiz.length ? 'شوف النتيجة' : 'السؤال اللي بعده'}
                </button>
            </div>}
            <Caption>الأسئلة من ملخص الفصل، والإجابات من مفتاح الإجابات اللي فيه.</Caption>
        </Group>
    </>;
}

function Sheet() {
    useQuietClosing();
    return <>
        <Header
            title="ورقة ليلة الامتحان"
            fact="Epithelium · صفحة واحدة"
            intro="اللي بيتنسى في الامتحان: الخصائص، الوظائف، وأخطاء شائعة. اقرأها قبل الامتحان مباشرة."
        />

        <Group label="الخصائص السبع" heading>
            <Text><Bullets items={sheetCharacters} /></Text>
        </Group>

        <Group label="أسطح الخلية" heading>
            <Table
                caption="كل سطح وتركيبه"
                options={[
                    { number: 1, name: 'قمي Apical' },
                    { number: 2, name: 'جانبي Lateral' },
                    { number: 3, name: 'قاعدي Basal' },
                ]}
                rows={[
                    { label: 'المكان', values: ['المواجه للتجويف أو السطح الحر', 'بين خلية وأخرى', 'المواجه للغشاء القاعدي'] },
                    { label: 'أهم ما يوجد به', values: ['microvilli · cilia · stereocilia · glycocalyx', 'tight junction · adherens · desmosome · gap junction', 'hemidesmosomes · basal infoldings · pinocytotic vesicles'] },
                ]}
            />
        </Group>

        <Group label="الوظائف" heading>
            <Rows>
                {sheetFunctions.map((fn, index) => <Row key={fn.label} number={index + 1} name={fn.label} detail={fn.value} />)}
            </Rows>
        </Group>

        <Group label="أخطاء شائعة في الامتحان" heading>
            <Text><Bullets items={sheetTraps} /></Text>
        </Group>

        <Callout title="الفكرة اللي تربط الفصل" tone="note">
            أي نسيج طلائي تقابله: اسأل كام طبقة؟ ثم شكل الخلية اللي على السطح؟ ثم هل على سطحها تخصص (زوائد أو أهداب)؟ الإجابة على الثلاثة هي الاسم الكامل.
        </Callout>

        <Callout title="للطباعة" tone="note">
            <Paragraph>نفس الورقة دي موجودة كملف PDF صفحة واحدة في المحادثة، تنزّله وتطبعه.</Paragraph>
        </Callout>

        <div className="dv-actions-row">
            <Link className="file-button is-compact" data-variant="secondary" to="/histology/epithelium/quiz">اختبر نفسك</Link>
            <Link className="file-button is-compact" data-variant="secondary" to="/histology/epithelium">ارجع للفصل</Link>
        </div>
    </>;
}

const DAY = 24 * 60 * 60 * 1000;
function startOfToday(): Date {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
}

function Plan() {
    const progress = useChapterProgress();
    const [plan, setPlanState] = useState(() => getPlan());
    const examDate = plan.exam;
    const hours = plan.hours;
    const setExamDate = (value: string) => { setPlanState({ ...plan, exam: value }); setPlan(value, plan.hours); };
    const setHours = (value: string) => { setPlanState({ ...plan, hours: value }); setPlan(plan.exam, value); };
    const today = startOfToday();
    const exam = /^\d{4}-\d{2}-\d{2}$/.test(examDate) ? new Date(`${examDate}T00:00:00`) : null;
    const daysLeft = exam ? Math.round((exam.getTime() - today.getTime()) / DAY) : null;
    const perDayHours = Math.max(1, Math.min(12, Number(hours) || 2));
    /* A chapter is about 45 minutes of reading with its figures, so the plan says what it assumes. */
    const chaptersPerDay = Math.max(1, Math.round((perDayHours * 60) / 45));
    const pending = ALL_CHAPTERS.filter((row) => !progress.isDone(row.id));
    const neededDays = pending.length > 0 ? Math.ceil(pending.length / chaptersPerDay) : 0;
    const todaysRows = pending.slice(0, chaptersPerDay);
    const lastRow = chapterRow(progress.last);
    const label = (date: Date) => date.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
    const tight = daysLeft !== null && daysLeft >= 0 && neededDays > daysLeft;

    return <>
        <Header
            title="خطة المذاكرة"
            fact={`${dvNum(ALL_CHAPTERS.length)} شابتر · ${daysLeft === null ? 'اختار تاريخ الامتحان' : `${plural(daysLeft, 'يوم واحد للامتحان', 'يومين للامتحان', 'أيام للامتحان', 'يوم للامتحان')}`}`}
            intro="حدّد يوم الامتحان وعدد الساعات اللي تقدر تذاكر فيها في اليوم، والخطة تحسبلك الشباتر بتاعت النهاردة."
        />

        <Group label="امتحانك" heading>
            <label className="dv-date-label" htmlFor="exam-date">تاريخ الامتحان</label>
            <input
                id="exam-date"
                className="dv-date"
                type="date"
                dir="ltr"
                value={examDate}
                onChange={(event) => setExamDate(event.target.value)}
            />
            {/* The picker follows the device's language, which is not always Arabic, so the chosen
                day is written out in Arabic under it. */}
            {examDate && <p className="dv-date-ar" dir="rtl">{(() => {
                const when = new Date(`${examDate}T00:00:00`);
                return Number.isNaN(when.getTime()) ? '' : when.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
            })()}</p>}
            <Caption>التاريخ والساعات بيتحفظوا مع تقدّمك في نفس المكان.</Caption>

            <label className="dv-date-label" htmlFor="study-hours">كام ساعة في اليوم تقدر تذاكر؟</label>
            <div className="dv-hours" id="study-hours">
                {[1, 2, 3, 4, 5, 6].map((value) => <button
                    key={value}
                    type="button"
                    className={`dv-hours-btn${perDayHours === value ? ' is-active' : ''}`}
                    onClick={() => setHours(String(value))}
                >{dvNum(value)}</button>)}
                <span className="dv-hours-unit">ساعة</span>
            </div>
            <Caption>الحساب على 45 دقيقة للشابتر مع الصور والمصطلحات. عدّل الساعات لو إيقاعك أسرع أو أبطأ.</Caption>
        </Group>

        {daysLeft === null
            ? <Caption>اختار تاريخ الامتحان، والخطة هتظهر هنا.</Caption>
            : daysLeft < 0
                ? <Callout title="التاريخ فات" tone="warning"><Paragraph>اختار تاريخ في المستقبل.</Paragraph></Callout>
                : <>
                    <Facts items={[
                        { label: 'فاضل للامتحان', value: plural(daysLeft, 'يوم واحد', 'يومين', 'أيام', 'يوم') },
                        { label: 'شباتر فاضلة', value: plural(pending.length, 'شابتر واحد', 'شابترين', 'شباتر', 'شابتر') },
                        { label: 'في اليوم', value: plural(chaptersPerDay, 'شابتر واحد', 'شابترين', 'شباتر', 'شابتر') },
                    ]} />
                    {tight && <Callout title="الخطة أطول من الأيام" tone="warning">
                        <Paragraph>بالإيقاع ده محتاج {dvNum(neededDays)} يوم، وفاضل {dvNum(daysLeft)}. زوّد الساعات أو اختار شباتر أقصر في البداية.</Paragraph>
                    </Callout>}
                    {pending.length === 0
                        ? <Caption>خلصت كل الشباتر. استخدم صفحة الامتحان للمراجعة.</Caption>
                        : <Group label={`النهاردة · ${label(today)}`} heading>
                            <div className="dv-list">
                                {todaysRows.map((row) => <Item
                                    key={row.id}
                                    name={row.en}
                                    detail={`${row.subjectEn} · ${row.ar}`}
                                    tags={progress.last === row.id ? ['كمّل من هنا'] : undefined}
                                    action={<Link className="file-button is-compact" data-variant="primary" to={`/${row.subjectKey}/${row.id}`}>افتح</Link>}
                                />)}
                            </div>
                            <Caption>اللي بعدهم بيتوزّع على الأيام الجاية بنفس الإيقاع.</Caption>
                        </Group>}
                    {lastRow && <div className="dv-continue">
                        <Link className="file-button is-compact" data-variant="secondary" to={`/${lastRow.subjectKey}/${lastRow.id}`}>كمّل من مكانك · {lastRow.ar}</Link>
                    </div>}
                </>}

        <div className="dv-actions-row">
            <Link className="file-button is-compact" data-variant="secondary" to="/progress">تقدّمي وكود التقدّم</Link>
            <Link className="file-button is-compact" data-variant="secondary" to="/homework">واجب الأسبوع</Link>
        </div>
    </>;
}

function UpdateNotice() {
    /* Deliberately inert. The previous version polled the page every three minutes, on
       every tab focus and once at load, and showed «فيه تحديث جديد · دوس للتحديث» when the
       revision ids it compared did not match. On the hosted viewer that comparison is not
       reliable, so the prompt kept coming back and read as a refresh loop. A new revision
       is picked up on the next visit instead. */
    return null;
}

function SubjectChapter({ subjectKey, id, list, label }: { subjectKey: string; id: string; list: { id: string; ar: string; en: string }[]; label: string }) {
    /* The route waited for this chapter's own file (WaitsForChapter), so the reader reads it
       straight from the map. It used to call the subject-wide loader here as well, which pulled
       every chapter of the subject — two megabytes for biology — on top of the one being read.
       The fallback below keeps a legacy address working. */
    const [tick, setTick] = useState(0);
    /* A picture file that did not arrive is said out loud instead of leaving a chapter that looks
       finished but has no figures: the reader gets a line and a retry, not a silent blank. */
    const [figuresFailed, setFiguresFailed] = useState(false);
    const [figureAttempt, setFigureAttempt] = useState(0);
    useEffect(() => {
        let live = true;
        if (!allChapterMaps[subjectKey]?.[id]) {
            loadChapterText(subjectKey, id).then(() => { if (live) setTick((value) => value + 1); }).catch(() => undefined);
        }
        /* The chapter's own pictures arrive after its text; this re-renders once they are in. */
        setFiguresFailed(false);
        ensureFiguresFor(subjectKey, id).then(() => { if (live) setTick((value) => value + 1); }).catch(() => { if (live) setFiguresFailed(true); });
        return () => { live = false; };
    }, [subjectKey, id, figureAttempt]);
    const data = allChapterMaps[subjectKey]?.[id];
    if (!data) return <div className="dv-loading">جاري تحميل الشابتر…</div>;
    return <>
        {figuresFailed && <p className="dv-figfail" dir="rtl">
            صور الشابتر ما نزّلتش. النص كامل، والصور هتيجي مع المحاولة الجاية.
            <button type="button" onClick={() => setFigureAttempt((value) => value + 1)}>جرّب تاني</button>
        </p>}
        <RichChapterReader key={`${id}-${tick}`} id={id} data={data} subject={label} backTo={`/${subjectKey}`} shelf={list} />
    </>;
}


/* The subject pages' extra links arrive from the subject components in Arabic; these are their
   English readings, so the page can follow the language choice without touching every subject. */
const EXTRA_EN: Record<string, { label: string; note: string }> = {
    'ليلة الامتحان': { label: 'Exam night', note: 'One sheet per chapter: the points, the numbers and the mistakes' },
    'بنك الأسئلة': { label: 'Question bank', note: 'More questions on every chapter, with the answer and its explanation' },
    'المسرد': { label: 'Glossary', note: 'Every term in the subject in one list' },
    'الواجب': { label: 'Homework', note: 'The homework and its solution' },
};

function SubjectHome({ subjectKey, list, extras, wip }: { subjectKey: string; list: { id: string; ar: string; en: string }[]; extras?: { to: string; ar: string; note: string }[]; wip?: string }) {
    /* The exam cannot serve twenty questions from a subject that has six: the number on the page is
       the number the paper will actually hold. */
    const examAvailable = examPool(subjectKey).filter((question) => question.kind === 'mcq').length;
    /* The rows carry a «من غير صور» chip computed from the chapter data, and that data is
       lazy-loaded per subject. Without this the list rendered before the subject arrived and
       every chapter in the library was labelled as having no pictures. */
    useSubjectContent(subjectKey);
    /* The subject page follows the reader's language choice, like the chapter: English by default
       («بس الإنجليزي رئيسي», 25 Dec) with the Arabic one tap away. */
    const [arabicPage, setArabicPage] = useState(() => readLangPref());
    const t = (arText: string, enText: string) => (arabicPage ? arText : enText);
    const hit = subjectOf(subjectKey);
    const ar = hit ? hit.subject.ar : '';
    const en = hit ? hit.subject.en : '';
    const progress = useChapterProgress();
    /* The subject's own cover photograph stands at the top of its page, the same openly licensed
       picture the home card carries, with its author and licence under it like every other image
       in the library. It arrives with the cover bundle, and the frame keeps its shape before it
       does, so nothing on the page moves when it lands. */
    const coverKey = subjectKey === 'quality-in-dentistry' ? 'quality' : subjectKey;
    const subjectCover = subjectCovers.find((item) => item.key === coverKey);
    const [coverReady, setCoverReady] = useState(() => Boolean(coverImage(coverKey)));
    useEffect(() => {
        if (coverReady || !subjectCover) return;
        let alive = true;
        loadCover(coverKey).then(() => { if (alive && coverImage(coverKey)) setCoverReady(true); });
        return () => { alive = false; };
    }, [coverReady, coverKey, subjectCover]);
    /* The number a card shows is the book's own chapter number, read from the chapter id.
       Every subject runs 1..n except chemistry, which carries 1, 2, 3, 4, 7, 10, 21, 22, so a
       position-based label called the book's chapter 7 "5." there. */
    const chapterNumber = (item: { id: string }, position: number) => {
        const found = /ch(\d+)$/.exec(item.id);
        return found ? Number(found[1]) : position + 1;
    };
    /* A number the file skips is a fact about the book, so the list shows the gap instead of
       closing it up: chemistry runs 1-4 then 7 then 10, and a student sent to «الفصل السبعة»
       must land on the chapter the book calls seven, with 5 and 6 visibly missing. */
    const chapterRows = (items: { id: string; ar: string; en: string }[]) => {
        const rows: ({ kind: 'chapter'; item: { id: string; ar: string; en: string }; position: number } | { kind: 'gap'; from: number; to: number })[] = [];
        let previous = 0;
        items.forEach((item, position) => {
            const number = chapterNumber(item, position);
            if (previous > 0 && number > previous + 1) rows.push({ kind: 'gap', from: previous + 1, to: number - 1 });
            rows.push({ kind: 'chapter', item, position });
            previous = number;
        });
        return rows;
    };
    const gapLine = (from: number, to: number) => (from === to
        ? t(`شابتر ${dvNum(from)} لسه بيتكتب`, `Chapter ${dvNum(from)} is still being written`)
        : t(`شباتر ${dvNum(from)}–${dvNum(to)} لسه بتتكتب`, `Chapters ${dvNum(from)}–${dvNum(to)} are still being written`));

    const theory = list.filter((item) => (item as { group?: string }).group !== 'practical');
    const practical = list.filter((item) => (item as { group?: string }).group === 'practical');
    const doneCount = list.filter((item) => progress.isDone(item.id)).length;
    const percent = list.length > 0 ? Math.round((doneCount / list.length) * 100) : 0;
    /* The page reads in the reader's direction, and the shell around it keeps the site's own:
       the nav, the top bar and the footer stay right-to-left whatever this page is set to. */
    return <div className="dv-subject-page" dir={arabicPage ? 'rtl' : 'ltr'} lang={arabicPage ? 'ar' : 'en'}>
        {subjectCover && coverReady && <figure className="dv-subject-hero">
            <div className="dv-subject-hero-frame">
                <img src={coverImage(coverKey)} alt={subjectCover.alt} width={1200} height={675} loading="eager" decoding="async"
                    style={{ objectPosition: subjectCover.focus ?? '50% 50%' }} />
                {/* the picture carries the subject's name, so the card under it does not repeat it */}
                <span className="dv-subject-hero-shade" aria-hidden="true" />
                {/* The picture carries the subject's name in English on a fresh visit; the Arabic
                    name on the hero comes back with the translation button, like the one below it. */}
                <div className="dv-subject-hero-title">
                    <span className="dv-subject-hero-en">{arabicPage ? ar : en}</span>
                    {arabicPage && <span className="dv-subject-hero-ar" dir="ltr">{en}</span>}
                </div>
            </div>
            <figcaption><span className="dv-subject-hero-credit">{subjectCover.credit}</span></figcaption>
        </figure>}
        <div className={subjectCover && coverReady ? 'dv-cover is-with-hero' : 'dv-cover'}>
            <span className="dv-cover-kicker">{(() => {
                const line = yearLine(subjectKey, loadUser()?.faculty ?? '');
                if (arabicPage) return line;
                return line.replace('سنة أولى', 'First year').replace('سنة تانية', 'Second year')
                    .replace('سنة تالتة', 'Third year').replace('سنة رابعة', 'Fourth year')
                    .replace('سنة خامسة', 'Fifth year');
            })()}</span>
            {/* The subject name is English on a fresh visit; the Arabic name comes back with the
                translation button, and then it is the one that leads. */}
            <h1 className="dv-cover-ar">{arabicPage ? ar : en}</h1>
            {arabicPage && <span className="dv-cover-en" dir="ltr">{en}</span>}
            <div className="dv-cover-progress">
                <span className="dv-cover-count">{t('خلصت', 'Finished')} <bdi>{dvNum(doneCount)}</bdi> {t('من', 'of')} <bdi>{dvNum(list.length)}</bdi> {t('شابتر', 'chapters')}</span>
                <span className="dv-cover-pct"><bdi dir="ltr">{dvNum(percent)}%</bdi></span>
            </div>
            <div className="dv-cover-bar"><span style={{ width: `${percent}%` }} /></div>
            <p className="dv-cover-line" dir={arabicPage ? 'rtl' : 'ltr'}>{arabicPage
                ? `${plural(list.length, 'فصل واحد', 'فصلين', 'فصول', 'فصل')} · شرح بالإنجليزي والعربي جنبه · صور بمفاتيح مرقّمة`
                : `${dvNum(list.length)} chapters · explained in English, with the Arabic one tap away · figures with numbered keys`}</p>
        </div>
        <p><button
            type="button"
            className="dv-secbar-chip dv-lang-chip"
            aria-pressed={arabicPage}
            onClick={() => { const next = !arabicPage; writeLangPref(next); setArabicPage(next); }}
        >{arabicPage ? 'اقرأ بالإنجليزي' : 'اقرأ بالعربي'}</button></p>
        <ChapterSearch />
        {(extras?.length ?? 0) > 0 && <div className="dv-extra-nav">
            {extras!.map((item) => <Link className="dv-extra-link" to={item.to} key={item.to}>
                <span className="dv-extra-link-ar">{t(item.ar, EXTRA_EN[item.ar]?.label ?? item.ar)}</span>
                <span className="dv-extra-link-note">{t(item.note, EXTRA_EN[item.ar]?.note ?? item.note)}</span>
            </Link>)}
        </div>}

        <Group label={t('التقدم', 'Progress')} heading={t('خلصت كام شابتر؟', 'How many chapters have you finished?')}>
            <div className="dv-progress">
                <div className="dv-progress-text">
                    <span className="dv-progress-count">{dvNum(doneCount)} {t('من', 'of')} {dvNum(list.length)} {t('شابتر', 'chapters')}</span>
                    <span className="dv-progress-sub">
                        {doneCount === 0
                            ? t('لسه مفيش شابتر متعلّم إنه خلص. في آخر كل شابتر فيه سؤال «هل أنهيت الشابتر؟»',
                                'No chapter is marked finished yet. Every chapter ends with a «Have you finished the chapter?» question.')
                            : doneCount === list.length
                                ? t('خلصت اللي نزل من المادة دي. تحفة.', 'You have finished everything published in this subject.')
                                : t(`فاضل ${dvNum(list.length - doneCount)} شابتر`, `${dvNum(list.length - doneCount)} chapters to go`)}
                    </span>
                </div>
                <div className="dv-progress-bar"><span style={{ width: `${percent}%` }} /></div>
            </div>
        </Group>

        <Group label={t('امتحان', 'Exam')} heading={t('محاكي الامتحان', 'Exam simulator')}>
            <div className="dv-progress-text">
                <span className="dv-progress-sub">{arabicPage
                    ? `${plural(examAvailable, 'سؤال واحد متاح', 'سؤالين متاحين', 'أسئلة متاحة', 'سؤال متاح')} في المحاكي. اختار الشباتر وعدد الأسئلة والوقت، ومؤقّت بيعد وتصحيح وتحليل بالشباتر في الآخر.`
                    : `${dvNum(examAvailable)} questions available in the simulator. Pick the chapters, the number of questions and the time; a timer runs, then you get the marking and a breakdown by chapter.`}</span>
            </div>
            <div className="dv-done-row">
                <Link className="file-button is-compact" data-variant="primary" to={`/exam/${subjectKey}`}>{t('افتح المحاكي', 'Open the simulator')}</Link>
            </div>
        </Group>

        {practical.length === 0 && <Group label={t('الفصول', 'Chapters')} heading={arabicPage ? `فصول ${en}` : `${en} chapters`}>
            {wip && <p className="dv-wip-line">{wip}</p>}
            <div className="dv-list">
                {chapterRows(theory).map((row) => row.kind === 'gap'
                    ? <p className="dv-index-gap" key={`gap-${row.from}`}>{gapLine(row.from, row.to)}</p>
                    : <Item
                        key={row.item.id}
                        name={`${dvNum(chapterNumber(row.item, row.position))}. ${row.item.en}`}
                        detail={row.item.ar}
                        tags={[
                            ...(progress.isDone(row.item.id) ? [t('خلصته ✓', 'Finished ✓')] : []),
                            ...(allChapterMaps[subjectKey]?.[row.item.id] && chapterFigures(subjectKey, row.item.id) === 0 ? [t('من غير صور', 'no pictures')] : []),
                        ]}
                        action={<Link className="file-button is-compact" data-variant="primary" to={`/${subjectKey}/${row.item.id}`}>{t('افتح الشابتر', 'Open the chapter')}</Link>}
                    />)}
            </div>
            <Caption>{t('كل شابتر فيه الفهرس، الصور بمفتاحها، المصطلحات، الفيديوهات، والمصادر.',
                'Every chapter has its contents list, figures with their keys, the terms, the videos and the sources.')}</Caption>
        </Group>}

        <BooksShelf shelfKey={subjectKey} motion />

        {practical.length > 0 && theory.length > 0 && <>
            <Group label="Theory" heading={t('المحاضرات النظرية', 'Theory lectures')}>
                <div className="dv-list">
                    {theory.map((item, position) => <Item
                        key={item.id}
                        name={`${dvNum(chapterNumber(item, position))}. ${item.en}`}
                        detail={item.ar}
                        tags={progress.isDone(item.id) ? [t('خلصته ✓', 'Finished ✓')] : undefined}
                        action={<Link className="file-button is-compact" data-variant="primary" to={`/${subjectKey}/${item.id}`}>{t('افتح الشابتر', 'Open the chapter')}</Link>}
                    />)}
                </div>
                <Caption>{arabicPage
                    ? `${plural(theory.length, 'محاضرة واحدة', 'محاضرتين', 'محاضرات', 'محاضرة')} نظرية · شرح بالإنجليزي والعربي جنبه.`
                    : `${dvNum(theory.length)} theory lectures · explained in English, with the Arabic one tap away.`}</Caption>
            </Group>

            <Group label="Practical" heading={t('تجارب المعمل', 'Lab sessions')}>
                <div className="dv-list">
                    {practical.map((item, position) => <Item
                        key={item.id}
                        name={`${t('تجربة', 'Session')} ${dvNum(position + 1)} · ${item.en}`}
                        detail={arabicPage ? item.ar : item.en}
                        tags={progress.isDone(item.id) ? [t('خلصته ✓', 'Finished ✓')] : undefined}
                        action={<Link className="file-button is-compact" data-variant="primary" to={`/${subjectKey}/${item.id}`}>{t('افتح التجربة', 'Open the session')}</Link>}
                    />)}
                </div>
                <Caption>{arabicPage
                    ? `${plural(practical.length, 'تجربة واحدة', 'تجربتين', 'تجارب', 'تجربة')} معمل · اللي بتتحاسب عليها قبل اللاب.`
                    : `${dvNum(practical.length)} lab sessions · what you are examined on before the lab.`}</Caption>
            </Group>
        </>}

    </div>;
}

function Anatomy() {
    return <SubjectHome subjectKey="anatomy" list={anatomyList} extras={[
        { to: '/anatomy/night', ar: 'ليلة الامتحان', note: 'ورقة لكل شابتر: النقط والأرقام والأخطاء' },
        { to: '/anatomy/bank', ar: 'بنك الأسئلة', note: 'أسئلة زيادة على كل شابتر، بالإجابة والتعليل' },
        { to: '/anatomy/glossary', ar: 'المسرد', note: 'كل مصطلحات المادة في لستة واحدة' },
    ]} />;
}

function Biology() {
    return <SubjectHome subjectKey="biology" list={biologyList} extras={[
        { to: '/biology/night', ar: 'ليلة الامتحان', note: 'ورقة لكل شابتر: النقط والأرقام والأخطاء' },
        { to: '/biology/bank', ar: 'بنك الأسئلة', note: 'أسئلة كل شابتر، بالإجابة والتعليل' },
        { to: '/biology/glossary', ar: 'المسرد', note: 'كل مصطلحات المادة في لستة واحدة' },
    ]} />;
}

function HospitalManagement() {
    return <SubjectHome subjectKey="hospital-management" list={hospitalList} extras={[
        { to: '/hospital-management/night', ar: 'ليلة الامتحان', note: 'ورقة لكل شابتر: النقط والتنبيهات' },
        { to: '/hospital-management/bank', ar: 'بنك الأسئلة', note: 'أسئلة كل شابتر، بالإجابة والتعليل' },
        { to: '/hospital-management/glossary', ar: 'المسرد', note: 'كل مصطلحات المادة في لستة واحدة' },
    ]} />;
}

function HumanRights() {
    return <SubjectHome subjectKey="human-rights" list={humanRightsList} extras={[
        { to: '/human-rights/night', ar: 'ليلة الامتحان', note: 'ورقة لكل شابتر: النقط والأرقام والأخطاء' },
        { to: '/human-rights/bank', ar: 'بنك الأسئلة', note: 'أسئلة كل شابتر، بالإجابة والتعليل' },
        { to: '/human-rights/glossary', ar: 'المسرد', note: 'كل مصطلحات المادة في لستة واحدة' },
    ]} />;
}

function Quality() {
    return <SubjectHome subjectKey="quality-in-dentistry" list={qualityList} extras={[
        { to: '/quality-in-dentistry/night', ar: 'ليلة الامتحان', note: 'ورقة لكل شابتر: النقط والأرقام والأخطاء' },
        { to: '/quality-in-dentistry/bank', ar: 'بنك الأسئلة', note: 'أسئلة كل شابتر، بالإجابة والتعليل' },
        { to: '/quality-in-dentistry/glossary', ar: 'المسرد', note: 'كل مصطلحات المادة في لستة واحدة' },
    ]} />;
}

function English() {
    return <SubjectHome subjectKey="english" list={englishList} extras={[
        { to: '/english/night', ar: 'ليلة الامتحان', note: 'ورقة الشابتر: النقط والأخطاء' },
        { to: '/english/bank', ar: 'بنك الأسئلة', note: 'أسئلة الشابتر، بالإجابة والتعليل' },
        { to: '/english/glossary', ar: 'المسرد', note: 'كل مصطلحات المادة في لستة واحدة' },
    ]} />;
}

function Physiology() {
    return <SubjectHome subjectKey="physiology" list={physiologyList} extras={[
        { to: '/physiology/night', ar: 'ليلة الامتحان', note: 'ورقة لكل شابتر: النقط والأرقام والأخطاء' },
        { to: '/physiology/bank', ar: 'بنك الأسئلة', note: 'أسئلة زيادة على كل شابتر، بالإجابة والتعليل' },
        { to: '/physiology/glossary', ar: 'المسرد', note: 'كل مصطلحات المادة في لستة واحدة' },
    ]} />;
}

function Biochemistry() {
    return <SubjectHome subjectKey="biochemistry" list={biochemistryList} extras={[
        { to: '/biochemistry/night', ar: 'ليلة الامتحان', note: 'ورقة لكل شابتر: النقط والأرقام والأخطاء' },
        { to: '/biochemistry/bank', ar: 'بنك الأسئلة', note: 'أسئلة كل شابتر، بالإجابة والتعليل' },
        { to: '/biochemistry/glossary', ar: 'المسرد', note: 'كل مصطلحات المادة في لستة واحدة' },
    ]} />;
}

const YEARS = ['سنة أولى', 'سنة تانية', 'سنة تالتة', 'سنة رابعة', 'سنة خامسة'];

/* The gate: a cover, then his name, then his year. Nothing else stands between him and the books. */
const EGYPT_GOVERNORATES = ['القاهرة','الجيزة','الإسكندرية','القليوبية','الشرقية','الدقهلية','الغربية','المنوفية','البحيرة','كفر الشيخ','دمياط','بورسعيد','الإسماعيلية','السويس','شمال سيناء','جنوب سيناء','الفيوم','بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','الوادي الجديد','مطروح'];

/* Universities that award a dental degree in Egypt; the national university he attends comes first. */
const DENTAL_UNIVERSITIES = ['جامعة الزقازيق الأهلية','جامعة القاهرة','جامعة عين شمس','جامعة الإسكندرية','جامعة المنصورة','جامعة طنطا','جامعة الزقازيق','جامعة المنوفية','جامعة بنها','جامعة كفر الشيخ','جامعة دمياط','جامعة بورسعيد','جامعة قناة السويس','جامعة السويس','جامعة حلوان','جامعة الفيوم','جامعة بني سويف','جامعة المنيا','جامعة أسيوط','جامعة سوهاج','جامعة جنوب الوادي','جامعة الأقصر','جامعة أسوان','جامعة الجلالة','جامعة العلمين الدولية','جامعة مصر للعلوم والتكنولوجيا','جامعة 6 أكتوبر للعلوم الحديثة والآداب','جامعة المستقبل','جامعة بدر','جامعة حورس','جامعة الدلتا للعلوم والتكنولوجيا','جامعة النهضة','جامعة فاروس','جامعة سيناء','كلية تانية'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function LoginScreen({ onDone, compact = false, nameOnly = true, onPreview, reason }: { onDone: (user: User, keepName: boolean) => void; compact?: boolean; nameOnly?: boolean; onPreview?: () => void; reason?: string }) {
    /* The front door follows the reader's language as well: English by default, Arabic one tap
       away. The privacy line stays in Arabic: it is the exact wording Abdullah wrote. */
    /* The gate is the first thing a new visitor sees, and the library is Arabic first: it opens
       in Arabic unless this visitor has explicitly chosen English before. */
    const [arabicForm, setArabicForm] = useState(() => {
        try { if (localStorage.getItem(LANG_KEY) === 'en') return false; } catch { /* storage refused */ }
        return true;
    });
    const t = (arText: string, enText: string) => (arabicForm ? arText : enText);
    /* The form comes back filled. A reader who edits his profile, or who reloads the gate, had to
       type his name, email, university, year and governorate again from nothing; the last record
       is read here instead. A profile edit leaves a short-lived copy (thirty minutes) so the edit
       starts from what he just entered, and the stored profile and the last registration are the
       fallbacks under it. */
    const [prefill] = useState<{ name?: string; email?: string; faculty?: string; year?: string; governorate?: string; mobile?: string }>(() => {
        const read = (key: string) => {
            try { return JSON.parse(window.localStorage.getItem(key) || 'null'); } catch { return null; }
        };
        try {
            const edit = read('dv-edit-prefill');
            if (edit && (!edit._at || Date.now() - edit._at <= 30 * 60 * 1000)) return edit;
            return read('dentaverse-user.v1') || read('dentaverse-entry.v1') || {};
        } catch { return {}; }
    });
    const [name, setName] = useState(prefill.name ?? '');
    /* The same rule the form itself enforces: two letters at least. It sits here, after `name`,
       because it reads it — placed above, the whole gate threw on render. */
    const nameReady = (name.trim().match(/[\p{L}]/gu) ?? []).length >= 2;
    const [email, setEmail] = useState(prefill.email ?? '');
    const [faculty, setFaculty] = useState(prefill.faculty ?? '');
    const [year, setYear] = useState(prefill.year ?? '');
    const [governorate, setGovernorate] = useState(prefill.governorate ?? '');
    /* a dash is the row's own way of saying «no number», not something to type back */
    const [mobile, setMobile] = useState(prefill.mobile && prefill.mobile !== '-' ? prefill.mobile : '');
    /* Off unless a profile already arrived in the link, which means the reader asked for it before. */
    const [keepName, setKeepName] = useState(remembersProfile());
    const [problem, setProblem] = useState('');
    /* Which field the message belongs to, so it is written under the field that is wrong instead of
       in one heap under the phone number. */
    const [problemField, setProblemField] = useState('');
    /* The record goes out before the library opens, so the reader sees one of two honest states:
       «تم التسجيل» or a message he can act on. A silent send that may have gone nowhere is the one
       thing this form must not do. */
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    /* The endpoint answers a repeat with duplicate:true: the reader is already on the sheet, and
       «تم التسجيل» would tell him a row was added that was not. */
    const [alreadyRegistered, setAlreadyRegistered] = useState(false);
    const [sendError, setSendError] = useState('');
    /* counted from the chapter data, so the line can never fall behind the library */
    const gateStats = libraryStats();

    /* Saving is best effort: the hosted frame blocks device storage, and reading never depends on it. */
    const enter = (user: User) => {
        /* Privacy hotfix: entering a name no longer moves the progress scope. The name greets
           him and nothing else, so a greeting can never touch his chapters. */
        if (user.name && !nameOnly) saveUser(user);
        onDone(user, keepName);
    };

    /* Every field but the phone number is required: the record is the reason the form exists, and a
       half-filled row helps nobody. The problem line says which one is missing, one at a time. */
    const finish = async () => {
        if (sending) return;
        const trimmedName = name.trim();
        const trimmedEmail = email.trim();
        const trimmedMobile = mobile.trim();
        /* Two letters at least: a single character is a slip of the keyboard, not a name. */
        if (!trimmedName || (trimmedName.match(/[\p{L}]/gu) ?? []).length < 2) { setProblem('اكتب اسمك.'); setProblemField('name'); return; }
        /* Name-only entry (the owner's 28 Dec decision, same as the deployed build): when the gate
           asks for nothing but a name, the name opens the library and nothing is sent anywhere.
           The rest of the record has no verified destination yet, so it is not asked for and not
           stored. The privacy line under the form says exactly that. */
        if (nameOnly || !REGISTRATION_OPEN) { onDone({ name: trimmedName, email: '', faculty: '', year: '', governorate: '' }, false); return; }
        if (!EMAIL_RE.test(trimmedEmail)) { setProblem('الإيميل مش مظبوط، مثال: name@gmail.com'); setProblemField('email'); return; }
        if (!faculty) { setProblem('اختار جامعتك.'); setProblemField('faculty'); return; }
        if (!year) { setProblem('اختار سنتك.'); setProblemField('year'); return; }
        if (!governorate) { setProblem('اختار محافظتك.'); setProblemField('governorate'); return; }
        /* The phone number stays optional, as the owner asked: a reader who leaves it empty still
           gets a row, so the value sent in that field is a dash rather than an empty cell. */
        /* An Egyptian mobile, written the ways people write it: 01012345678, +201012345678,
           00201012345678, with spaces or dashes anywhere. */
        if (trimmedMobile && !/^(?:\+?20|0020|0)?1[0125]\d{8}$/.test(trimmedMobile.replace(/[\s-]/g, ''))) { setProblem('رقم الموبايل مش مظبوط، أو سيبه فاضي.'); setProblemField('mobile'); return; }
        const record = { name: trimmedName, email: trimmedEmail, faculty, year, governorate, mobile: trimmedMobile || '-' };
        /* The row goes out first and the page waits for the answer: the endpoint says whether it
           took the record, so a reader is never left inside the library with a row that never landed. */
        setSending(true);
        setSendError('');
        const result = await sendRegistration(record);
        setSending(false);
        if (!result.ok) {
            /* The endpoint's own sentence, not a guess about the network: a reader who is refused
               must be able to see what was refused. */
            const why = result.reason === 'name and phone are required'
                ? 'الموقع محتاج الاسم ورقم الموبايل.'
                : result.reason ? `السبب: ${result.reason}.` : 'يمكن النت قطع.';
            setSendError(`مقدرناش نسجّل بياناتك — ${why} اللي كتبته لسه مكانه، دوس «جرّب تاني».`);
            return;
        }
        setSent(true);
        setAlreadyRegistered(result.duplicate === true);
    };

    /* Enter is how a name form is sent on a phone keyboard: the field carries the key handler, so
       pressing Enter does exactly what the button does instead of leaving the gate as it was. */
    const onEnter = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        finish();
    };

    /* Temporary welcome: a name and nothing else. No email, no university, no year, no
       governorate, because there is no verified destination for them yet. */
    if (nameOnly || !REGISTRATION_OPEN) return <div className="dv-gate is-compact is-nameonly">
        <div className="dv-gate-panel">
            <div className="dv-gate-form">
                <h1 className="dv-gate-q">إنت مين؟</h1>
                <p className="dv-gate-sub">اكتب اسمك عشان نسلّم عليك باسمك وإنت بتذاكر. تقدّمك محفوظ على جهازك.</p>
                <label className="dv-gate-field">
                    <span>{t('الاسم', 'Name')}</span>
                    <input
                        className="dv-gate-input"
                        value={name}
                        onChange={(event) => { setName(event.target.value); setProblem(''); }}
                        onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); finish(); } }}
                        placeholder={t('اسمك', 'Your name')}
                        autoComplete="off"
                        autoFocus
                    />
                    {problemField === 'name' && problem && <span className="dv-gate-problem">{problem}</span>}
                </label>
                {problem && !problemField && <p className="dv-gate-problem">{problem}</p>}
                {/* The button used to look ready and then do nothing when the field was empty: the
                    refusal only appeared as a small line under the field. It is off until a name is
                    there, and the line under it says why and what the other button does. */}
                <button type="button" className="dv-gate-go" disabled={!nameReady} onClick={finish}>ادخل المكتبة</button>
                {!nameReady && <p className="dv-gate-hint">اكتب اسمك الأول (حرفين على الأقل)، أو ادخل من غير اسم.</p>}
                <button type="button" className="dv-gate-skip-equal" onClick={() => onDone({ name: '', email: '', faculty: '', year: '', governorate: '' }, false)}>ادخل من غير اسم</button>
            </div>
        </div>
    </div>;

    /* The record is in: the page says so in words, and the library opens on his own tap rather than
       leaving him on a screen that looks empty. */
    if (sent) return <div className={`dv-gate${compact ? ' is-compact' : ''}`}>
        <div className="dv-gate-panel">
            <div className="dv-gate-form dv-gate-sent">
                <h1 className="dv-gate-q">{alreadyRegistered ? 'إنت مسجل قبل كده' : 'تم التسجيل'}</h1>
                <p className="dv-gate-sub">{alreadyRegistered
                    ? (name.trim() ? `أهلاً بيك تاني يا ${name.trim()} — إنت مسجل قبل كده.` : 'إنت مسجل قبل كده.')
                    : (name.trim() ? `أهلاً بيك يا ${name.trim()} في المكتبة.` : 'أهلاً بيك في المكتبة.')}</p>
                <p className="dv-gate-note">{alreadyRegistered ? 'مفيش تسجيل جديد اتسجل، لأن الإيميل ده متسجل قبل كده.' : 'تم التسجيل.'}</p>
                <div className="dv-gate-foot">
                    <button type="button" className="dv-gate-btn is-solid" onClick={() => enter({ name: name.trim(), email: email.trim(), faculty, year, governorate })}>ادخل المكتبة</button>
                </div>
            </div>
        </div>
    </div>;

    return <div className={`dv-gate${compact ? ' is-compact' : ''}`}>
        <div className="dv-gate-panel">
            {!compact && <div className="dv-gate-head">
                <img className="dv-gate-logo" src={logo} alt="Dentaverse" width={56} height={56} />
                <span className="dv-gate-mark">Dentaverse Library</span>
                <span className="dv-gate-author"><bdi dir="ltr">{AUTHOR_NAME}</bdi></span>

                <span className="dv-owner"><bdi dir="ltr">{OWNER_NAME}</bdi></span>
                <span className="dv-gate-rule" />
                <p className="dv-gate-line">{dvNum(gateStats.subjects)} مواد · {dvNum(gateStats.chapters)} شابتر · شرح بالإنجليزي والعربي جنبه وصور بمفاتيح مرقّمة</p>
            </div>}

            {compact && <div className="dv-gate-hero">
                <img className="dv-gate-hero-logo" src={logoHeader} alt="Dentaverse Library" width={64} height={64} />
                <span className="dv-gate-hero-name">Dentaverse Library</span>
                <span className="dv-gate-author"><bdi dir="ltr">{AUTHOR_NAME}</bdi></span>
            </div>}

            <div className="dv-gate-form">
                <h1 className="dv-gate-q">{compact ? t('سجّل بياناتك قبل ما تبدأ', 'Enter your details before you start') : t('قبل ما تبدأ', 'Before you start')}</h1>
                <p className="dv-gate-sub">{t('الاسم والإيميل والجامعة والسنة والمحافظة مطلوبين، ورقم الموبايل اختياري.', 'Name, email, university, year and governorate are required; the mobile number is optional.')}</p>
                {reason && <p className="dv-gate-reason">{reason}</p>}
                <p><button
                    type="button"
                    className="dv-secbar-chip dv-lang-chip"
                    aria-pressed={arabicForm}
                    onClick={() => { const next = !arabicForm; writeLangPref(next); setArabicForm(next); }}
                >{arabicForm ? 'اقرأ بالإنجليزي' : 'اقرأ بالعربي'}</button></p>

                <label className="dv-gate-field">
                    <span>{t('الاسم', 'Name')}</span>
                    <input
                        className="dv-gate-input"
                        value={name}
                        onChange={(event) => { setName(event.target.value); setProblem(''); }}
                        onKeyDown={onEnter}
                        placeholder="اسمك"
                        autoComplete="name"
                        autoFocus
                    />
                    {problemField === 'name' && problem && <span className="dv-gate-problem">{problem}</span>}
                </label>

                <label className="dv-gate-field">
                    <span>{t('الإيميل', 'Email')}</span>
                    <input
                        className="dv-gate-input"
                        dir="ltr"
                        inputMode="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => { setEmail(event.target.value); setProblem(''); }}
                        onKeyDown={onEnter}
                        placeholder="name@example.com"
                    />
                    {problemField === 'email' && problem && <span className="dv-gate-problem">{problem}</span>}
                </label>

                <label className="dv-gate-field">
                    <span>{t('الجامعة', 'University')}</span>
                    <select
                        className={`dv-gate-input dv-gate-select${faculty ? '' : ' is-empty'}`}
                        value={faculty}
                        onChange={(event) => { setFaculty(event.target.value); setProblem(''); }}
                        autoComplete="organization"
                    >
                        <option value="">{t('اختار الجامعة', 'Choose your university')}</option>
                        {DENTAL_UNIVERSITIES.map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                    {problemField === 'faculty' && problem && <span className="dv-gate-problem">{problem}</span>}
                </label>

                <label className="dv-gate-field">
                    <span>{t('السنة', 'Year')}</span>
                    <select
                        className={`dv-gate-input dv-gate-select${year ? '' : ' is-empty'}`}
                        value={year}
                        onChange={(event) => { setYear(event.target.value); setProblem(''); }}
                    >
                        <option value="">{t('اختار سنتك', 'Choose your year')}</option>
                        {YEARS.map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                    {problemField === 'year' && problem && <span className="dv-gate-problem">{problem}</span>}
                </label>

                <label className="dv-gate-field">
                    <span>{t('المحافظة', 'Governorate')}</span>
                    <select
                        className={`dv-gate-input dv-gate-select${governorate ? '' : ' is-empty'}`}
                        value={governorate}
                        onChange={(event) => { setGovernorate(event.target.value); setProblem(''); }}
                        autoComplete="address-level1"
                    >
                        <option value="">{t('اختار المحافظة', 'Choose your governorate')}</option>
                        {EGYPT_GOVERNORATES.map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                    {problemField === 'governorate' && problem && <span className="dv-gate-problem">{problem}</span>}
                </label>

                <label className="dv-gate-field">
                    <span>{t('الموبايل', 'Mobile')} <em className="dv-gate-optional">{t('اختياري', 'optional')}</em></span>
                    <input
                        className="dv-gate-input"
                        dir="ltr"
                        inputMode="tel"
                        autoComplete="tel"
                        value={mobile}
                        onChange={(event) => { setMobile(event.target.value); setProblem(''); }}
                        onKeyDown={onEnter}
                        placeholder="01xxxxxxxxx"
                    />
                    {problemField === 'mobile' && problem && <span className="dv-gate-problem">{problem}</span>}
                </label>

                {problem && <p className="dv-gate-problem">{problem}</p>}
                {sendError && <p className="dv-gate-problem">{sendError}</p>}

                {/* One line, and it says the truth: where the record goes, and that nothing else is taken. */}
                <p className="dv-gate-note">اسمك وتقدّمك محفوظين على جهازك بس. وبنسجّل الصفحات اللي بتتفتح مع معرّف جهاز عشوائي (من غير اسمك) عشان نطوّر المكتبة، وفي إحصائيات استخدام مجمّعة بـGoogle Tag Manager بس، من غير تسجيل جلسات. مفيش إعلانات ولا بيع بيانات.</p>

                <div className="dv-gate-foot">
                    <button type="button" className="dv-gate-btn is-solid" disabled={sending} onClick={() => { void finish(); }}>{sending ? t('بيسجّل…', 'Saving…') : sendError ? t('جرّب تاني', 'Try again') : compact ? t('سجّل وابدأ', 'Register and start') : t('ادخل المكتبة', 'Enter the library')}</button>
                </div>
                {/* The front door is not a wall: a reader can read a whole chapter before he gives
                    a single field, and the record is still asked for when he wants progress kept. */}
                {onPreview && <button type="button" className="dv-gate-skip-equal" onClick={onPreview}>{t('شوف شابتر كامل قبل ما تسجّل', 'See a full chapter before you register')}</button>}
            </div>
        </div>
    </div>;
}


/* The spoken summary sits under the chapter's own name and above everything else. The file is
   asked for only when the reader presses play (preload none), and a chapter with no file gets
   nothing at all rather than a player that cannot play. */
function ChapterAudioBlock({ id, en = false }: { id: string; en?: boolean }) {
    const track = CHAPTER_AUDIO[id];
    const ref = useRef<HTMLAudioElement | null>(null);
    const [playing, setPlaying] = useState(false);
    /* The file is only asked for when he presses play, and the button says it is fetching: on a
       weak connection the first second is a wait, and a button that looks dead is worse than one
       that says «بيحمّل…». */
    const [loading, setLoading] = useState(false);
    const [position, setPosition] = useState(0);
    const [measured, setMeasured] = useState(0);
    const [failed, setFailed] = useState(false);

    /* The duration the build already knows, in seconds, so the line says «2:24» before anything is
       downloaded. The browser's own measurement replaces it the moment the metadata arrives. */
    const declared = (() => {
        const match = /^(\d+):(\d{2})$/.exec((track?.duration ?? '').trim());
        return match ? Number(match[1]) * 60 + Number(match[2]) : 0;
    })();
    const total = measured > 0 ? measured : declared;
    const clock = (value: number) => {
        if (!Number.isFinite(value) || value <= 0) return '0:00';
        return `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}`;
    };

    if (!track) return null;
    /* A file that is gone or will not play says so in one line, instead of a player stuck at 0:00. */
    if (failed) return <div className="dv-audio">
        <span className="dv-audio-label">{en ? 'The audio summary is not available' : 'الملخص الصوتي مش متاح'}</span>
    </div>;

    const toggle = () => {
        const element = ref.current;
        if (!element) return;
        if (playing) { element.pause(); setPlaying(false); return; }
        setLoading(true);
        void element.play().then(() => { setPlaying(true); setLoading(false); }).catch((err: { name?: string }) => {
            setLoading(false);
            /* A browser that refuses to start without a trusted gesture, or that aborts because the
               reader tapped twice, is not a broken file. Only a real media error marks it unavailable,
               so a refused start leaves the button ready for another tap. */
            const name = err && err.name ? err.name : '';
            if (name === 'NotAllowedError' || name === 'AbortError') return;
            setFailed(true);
        });
    };

    return <div className="dv-audio">
        <span className="dv-audio-label" dir={en ? 'ltr' : undefined}>{en ? 'Audio summary of the chapter ' : 'ملخص صوتي للشابتر '}<bdi className="dv-audio-time" dir="ltr">{clock(total)}</bdi></span>
        <div className="dv-audio-row">
            <audio
                ref={ref}
                src={track.src}
                preload="none"
                playsInline
                onLoadedMetadata={(event) => setMeasured(event.currentTarget.duration || 0)}
                onPlaying={() => { setPlaying(true); setLoading(false); }}
                onWaiting={() => setLoading(true)}
                onCanPlay={() => setLoading(false)}
                onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
                onEnded={() => { setPlaying(false); setPosition(0); }}
                onError={() => setFailed(true)}
            />
            <button type="button" className={`dv-audio-btn${loading ? ' is-loading' : ''}`} onClick={toggle} aria-label={playing ? 'وقّف الملخص' : loading ? 'بيحمّل الملخص' : 'شغّل الملخص'}>
                {loading ? <span className="dv-audio-spin" aria-hidden="true" /> : playing ? <span className="dv-audio-pause" aria-hidden="true" /> : <span className="dv-audio-play" aria-hidden="true" />}
            </button>
            <span className="dv-audio-text">
                <span className="dv-audio-t"><bdi dir="ltr" className="dv-audio-clock">{en ? `${clock(position)} of ${clock(total)}` : <>{clock(position)} من {clock(total)}</>}</bdi></span>
            </span>
        </div>
    </div>;
}

/* The entry gate: five fields, every one required, no skip and no dismiss. It is a form, not a
   login — nothing checks who anyone is, so the interface never calls it one. The record is kept in
   the viewer's own store, which is the only thing that survives a reload inside the sandboxed
   frame; when that store refuses, the reader is let through after the form instead of being held
   in a loop, and the welcome says so in one line. */
export function EntryGate({ onDone }: { onDone: (user: User) => void }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [faculty, setFaculty] = useState('');
    const [year, setYear] = useState('');
    const [governorate, setGovernorate] = useState('');
    const gateStats = libraryStats();
    const emailOk = EMAIL_RE.test(email.trim());
    const complete = Boolean(name.trim()) && emailOk && Boolean(faculty) && Boolean(year) && Boolean(governorate);

    const submit = () => {
        if (!complete) return;
        onDone({ name: name.trim(), email: email.trim(), faculty, year, governorate });
    };

    return <div className="dv-gate dv-entry">
        <div className="dv-gate-panel">
            <div className="dv-gate-head">
                <img className="dv-gate-logo" src={logo} alt="Dentaverse" width={56} height={56} />
                <span className="dv-gate-mark">Dentaverse Library</span>
                <span className="dv-gate-author"><bdi dir="ltr">{AUTHOR_NAME}</bdi></span>

                <span className="dv-owner"><bdi dir="ltr">{OWNER_NAME}</bdi></span>
                <span className="dv-gate-rule" />
                <p className="dv-gate-line">{dvNum(gateStats.subjects)} مواد · {dvNum(gateStats.chapters)} شابتر · شرح بالإنجليزي والعربي جنبه وصور بمفاتيح مرقّمة</p>
            </div>

            <div className="dv-gate-form">
                <h1 className="dv-gate-q">قبل ما تبدأ</h1>
                <p className="dv-gate-sub">خمس حقول وكلها مطلوبة، ورقم الموبايل اختياري.</p>

                <label className="dv-gate-field">
                    <span>الاسم</span>
                    <input
                        className="dv-gate-input"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="اسمك"
                        autoComplete="name"
                        autoFocus
                    />
                </label>

                <label className="dv-gate-field">
                    <span>الإيميل</span>
                    <input
                        className="dv-gate-input"
                        dir="ltr"
                        inputMode="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="name@example.com"
                    />
                </label>
                {email.trim() && !emailOk && <p className="dv-gate-problem">الإيميل مش مظبوط، مثال: name@gmail.com</p>}

                <label className="dv-gate-field">
                    <span>الكلية</span>
                    <select
                        className={`dv-gate-input dv-gate-select${faculty ? '' : ' is-empty'}`}
                        value={faculty}
                        onChange={(event) => setFaculty(event.target.value)}
                        autoComplete="organization"
                    >
                        <option value="">اختار الكلية</option>
                        {DENTAL_UNIVERSITIES.map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                </label>

                <label className="dv-gate-field">
                    <span>السنة</span>
                    <select
                        className={`dv-gate-input dv-gate-select${year ? '' : ' is-empty'}`}
                        value={year}
                        onChange={(event) => setYear(event.target.value)}
                    >
                        <option value="">اختار سنتك</option>
                        {YEARS.map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                </label>

                <label className="dv-gate-field">
                    <span>المحافظة</span>
                    <select
                        className={`dv-gate-input dv-gate-select${governorate ? '' : ' is-empty'}`}
                        value={governorate}
                        onChange={(event) => setGovernorate(event.target.value)}
                        autoComplete="address-level1"
                    >
                        <option value="">اختار المحافظة</option>
                        {EGYPT_GOVERNORATES.map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                </label>

                <div className="dv-gate-foot">
                    <button type="button" className="dv-gate-btn is-solid" disabled={!complete} onClick={submit}>ادخل المكتبة</button>
                    {!complete && <p className="dv-entry-hint">كل الحقول مطلوبة.</p>}
                </div>
            </div>
        </div>
    </div>;
}

/** After the form: a short welcome, then the library. It moves on by itself, and the button is
    there for anyone who does not want to wait. */
export function EntryWelcome({ user, canStore, onGo }: { user: User; canStore: boolean; onGo: () => void }) {
    const stats = libraryStats();
    useEffect(() => {
        const timer = window.setTimeout(onGo, 2400);
        return () => window.clearTimeout(timer);
    }, []);
    return <div className="dv-gate dv-entry">
        <div className="dv-gate-panel">
            <div className="dv-gate-form dv-welcome">
                <span className="dv-gate-mark dv-welcome-mark">Dentaverse Library</span>
                <h1 className="dv-gate-q">أهلاً يا {user.name}</h1>
                <p className="dv-gate-sub">{dvNum(stats.chapters)} شابتر في {dvNum(stats.subjects)} مواد، كلها مفتوحة لك دلوقتي.</p>
                {canStore
                    ? <p className="dv-entry-note">اسمك وتقدّمك محفوظين على الجهاز ده، وهنرجّعهم لك لما تفتح المكتبة تاني.</p>
                    : <p className="dv-entry-note">الجهاز ده رافض يحفظ أي بيانات، فتقدّمك هيفضل في الصفحة دي بس لحد ما تقفلها.</p>}
                <button type="button" className="dv-gate-btn is-solid" onClick={onGo}>ادخل المكتبة</button>
            </div>
        </div>
    </div>;
}

/** Footer on every page: what the project is, how big it is, and which version this is. */
function SiteFooter() {
    const stats = libraryStats();
    return <footer className="dv-sitefoot">
        <div className="dv-sitefoot-stats">
            <span><b>{dvNum(stats.chapters)}</b> شابتر</span>
            <span><b>{dvNum(stats.subjects)}</b> مواد</span>
            <span><b>{dvNum(stats.sources)}</b> مصدر</span>
            <span><b>{dvNum(stats.books)}</b> كتاب</span>
        </div>
        <p className="dv-sitefoot-badge">محتوى تعليمي، مش بديل عن المرجع الرسمي أو الاستشارة السريرية.</p>
        <p className="dv-sitefoot-author"><bdi dir="ltr">{AUTHOR_NAME}</bdi></p>
        <p className="dv-sitefoot-meta">الإصدار {arDigits(SITE_VERSION)} · صدرت في {arabicDate(CONTENT_UPDATED)}</p>
        <p className="dv-sitefoot-links"><Link to="/about">عن المشروع</Link> · <Link to="/sources">المصادر</Link> · <Link to="/dashboard">لوحة الطالب</Link></p>
    </footer>;
}


/* ---- الدرجات والساعات: from the faculty's own study-plan file, number by number ---- */
function Grades() {
    const plan = yearOnePlan as {
        year: string; source: string; creditsTotal: number;
        credits: { code: string; ar: string; en: string; lecture: number; practical: number; total: number }[];
        marks: { ar: string; en: string; work: number; written: number; practical: number; oral: number; total: number; gpa: boolean }[];
        marksNote: string;
        grades: { grade: string; from: number; to: number; weight: number; ar: string }[];
        gradeNote: string; passMark: number;
        cpd: { ar: string; en: string; points: string }[];
        cpdTotal: string;
    };
    return <>
        <Header
            title="الدرجات والساعات المعتمدة"
            fact={`${plan.year} · من ملف الكلية الرسمي`}
            intro="كل رقم في الصفحة دي من ملف الكلية نفسه: ساعات كل مادة، وتوزيع درجاتها، وسلم التقديرات، والترخيص ونقاط التطوير المهني. مش اجتهاد ومش منقول من حد — دي الورقة الرسمية اللي بتتحاسب عليها."
        />
        <div className="dv-prose">
            <h2>الساعات المعتمدة</h2>
            <div className="dv-table-wrap"><table className="dv-table">
                <tbody>
                    <tr><th>الكود</th><th>المادة</th><th>محاضرة</th><th>عملي</th><th>الإجمالي</th></tr>
                    {plan.credits.map((row) => <tr key={row.code}>
                        <td dir="ltr" data-label="الكود">{row.code}</td>
                        <td data-label="المادة">{row.ar} <span dir="ltr" className="dv-grades-en">{row.en}</span></td>
                        <td data-label="محاضرة">{dvNum(row.lecture)}</td>
                        <td data-label="عملي">{row.practical ? dvNum(row.practical) : '—'}</td>
                        <td data-label="الإجمالي"><b>{dvNum(row.total)}</b></td>
                    </tr>)}
                    <tr><td data-label="الكود" /><td data-label="المادة"><b>الإجمالي</b></td><td data-label="محاضرة" /><td data-label="عملي" /><td data-label="الإجمالي"><b>{dvNum(plan.creditsTotal)}</b></td></tr>
                </tbody>
            </table></div>

            <h2>توزيع الدرجات</h2>
            <div className="dv-table-wrap"><table className="dv-table">
                <tbody>
                    <tr><th>المادة</th><th>أعمال السنة</th><th>تحريري</th><th>عملي</th><th>شفوي</th><th>الإجمالي</th></tr>
                    {plan.marks.map((row) => <tr key={row.en}>
                        <td data-label="المادة">{row.ar} <span dir="ltr" className="dv-grades-en">{row.en}</span>{!row.gpa && <span className="dv-grades-tag">مش في المعدل</span>}</td>
                        <td data-label="أعمال السنة">{dvNum(row.work)}</td>
                        <td data-label="تحريري">{dvNum(row.written)}</td>
                        <td data-label="عملي">{row.practical ? dvNum(row.practical) : '—'}</td>
                        <td data-label="شفوي">{row.oral ? dvNum(row.oral) : '—'}</td>
                        <td data-label="الإجمالي"><b>{dvNum(row.total)}</b></td>
                    </tr>)}
                </tbody>
            </table></div>
            <Callout title="اللي بيتحسب في المعدل" tone="note">{plan.marksNote}</Callout>

            <h2>سلم التقديرات</h2>
            <div className="dv-table-wrap"><table className="dv-table">
                <tbody>
                    <tr><th>التقدير</th><th>النسبة</th><th>الوزن</th><th>بالعربي</th></tr>
                    {plan.grades.map((row) => <tr key={row.grade}>
                        <td dir="ltr" data-label="التقدير"><b>{row.grade}</b></td>
                        <td data-label="النسبة">{row.grade === 'F' ? `أقل من ${dvNum(row.to)}%` : `${dvNum(row.from)}% لأقل من ${dvNum(row.to)}%`}</td>
                        <td dir="ltr" data-label="الوزن">{row.weight.toFixed(1)}</td>
                        <td data-label="بالعربي">{row.ar}</td>
                    </tr>)}
                </tbody>
            </table></div>
            <p><b>الحد الأدنى للنجاح: {dvNum(plan.passMark)}%.</b> {plan.gradeNote}</p>

            <h2>الترخيص ونقاط التطوير المهني (CPD)</h2>
            <p>امتحان الترخيص المهني هو الامتحان القومي اللي كل خريج طب أسنان بيخده بعد سنة الامتياز، ومفيش له شروط قبله: أول ما تخلص الامتياز بتخده عشان تاخد ترخيص مزاولة المهنة. ونقاط CPD حاجة تانية خالص بتبدأ بعد الترخيص الأول، ومحتاج تجمع {plan.cpdTotal} عشان تجدد الترخيص.</p>
            <div className="dv-table-wrap"><table className="dv-table">
                <tbody>
                    <tr><th>النشاط</th><th>النقاط</th></tr>
                    {plan.cpd.map((row) => <tr key={row.en}>
                        <td data-label="النشاط">{row.ar} <span dir="ltr" className="dv-grades-en">{row.en}</span></td>
                        <td data-label="النقاط">{row.points}</td>
                    </tr>)}
                </tbody>
            </table></div>

            <h2>المصدر</h2>
            <p>كل الأرقام فوق من ملف الكلية: <bdi dir="ltr">{plan.source}</bdi>. لو حسيت إن رقم غلط، راجع الورقة الأصلية قبل ما تمشي عليها — والصفحة دي هتتصلح لو الورقة اتغيرت.</p>
        </div>
    </>;
}

function About() {
    const stats = libraryStats();
    return <>
        <Header
            title="عن المشروع"
            fact="Dentaverse Library — مشروع تعليمي مفتوح لطلبة طب الأسنان"
            intro="مكتبة واحدة تجمع شرح الشباتر بالعربي ومصطلحاته بالإنجليزي، بمصادر مفتوحة مرخّصة ومرقّمة، بدل سلايدات متفرقة."
        />
        <div className="dv-prose">
            <h2>الفكرة</h2>
            <p>طالب سنة أولى بيلاقي نفسه بين عشرات السلايدات والملفات والكتب، كل واحد بلغة ومستوى مختلف. المكتبة دي بتجمّع المادة في مكان واحد: كل شابتر ليه شرح متصل بالعربي، المصطلح الإنجليزي جنبه، صورة مشروحة بمفاتيح مرقّمة، أسئلة اختيار من متعدد بتعليل، وجدول مصطلحات في الآخر.</p>

            <h2>المنهجية</h2>
            <p>المحتوى مكتوب ومُعاد ترتيبه من كتب مفتوحة الترخيص ومنشورة رسميًا، وأهمها OpenStax وOpen Oregon وPressbooks وOregon State University Press. كل شابتر بيتبني بنفس التسلسل: ليه الكلام ده مهم، الشرح، جدول مقارنة لما فيه مقارنة، أخطاء شائعة في الامتحان، مصطلحات AR/EN، أسئلة بتعليل، ومصادر في الآخر.</p>
            <p>كل صورة في المكتبة أصلية من Wikimedia Commons أو من كتاب مفتوح، ومكتوب تحتها المؤلف والرخصة. ومفيش صورة مولّدة بالذكاء الاصطناعي. كل مصدر مستخدم في أي شابتر مسجّل في آخر الشابتر وفي صفحة «المصادر».</p>
            <p>الأرقام على الموقع محسوبة من بيانات الشباتر نفسها وقت فتح الصفحة، مش مكتوبة بالإيد: {dvNum(stats.chapters)} شابتر، {dvNum(stats.sources)} مصدر، {dvNum(stats.figures)} صورة مشروحة.</p>

            <h2>الترخيص</h2>
            <p>النصوص والصور المنقولة محفوظة لمالكيها ومرخّصة برخص المشاع الإبداعي (CC BY أو CC BY-SA أو CC0 أو CC BY-NC). الكتب اللي رخصتها NC بنوصّل لصفحة الناشر الرسمية وما بنستضيفهاش هنا. اسم المؤلف والرخصة مكتوبين تحت كل صورة وفي كل كارت كتاب.</p>

            <h2>حدود الاستخدام</h2>
            <p>المكتبة مادة تعليمية للمراجعة والدراسة، ومش مرجع سريري، ومش بديل عن كتاب الكلية ولا عن تشخيص أو استشارة دكتور. المحتوى مراجَع على المصادر المذكورة، لكن ممكن يكون فيه خطأ أو سهو؛ لو لقيت حاجة غلط، هتتراجع وتتصحح في الإصدار اللي بعده.</p>
        </div>
    </>;
}


/* ------------------------------------------------------------------ */
/* A tool, not a chapter: the GPA calculator. Grades are the Egyptian   */
/* four-point letter scale, hours are the course credit hours, and the  */
/* result is the weighted mean. It keeps its own rows on the device.    */
/* ------------------------------------------------------------------ */
const GPA_GRADES: { letter: string; points: number }[] = [
    { letter: 'A', points: 4.0 }, { letter: 'A-', points: 3.7 },
    { letter: 'B+', points: 3.3 }, { letter: 'B', points: 3.0 }, { letter: 'B-', points: 2.7 },
    { letter: 'C+', points: 2.3 }, { letter: 'C', points: 2.0 }, { letter: 'C-', points: 1.7 },
    { letter: 'D+', points: 1.3 }, { letter: 'D', points: 1.0 }, { letter: 'F', points: 0 },
];
type GpaRow = { id: number; name: string; hours: number; grade: string };
const GPA_KEY = 'dv-gpa-rows';

function GpaPage() {
    const [rows, setRows] = useState<GpaRow[]>(() => {
        try {
            const saved = JSON.parse(window.localStorage.getItem(GPA_KEY) || 'null');
            if (Array.isArray(saved) && saved.length > 0) return saved as GpaRow[];
        } catch { /* a fresh list */ }
        return [{ id: 1, name: '', hours: 3, grade: 'A' }];
    });
    useEffect(() => {
        try { window.localStorage.setItem(GPA_KEY, JSON.stringify(rows)); } catch { /* private mode */ }
    }, [rows]);

    const points = (letter: string) => GPA_GRADES.find((item) => item.letter === letter)?.points ?? 0;
    const hours = rows.reduce((total, row) => total + (Number(row.hours) || 0), 0);
    const quality = rows.reduce((total, row) => total + points(row.grade) * (Number(row.hours) || 0), 0);
    const gpa = hours > 0 ? quality / hours : 0;
    const update = (id: number, patch: Partial<GpaRow>) => setRows((list) => list.map((row) => (row.id === id ? { ...row, ...patch } : row)));
    const addRow = () => setRows((list) => [...list, { id: Date.now(), name: '', hours: 3, grade: 'A' }]);
    const removeRow = (id: number) => setRows((list) => (list.length > 1 ? list.filter((row) => row.id !== id) : list));

    return <>
        <Header
            title="GPA calculator"
            fact={`${dvNum(rows.length)} courses · ${dvNum(hours)} credit hours`}
            intro="Add a row for every course: its credit hours and the grade you got. The GPA is the weighted mean, points × hours over the total hours."
        />
        <section className="dv-tool">
            <div className="dv-tool-head">
                <span className="dv-tool-h">Your GPA</span>
                <span className="dv-tool-gpa">{gpa.toFixed(2)}</span>
                <span className="dv-tool-note">من {dvNum(hours)} ساعة معتمدة · {dvNum(rows.length)} مادة</span>
            </div>
            <div className="dv-tool-rows">
                {rows.map((row, index) => <div className="dv-tool-row" key={row.id}>
                    <input
                        className="dv-tool-input"
                        dir="ltr"
                        value={row.name}
                        placeholder={`Course ${dvNum(index + 1)}`}
                        aria-label="Course name"
                        onChange={(event) => update(row.id, { name: event.target.value })}
                    />
                    <select
                        className="dv-tool-select"
                        dir="ltr"
                        value={row.hours}
                        aria-label="Credit hours"
                        onChange={(event) => update(row.id, { hours: Number(event.target.value) })}
                    >
                        {[1, 2, 3, 4, 5, 6].map((value) => <option key={value} value={value}>{dvNum(value)} h</option>)}
                    </select>
                    <select
                        className="dv-tool-select is-grade"
                        dir="ltr"
                        value={row.grade}
                        aria-label="Grade"
                        onChange={(event) => update(row.id, { grade: event.target.value })}
                    >
                        {GPA_GRADES.map((item) => <option key={item.letter} value={item.letter}>{item.letter}</option>)}
                    </select>
                    <button type="button" className="dv-tool-x" aria-label="Remove this course" onClick={() => removeRow(row.id)}>×</button>
                </div>)}
            </div>
            <button type="button" className="file-button is-compact" data-variant="primary" onClick={addRow}>Add a course · ضيف مادة</button>
            <p className="dv-tool-legend">A = 4.0 · A- = 3.7 · B+ = 3.3 · B = 3.0 · B- = 2.7 · C+ = 2.3 · C = 2.0 · C- = 1.7 · D+ = 1.3 · D = 1.0 · F = 0</p>
        </section>
    </>;
}


/* ------------------------------------------------------------------ */
/* A tool, not a chapter: the tooth-numbering converter. FDI is ISO     */
/* 3950: quadrant 1-4 (upper right, upper left, lower left, lower right)*/
/* and 1-8 from the midline. Universal runs 1-32, Palmer is quadrant    */
/* plus 1-8. The three are computed from the FDI number, not typed.     */
/* ------------------------------------------------------------------ */
const TOOTH_NAMES = ['central incisor', 'lateral incisor', 'canine', 'first premolar', 'second premolar', 'first molar', 'second molar', 'third molar'];
const TOOTH_QUADRANTS: { fdi: number; en: string; ar: string }[] = [
    { fdi: 1, en: 'upper right', ar: 'الفك العلوي يمين' },
    { fdi: 2, en: 'upper left', ar: 'الفك العلوي شمال' },
    { fdi: 3, en: 'lower left', ar: 'الفك السفلي شمال' },
    { fdi: 4, en: 'lower right', ar: 'الفك السفلي يمين' },
];
const universalOf = (quadrant: number, position: number): number => {
    if (quadrant === 1) return 9 - position;
    if (quadrant === 2) return 8 + position;
    if (quadrant === 3) return 25 - position;
    return 24 + position;
};
const PALMER_MARK: Record<number, string> = { 1: 'UR', 2: 'UL', 3: 'LL', 4: 'LR' };

function TeethPage() {
    const [fdi, setFdi] = useState(11);
    const quadrant = Math.floor(fdi / 10);
    const position = fdi % 10;
    const row = TOOTH_QUADRANTS.find((item) => item.fdi === quadrant);
    const name = TOOTH_NAMES[position - 1] ?? '';
    return <>
        <Header
            title="Tooth numbering converter"
            fact="FDI · Universal · Palmer"
            intro="Type a number in any of the three systems and read the tooth in the other two. FDI is the ISO 3950 system: the first digit is the quadrant, the second is the tooth from the midline."
        />
        <section className="dv-tool">
            <div className="dv-tool-head">
                <span className="dv-tool-h">The tooth</span>
                <span className="dv-tool-gpa">{dvNum(fdi)}</span>
                <span className="dv-tool-note">{row ? row.en : ''} · {name}</span>
                <span className="dv-tool-note" dir="rtl">{row ? row.ar : ''} · {name}</span>
            </div>
            <div className="dv-tool-rows">
                <label className="dv-tool-field">
                    <span>FDI</span>
                    <select className="dv-tool-select" dir="ltr" value={fdi} onChange={(event) => setFdi(Number(event.target.value))}>
                        {[1, 2, 3, 4].map((q) => [1, 2, 3, 4, 5, 6, 7, 8].map((n) => q * 10 + n)).flat().map((value) => <option key={value} value={value}>{value}</option>)}
                    </select>
                </label>
                <label className="dv-tool-field">
                    <span>Universal</span>
                    <input className="dv-tool-input" dir="ltr" readOnly value={universalOf(quadrant, position)} />
                </label>
                <label className="dv-tool-field">
                    <span>Palmer</span>
                    <input className="dv-tool-input" dir="ltr" readOnly value={`${PALMER_MARK[quadrant]} ${position}`} />
                </label>
            </div>
            <p className="dv-tool-legend">FDI is ISO 3950. Universal runs 1-32 clockwise from the upper right third molar. Palmer is the quadrant and the tooth number from the midline.</p>
        </section>
        <section className="dv-tool">
            <div className="dv-tool-head"><span className="dv-tool-h">All 32 permanent teeth</span></div>
            <div className="dv-tooth-grid" dir="ltr">
                {[1, 2, 4, 3].map((q) => <div className="dv-tooth-quad" key={q}>
                    <span className="dv-tooth-q">{PALMER_MARK[q]} · {TOOTH_QUADRANTS.find((item) => item.fdi === q)?.en}</span>
                    {(q === 1 || q === 4 ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8]).map((n) => <button
                        key={n}
                        type="button"
                        className={`dv-tooth-cell${q === quadrant && n === position ? ' is-on' : ''}`}
                        onClick={() => setFdi(q * 10 + n)}
                    >
                        <b>{q * 10 + n}</b>
                        <span>{universalOf(q, n)}</span>
                    </button>)}
                </div>)}
            </div>
            <p className="dv-tool-legend">Each cell: FDI on top, Universal under it. Tap one to convert it.</p>
        </section>
    </>;
}

/* ------------------------------------------------------------------ */
/* A tool, not a chapter: the local-anaesthesia maximum-dose calculator.*/
/* Every figure is a maximum the product's own label states, and the    */
/* page names the label it came from. Nothing here is a target dose.    */
/* ------------------------------------------------------------------ */
type LaDrug = {
    key: string; name: string; ar: string; mgPerMl: number; cartridgeMl: number; cartridgeMg: number;
    perKg: number; cap: number | null; capFromKg?: number; rule: string; ruleAr: string;
    label: string; labelUrl: string;
};
const LA_DRUGS: LaDrug[] = [
    {
        key: 'lido',
        name: 'Lidocaine 2% with epinephrine 1:100,000',
        ar: 'ليدوكايين 2٪ مع إبينفرين 1:100,000',
        mgPerMl: 20, cartridgeMl: 1.7, cartridgeMg: 34, perKg: 7, cap: 500,
        rule: 'for a normal healthy adult, kept below 500 mg and in any case not more than 7 mg/kg',
        ruleAr: 'للبالغ السليم: أقل من 500 ملجم، وألا يزيد في أي حال على 7 ملجم/كجم',
        label: 'Xylocaine Dental, lidocaine HCl 2% with epinephrine 1:100,000 (DailyMed)',
        labelUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=14b55cf9-f7cd-4bb4-a7c5-aba61abadef1',
    },
    {
        key: 'arti',
        name: 'Articaine 4% with epinephrine 1:100,000',
        ar: 'أرتيكايين 4٪ مع إبينفرين 1:100,000',
        mgPerMl: 40, cartridgeMl: 1.7, cartridgeMg: 68, perKg: 7, cap: null,
        rule: 'for a normal healthy adult, not more than 7 mg/kg (0.175 mL/kg) of body weight',
        ruleAr: 'للبالغ السليم: ألا يزيد على 7 ملجم/كجم (0.175 مل/كجم) من وزن الجسم',
        label: 'Septocaine, articaine HCl 4% with epinephrine 1:100,000 (DailyMed)',
        labelUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=fbb95791-d582-4fb4-81df-3084eb069b10',
    },
    {
        key: 'mepi',
        name: 'Mepivacaine 3% plain',
        ar: 'ميبيفاكايين 3٪ بدون إبينفرين',
        mgPerMl: 30, cartridgeMl: 1.7, cartridgeMg: 51, perKg: 6.6, cap: 400,
        rule: 'up to 3 mg/lb (6.6 mg/kg) of body weight, and not more than 400 mg in an adult at one sitting',
        ruleAr: 'حتى 3 ملجم/رطل (6.6 ملجم/كجم) من وزن الجسم، وألا يزيد على 400 ملجم للبالغ في الجلسة الواحدة',
        label: 'Scandonest 3% Plain, mepivacaine HCl 3% (DailyMed)',
        labelUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=af6ff5f6-7221-421b-9b7c-8fcee4a47772',
    },
    {
        key: 'prilo',
        name: 'Prilocaine 4% with epinephrine 1:200,000',
        ar: 'بريلوكايين 4٪ مع إبينفرين 1:200,000',
        mgPerMl: 40, cartridgeMl: 1.8, cartridgeMg: 72, perKg: 8, cap: 600, capFromKg: 70,
        rule: 'under 70 kg, 8 mg/kg; at 70 kg and above, 600 mg (8 cartridges) in a two hour period',
        ruleAr: 'أقل من 70 كجم: 8 ملجم/كجم؛ ومن 70 كجم فأكثر: 600 ملجم (8 خراطيش) في ساعتين',
        label: 'Citanest Forte, prilocaine HCl 4% with epinephrine 1:200,000 (DailyMed)',
        labelUrl: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=801a4f80-397b-46c5-ad3e-a80594e7bda2',
    },
];

function AnaesthesiaPage() {
    const [weight, setWeight] = useState('70');
    const [key, setKey] = useState('lido');
    const drug = LA_DRUGS.find((item) => item.key === key) ?? LA_DRUGS[0];
    const kg = Math.max(0, Number(weight) || 0);
    const byWeight = kg * drug.perKg;
    const capped = drug.cap === null ? byWeight
        : (drug.capFromKg && kg >= drug.capFromKg ? drug.cap : Math.min(byWeight, drug.cap));
    const allowed = Math.floor(capped);
    const cartridges = drug.cartridgeMg > 0 ? Math.floor(allowed / drug.cartridgeMg) : 0;
    const carried = cartridges * drug.cartridgeMg;
    return <>
        <Header
            title="Local anaesthesia maximum dose"
            fact="Lidocaine · articaine · mepivacaine · prilocaine"
            intro="The maximum dose of a dental local anaesthetic is the smaller of two numbers: the weight rule and the ceiling the label sets. Type the weight and pick the drug."
        />
        <section className="dv-tool">
            <div className="dv-tool-head">
                <span className="dv-tool-h">The maximum for this patient</span>
                <span className="dv-tool-gpa">{dvNum(cartridges)}</span>
                <span className="dv-tool-note">cartridges · {dvNum(carried)} mg</span>
                <span className="dv-tool-note" dir="rtl">خراطيش · {dvNum(carried)} ملجم</span>
            </div>
            <div className="dv-tool-rows">
                <label className="dv-tool-field">
                    <span>Weight · kg</span>
                    <input
                        className="dv-tool-input"
                        dir="ltr"
                        inputMode="decimal"
                        value={weight}
                        aria-label="Body weight in kilograms"
                        onChange={(event) => setWeight(event.target.value)}
                    />
                </label>
                <label className="dv-tool-field dv-tool-field-col">
                    <span>Anaesthetic</span>
                    <select className="dv-tool-select" dir="ltr" value={key} onChange={(event) => setKey(event.target.value)}>
                        {LA_DRUGS.map((item) => <option key={item.key} value={item.key}>{item.name}</option>)}
                    </select>
                </label>
            </div>
            <div className="dv-tool-rows">
                <label className="dv-tool-field">
                    <span>mg per mL</span>
                    <input className="dv-tool-input" dir="ltr" readOnly value={drug.mgPerMl} />
                </label>
                <label className="dv-tool-field">
                    <span>mg in one cartridge</span>
                    <input className="dv-tool-input" dir="ltr" readOnly value={`${drug.cartridgeMg} · ${drug.cartridgeMl} mL`} />
                </label>
                <label className="dv-tool-field">
                    <span>Maximum dose</span>
                    <input className="dv-tool-input" dir="ltr" readOnly value={`${dvNum(allowed)} mg`} />
                </label>
            </div>
            <p className="dv-tool-legend">{drug.name}: the label says {drug.rule}. Maximum dose = the smaller of {dvNum(Math.round(byWeight))} mg (weight × {drug.perKg} mg/kg){drug.cap === null ? '' : ` and the label ceiling of ${dvNum(drug.cap)} mg`}, and the cartridges are that number divided by {drug.cartridgeMg} mg, rounded down.</p>
            <p className="dv-tool-legend" dir="rtl">{drug.ar}: {drug.ruleAr}.</p>
        </section>
        <section className="dv-tool">
            <div className="dv-tool-head"><span className="dv-tool-h">Where each number comes from</span></div>
            <p className="dv-tool-legend">Every maximum on this page is the one the product's own label states, not a figure from a summary:</p>
            <ul className="dv-tool-sources">
                {LA_DRUGS.map((item) => <li key={item.key}>
                    <a href={item.labelUrl} target="_blank" rel="noreferrer">{item.label}</a> — {item.rule}.
                </li>)}
            </ul>
            <p className="dv-tool-legend">A maximum is a ceiling, not a target: the labels say the lowest dose that gives effective anaesthesia is what should be given. Children, the elderly, and patients with liver or heart disease need a lower dose than the calculation gives, and the label maximum is not a licence to reach it.</p>
        </section>
    </>;
}

/* ------------------------------------------------------------------ */
/* A tool, not a chapter: the pomodoro timer. 25 minutes of work, then  */
/* 5 minutes off; the count is kept on this device for the session.     */
/* ------------------------------------------------------------------ */
const POMO_MINUTES = { focus: 25, break: 5 };
const clock = (seconds: number): string => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

function PomodoroPage() {
    const [mode, setMode] = useState<'focus' | 'break'>('focus');
    const [left, setLeft] = useState(POMO_MINUTES.focus * 60);
    const [running, setRunning] = useState(false);
    const [done, setDone] = useState(0);

    useEffect(() => {
        if (!running) return;
        const id = window.setInterval(() => setLeft((value) => (value > 0 ? value - 1 : 0)), 1000);
        return () => window.clearInterval(id);
    }, [running]);

    useEffect(() => {
        if (left > 0 || !running) return;
        setRunning(false);
        if (mode === 'focus') setDone((count) => count + 1);
    }, [left, running, mode]);

    const choose = (next: 'focus' | 'break') => {
        setMode(next);
        setLeft(POMO_MINUTES[next] * 60);
        setRunning(false);
    };
    const reset = () => {
        setLeft(POMO_MINUTES[mode] * 60);
        setRunning(false);
    };

    return <>
        <Header
            title="Pomodoro timer"
            fact="25 minutes of work · 5 minutes off"
            intro="Work for 25 minutes on one thing, then take 5 minutes off. Four of those and you have done a two hour sitting with breaks in it."
        />
        <section className="dv-tool">
            <div className="dv-tool-head">
                <span className="dv-tool-h">{mode === 'focus' ? 'Focus' : 'Break'}</span>
                <span className="dv-tool-gpa">{clock(left)}</span>
                <span className="dv-tool-note" dir="rtl">{mode === 'focus' ? 'وقت الشغل' : 'وقت الراحة'} · خلصت {dvNum(done)} جلسة</span>
            </div>
            <div className="dv-tool-rows">
                <div className="dv-pomo-row">
                    <button type="button" className={`dv-pomo-btn${mode === 'focus' ? ' is-on' : ''}`} onClick={() => choose('focus')}>Focus · 25</button>
                    <button type="button" className={`dv-pomo-btn${mode === 'break' ? ' is-on' : ''}`} onClick={() => choose('break')}>Break · 5</button>
                </div>
                <div className="dv-pomo-row">
                    <button type="button" className="dv-pomo-btn is-main" onClick={() => setRunning((value) => !value)}>{running ? 'Pause' : 'Start'}</button>
                    <button type="button" className="dv-pomo-btn" onClick={reset}>Reset</button>
                </div>
            </div>
            <p className="dv-tool-legend">The timer counts on this device while the page is open. One pomodoro is 25 minutes of work and 5 minutes of rest; the count above is the sessions finished since you opened the page.</p>
            <p className="dv-tool-legend" dir="rtl">البومودورو 25 دقيقة شغل و5 دقايق راحة. العداد بيشتغل على الجهاز ده طول ما الصفحة مفتوحة.</p>
        </section>
    </>;
}

/* ------------------------------------------------------------------ */
/* A tool, not a chapter: the word of the day. One term for each day of */
/* the year, taken from the library's own glossaries, so the word and   */
/* its Arabic come from the chapters and not from anywhere else.        */
/* ------------------------------------------------------------------ */
function WordPage() {
    /* One word per day: the table is 185 KB and only this page reads it, so it arrives with the
       page instead of with every chapter. */
    const [arabic, setArabic] = useSiteLanguage();
    const [words, setWords] = useState<{ en: string; ar: string; def: string; defEn?: string; subject?: string }[]>([]);
    useEffect(() => {
        let live = true;
        import('./content/word-of-day').then((mod) => { if (live) setWords(mod.WORD_OF_DAY as never); }).catch(() => {});
        return () => { live = false; };
    }, []);
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000) + 1;
    if (!words.length) return <p className="dv-p">…</p>;
    const index = (dayOfYear - 1) % words.length;
    const word = words[index];
    const next = words[(index + 1) % words.length];
    const today = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(now);
    return <>
        <Header
            title="Word of the day"
            fact="One term a day, from the glossaries"
            intro="One term from the library's glossaries each day: the English term and the definition the chapter gives it. The Arabic is behind the button."
        />
        <p><button type="button" className="dv-secbar-chip dv-lang-chip" aria-pressed={arabic} onClick={() => setArabic(!arabic)}>{arabic ? 'اقرأ بالإنجليزي' : 'اقرأ بالعربي'}</button></p>
        <section className="dv-tool">
            <div className="dv-tool-head">
                <span className="dv-tool-h" dir="ltr">{today}</span>
                <span className="dv-tool-note">{word.subject || 'From the library'}</span>
            </div>
            <div className="dv-word">
                <p className="dv-word-en" dir="ltr">{word.en}</p>
                {arabic && <p className="dv-word-ar" dir="rtl">{word.ar}</p>}
                {arabic
                    ? <p className="dv-word-def" dir="rtl">{word.def}</p>
                    : <p className="dv-word-def" dir="ltr">{word.defEn}</p>}
            </div>
            <p className="dv-tool-legend">{word.subject
                ? <>The word, its Arabic and the definition are taken word for word from the {word.subject} glossary in this library, not written for this page.</>
                : <>The word, its Arabic and the definition are taken word for word from the library's glossaries, not written for this page.</>}</p>
        </section>
        <section className="dv-tool">
            <div className="dv-tool-head"><span className="dv-tool-h">Tomorrow</span></div>
            <p className="dv-word-next" dir="ltr">{next.en}</p>
            {arabic && <p className="dv-word-next-ar" dir="rtl">{next.ar}</p>}
            <p className="dv-tool-legend">{words.length} terms are set out for the year, one for each day, drawn by an even stride through the library's glossaries so the days move between subjects.</p>
        </section>
    </>;
}

/* ------------------------------------------------------------------ */
/* A tool, not a chapter: the instruments guide. Every line on the page */
/* is from one open textbook chapter, named and linked at the foot.     */
/* ------------------------------------------------------------------ */
const INSTRUMENT_GROUPS: { en: string; ar: string; use: string; items: string[] }[] = [
    {
        en: 'Examination', ar: 'الفحص',
        use: 'The instruments you examine with, kept together in a cassette: the mirror, a straight probe, a periodontal probe and tweezers.',
        items: ['mouth mirror', 'straight probe', 'periodontal probes (WHO, Williams, Naber\u2019s, Briault\u2019s)', 'tweezers'],
    },
    {
        en: 'Periodontal cleaning and scaling', ar: 'تنظيف وتقليح الجير',
        use: 'Cleaning the tooth surface and removing deposits from it.',
        items: ['sickle scaler', 'universal scalers, anterior and posterior', 'area specific scalers (Gracey\u2019s)'],
    },
    {
        en: 'Removal of carious lesions and cavity preparation', ar: 'إزالة التسوس وتحضير الحفرة',
        use: 'Taking out the carious tissue and shaping the cavity to receive the filling.',
        items: ['hand (spoon) excavators, large, medium and small', 'straight or hatchet chisels', 'gingival marginal trimmer'],
    },
    {
        en: 'Placement and shaping of preventive and restorative materials', ar: 'وضع وتشكيل المواد الوقائية والترميمية',
        use: 'Carrying the material in, packing it, and carving it back to the shape of the tooth.',
        items: ['thymosin probe (liner placing instrument)', 'amalgam gun', 'condensers, also called pluggers', 'composite plastic instruments, gold or Teflon coated', 'half Hollenbach carver', 'round ended burnishers', 'flat plastic', 'scissors'],
    },
    {
        en: 'Retaining restorative materials while placing and shaping', ar: 'تثبيت المادة الترميمية أثناء وضعها وتشكيلها',
        use: 'Holding the material in place while it is placed and shaped.',
        items: ['matrices and retainers'],
    },
    {
        en: 'Isolation of teeth and moisture control', ar: 'عزل الأسنان والتحكم في الرطوبة',
        use: 'Keeping the tooth dry and the field clear while you work.',
        items: ['dental dam clamps and forceps', 'cotton roll holders', 'suction tips', 'triplex tip'],
    },
];
const HANDPIECES: { en: string; ar: string; line: string }[] = [
    { en: 'High speed', ar: 'عالية السرعة', line: 'over 180,000 rpm, with water as a coolant because of the heat it makes; it cuts tooth structure, alveolar bone and restorative material, depending on the bur.' },
    { en: 'Slow speed', ar: 'منخفضة السرعة', line: '600 to 30,000 rpm, with sharper fluted burs, used for removing caries and polishing restorations.' },
    { en: 'Prophylaxis', ar: 'وقائية', line: 'a modified slow speed whose head takes screw type cups and brushes.' },
    { en: 'Straight', ar: 'مستقيمة', line: 'a straight body for larger burs; used in the dental laboratory.' },
];

type EquipmentItem = {
    nameAr: string; nameEn: string; lineAr: string; lineEn: string;
    image: string; license?: string; credit?: string; source?: string; chapter?: string;
};
type EquipmentSection = { id: string; ar: string; en: string; items: EquipmentItem[] };
const EQUIPMENT_SECTIONS = (toolsGuide as { subjects: EquipmentSection[] }).subjects;
const EQUIPMENT_COUNT = EQUIPMENT_SECTIONS.reduce((total, section) => total + section.items.length, 0);

/* The equipment guide: every card is a real picture from the library's own figures, shown with
   the licence that picture already carries. The picture bytes are the same per-chapter tables the
   chapter figures use, so a card asks for its own chapter's figures and shows the copy it gets.
   Asking the subject table instead left thirteen cards without a blob: that table carries the
   drawings and the older figures, not every picture a later chapter was given. */
function EquipmentGuide() {
    const [picturesReady, setPicturesReady] = useState(false);
    useEffect(() => {
        let alive = true;
        Promise.all(EQUIPMENT_SECTIONS.flatMap((section) => section.items.map((item) =>
            ensureFiguresFor(section.id, item.chapter).catch(() => undefined))))
            .then(() => { if (alive) setPicturesReady(true); });
        return () => { alive = false; };
    }, []);
    return <>
        <Header
            title="دليل الأجهزة والأدوات"
            fact={`${arDigits(EQUIPMENT_COUNT)} أداة وجهاز · ${arDigits(EQUIPMENT_SECTIONS.length)} مواد`}
            intro="كل جهاز وأداة في المكتبة بصورة حقيقية من صورها، مقسّمة بالمواد: الاسم بالعربي والإنجليزي، وسطر واحد بيستخدم في إيه، والترخيص مكتوب تحت الصورة."
        />
        {EQUIPMENT_SECTIONS.map((section) => <section className="dv-tool" key={section.id}>
            <div className="dv-tool-head">
                <span className="dv-tool-h" dir="rtl">{section.ar}</span>
                <span className="dv-tool-note" dir="ltr">{section.en}</span>
            </div>
            <div className="dv-eq-grid">
                {section.items.map((item) => <figure className="dv-eq-card" key={item.image}>
                    {picturesReady && (figureInline[item.image]
                        ? <img className="dv-eq-img" src={figureInline[item.image]} alt={item.nameAr} loading="lazy" decoding="async" />
                        : <span className="dv-eq-missing">الصورة موجودة في صفحة الشابتر</span>)}
                    <figcaption className="dv-eq-body">
                        <b className="dv-eq-name" dir="rtl">{item.nameAr}</b>
                        <span className="dv-eq-en" dir="ltr">{item.nameEn}</span>
                        <span className="dv-eq-line" dir="rtl">{item.lineAr}</span>
                        <span className="dv-eq-lic" dir="ltr">{creditWithLicense(item.credit, item.license)}</span>
                    </figcaption>
                </figure>)}
            </div>
        </section>)}
        <section className="dv-tool">
            <div className="dv-tool-head"><span className="dv-tool-h" dir="rtl">الصور والتراخيص</span></div>
            <p className="dv-tool-legend">كل صورة هنا هي نفس الصورة اللي في شابتر المادة، وبنفس الترخيص المكتوب تحتها، ومفيش صورة واحدة من برة المكتبة. الأدوات السريرية اليدوية (المرآة والمسبار والمحفار) ليها صفحة تانية: <Link to="/tools/instruments">دليل الأدوات اليدوية</Link>.</p>
        </section>
    </>;
}


/** «أنقذني قبل السكشن»: one page per chapter, built only from that chapter's own text.
    /rescue lists the chapters that have a page; /rescue/<subject>/<chapter> is the page.
    The page follows the reader's language choice: the English side uses the chapter's own
    English summary lines, its English mistakes section and the quiz's English text. */
function RescueMe() {
    const [arabic, setArabic] = useState(() => readLangPref());
    /* The 109 rescue pages are a big table that only this route reads, so they arrive after the
       route opens instead of riding along in the bundle every other page loads. */
    const [rescuePages, setRescuePages] = useState<RescuePage[]>([]);
    useEffect(() => {
        let live = true;
        import('./rescue').then((mod) => { if (live) setRescuePages(mod.rescuePages); }).catch(() => {});
        return () => { live = false; };
    }, []);
    const here = (typeof window === 'undefined' ? '/rescue' : window.location.pathname).replace(/\/+$/, '');
    const parts = here.split('/').filter(Boolean);
    const wanted = parts.length >= 3 ? `${parts[1]}/${parts[2]}` : '';
    const page = rescuePages.find((item) => `${item.subjectKey}/${item.id}` === wanted);
    const chip = <button
        type="button"
        className="dv-secbar-chip dv-lang-chip"
        aria-pressed={arabic}
        onClick={() => { const next = !arabic; writeLangPref(next); setArabic(next); }}
    >{arabic ? 'اقرأ بالإنجليزي' : 'اقرأ بالعربي'}</button>;
    const dir = arabic ? 'rtl' : 'ltr';
    if (!page) return <div dir={dir}>
        <div className="dv-chapter-head dv-plain">
            <h1 className="dv-chapter-title">{arabic ? 'أنقذني قبل السكشن' : 'Save me before the section'}</h1>
            <span className="dv-chapter-sub">{arabic
                ? `${dvNum(rescuePages.length)} شباتر · صفحة واحدة لكل شابتر`
                : `${dvNum(rescuePages.length)} chapters · one page each`}</span>
        </div>
        <p className="dv-p">{arabic
            ? 'صفحة واحدة تفتحها قبل السكشن: أهم ٥ نقط، أشهر غلطة، وسؤالين بييجوا كتير. كل حاجة فيها مأخوذة من نص الشابتر نفسه.'
            : 'One page to open before the section: the five points that matter, the mistake that costs marks, and two questions that come up. Everything on it comes from the chapter itself.'}</p>
        <p>{chip}</p>
        <ul className="dv-video-links">
            {rescuePages.map((item) => <li key={item.id}>
                <Link className="dv-video-link" to={`/rescue/${item.subjectKey}/${item.id}`}>{arabic ? item.titleAr : item.titleEn}</Link>
                <span className="dv-video-gap">{arabic
                    ? `${item.subjectAr} · ${dvNum(item.pointsAr.length)} نقط · أشهر غلطة · سؤالين`
                    : `${item.subjectEn} · five points · the common mistake · two questions`}</span>
            </li>)}
        </ul>
    </div>;
    const points = arabic ? page.pointsAr : (page.pointsEn.length ? page.pointsEn : page.pointsAr);
    const mistake = arabic ? page.mistakeAr : (page.mistakeEn || page.mistakeAr);
    return <div dir={dir}>
        <div className="dv-chapter-head dv-plain">
            <h1 className="dv-chapter-title">{arabic ? 'أنقذني قبل السكشن' : 'Save me before the section'}</h1>
            <span className="dv-chapter-sub">{arabic
                ? `${page.titleAr} · ${page.subjectAr}`
                : `${page.titleEn} · ${page.subjectEn}`}</span>
        </div>
        <p>{chip}</p>
        <section className="dv-tool">
            <div className="dv-tool-head"><span className="dv-tool-h">{arabic ? 'أهم ٥ نقط' : 'The five points'}</span></div>
            <ol className="dv-inst-list">
                {points.map((point, index) => <li key={index} dir={dir}>{richText(point, [], `rp${index}`)}</li>)}
            </ol>
        </section>
        {mistake && <section className="dv-tool">
            <div className="dv-tool-head"><span className="dv-tool-h">{arabic ? 'أشهر غلطة' : 'The mistake that costs marks'}</span></div>
            <p className="dv-tool-legend" dir={dir}>{richText(mistake, [], 'rm')}</p>
        </section>}
        <section className="dv-tool">
            <div className="dv-tool-head"><span className="dv-tool-h">{arabic ? 'سؤالين بييجوا كتير' : 'Two questions that come up'}</span></div>
            {page.questions.map((item, index) => {
                const q = arabic ? item.qAr : (item.qEn || item.qAr);
                const ans = arabic ? item.aAr : (item.aEn || item.aAr);
                const why = arabic ? item.whyAr : (item.whyEn || item.whyAr);
                return <div className="dv-inst-row" key={index}>
                    <span className="dv-rescue-q" dir={dir}>{richText(q, [], `rq${index}`)}</span>
                    <span className="dv-rescue-a" dir={dir}>{richText(ans, [], `ra${index}`)}</span>
                    {why && <span className="dv-rescue-why" dir={dir}>{richText(why, [], `rw${index}`)}</span>}
                </div>;
            })}
        </section>
        <p><Link className="file-button is-compact" data-variant="primary" to={`/${page.subjectKey}/${page.id}`}>{arabic ? 'افتح الشابتر كامل' : 'Open the full chapter'}</Link></p>
    </div>;
}

function InstrumentsPage() {
    return <>
        <Header
            title="Instruments guide"
            fact="Hand instruments · handpieces · burs"
            intro="The hand instruments grouped by what they are for, then the four handpieces and what a bur is, as the dental environment textbook sets them out."
        />
        {INSTRUMENT_GROUPS.map((group) => <section className="dv-tool" key={group.en}>
            <div className="dv-tool-head">
                <span className="dv-tool-h" dir="ltr">{group.en}</span>
                <span className="dv-tool-note" dir="rtl">{group.ar}</span>
            </div>
            <p className="dv-tool-legend">{group.use}</p>
            <ul className="dv-inst-list">
                {group.items.map((item) => <li key={item} dir="ltr">{item}</li>)}
            </ul>
        </section>)}
        <section className="dv-tool">
            <div className="dv-tool-head">
                <span className="dv-tool-h" dir="ltr">Handpieces</span>
                <span className="dv-tool-note" dir="rtl">القطعة اليدوية</span>
            </div>
            <p className="dv-tool-legend">Four types, each gripping its bur in a chuck, driven by compressed air or by an electric motor, and run from a foot pedal.</p>
            {HANDPIECES.map((piece) => <div className="dv-inst-row" key={piece.en}>
                <span className="dv-inst-name" dir="ltr">{piece.en}</span>
                <span className="dv-inst-line" dir="ltr">{piece.line}</span>
            </div>)}
        </section>
        <section className="dv-tool">
            <div className="dv-tool-head">
                <span className="dv-tool-h" dir="ltr">Burs</span>
                <span className="dv-tool-note" dir="rtl">السنبلة</span>
            </div>
            <p className="dv-tool-legend">A bur is the small bit the handpiece turns to cut or polish. It has a head, a neck and a shank. Diamond burs come in grits, the coarser grit cutting sharpest; burs are also made of tungsten carbide and stainless steel, in a wide range of head sizes and shapes.</p>
            <p className="dv-tool-legend">One naming difference worth knowing: the sickle probe is called an explorer in some countries.</p>
        </section>
        <section className="dv-tool">
            <div className="dv-tool-head"><span className="dv-tool-h" dir="ltr">Where this comes from</span></div>
            <p className="dv-tool-legend">Everything above is from <a href="https://uq.pressbooks.pub/dentistryenvironment/chapter/instruments/" target="_blank" rel="noreferrer">Instruments, by Sowmya Shetty and Nicole Stormon, in Dentistry Environment Essentials</a> (The University of Queensland, 2022), which is published under a Creative Commons Attribution-NonCommercial 4.0 licence. The instrument names are left in English because that is what they are called in the clinic and in the exam; the Arabic above them names the group.</p>
        </section>
    </>;
}

/* ------------------------------------------------------------------ */
/* A tool, not a chapter: the crown measurements. The numbers are one   */
/* published study's means, printed as they were reported, with the     */
/* paper named at the foot so a student can check them.                 */
/* ------------------------------------------------------------------ */
type ToothMeasure = { n: number; mean: number; sd: number; min: number; max: number };
const MEASURE_ROWS = (toothMeasurements as { source: { title: string; url: string; sample: string }; teeth: ({ fdi: number } & Record<string, ToothMeasure>)[] }).teeth;
const MEASURE_SOURCE = (toothMeasurements as { source: { title: string; url: string; sample: string } }).source;

function MeasurementsPage() {
    const row = (tooth: { fdi: number } & Record<string, ToothMeasure>) => {
        const quadrant = Math.floor(tooth.fdi / 10);
        const position = tooth.fdi % 10;
        const cell = (key: string) => {
            const value = tooth[key] as ToothMeasure | undefined;
            return value
                ? <><b>{value.mean.toFixed(2)}</b><span className="dv-measure-sd">± {value.sd.toFixed(2)}</span></>
                : '—';
        };
        return <tr key={tooth.fdi}>
            <th scope="row"><b dir="ltr">{tooth.fdi}</b> <span className="dv-measure-name">{TOOTH_NAMES[position - 1]}</span></th>
            <td dir="ltr">{cell('md_f')}</td>
            <td dir="ltr">{cell('md_m')}</td>
            <td dir="ltr">{cell('bl_f')}</td>
            <td dir="ltr">{cell('bl_m')}</td>
        </tr>;
    };
    const maxillary = MEASURE_ROWS.filter((tooth) => Math.floor(tooth.fdi / 10) === 1);
    const mandibular = MEASURE_ROWS.filter((tooth) => Math.floor(tooth.fdi / 10) === 4);
    return <>
        <Header
            title="Tooth measurements"
            fact="Crown width · mesiodistal and buccolingual"
            intro="The measured width of each crown in millimetres: mesiodistal, the widest distance between the mesial and the distal contact points, and buccolingual, the widest between the buccal and the lingual surfaces."
        />
        <section className="dv-tool">
            <div className="dv-tool-head">
                <span className="dv-tool-h" dir="ltr">Maxillary teeth</span>
                <span className="dv-tool-note" dir="rtl">الفك العلوي</span>
            </div>
            <div className="dv-measure-wrap"><table className="dv-measure" dir="ltr">
                <thead><tr><th>Tooth</th><th>MD<br />women</th><th>MD<br />men</th><th>BL<br />women</th><th>BL<br />men</th></tr></thead>
                <tbody>{maxillary.map(row)}</tbody>
            </table></div>
        </section>
        <section className="dv-tool">
            <div className="dv-tool-head">
                <span className="dv-tool-h" dir="ltr">Mandibular teeth</span>
                <span className="dv-tool-note" dir="rtl">الفك السفلي</span>
            </div>
            <div className="dv-measure-wrap"><table className="dv-measure" dir="ltr">
                <thead><tr><th>Tooth</th><th>MD<br />women</th><th>MD<br />men</th><th>BL<br />women</th><th>BL<br />men</th></tr></thead>
                <tbody>{mandibular.map(row)}</tbody>
            </table></div>
            <p className="dv-tool-legend">Each cell is the mean and the standard deviation in millimetres, for women and for men separately. MD is the mesiodistal width, BL the buccolingual width. The study measured the teeth of the right side, so 11 to 16 and 41 to 46 are the ones it reports.</p>
        </section>
        <section className="dv-tool">
            <div className="dv-tool-head"><span className="dv-tool-h" dir="ltr">Where these numbers come from</span></div>
            <p className="dv-tool-legend"><a href={MEASURE_SOURCE.url} target="_blank" rel="noreferrer">{MEASURE_SOURCE.title}</a>, measured on {MEASURE_SOURCE.sample}. The figures are printed here as the paper reports them.</p>
            <p className="dv-tool-legend">A mean is a middle, not a rule: a real tooth can sit a millimetre either side of it. Use the table to know what is usual, and the tooth in front of you to know what is there.</p>
        </section>
    </>;
}

function SourcesPage() {
    /* The sources table is 108 KB; it arrives with this page, not with every page. */
    const index = useLazyTable('sources', () => import('./content/sources-index.json').then((mod) => (mod.default || mod) as never), sourcesIndex());
    /* One row per source, not one row per chapter that cites it: the same OpenStax page cited by
       three chapters used to be printed three times. Each row keeps the chapters that cite it, the
       first three inline and the rest behind a «+N» that opens in place. */
    const [open, setOpen] = useState<Record<string, boolean>>({});
    type Row = { id: string; title: string; url: string; chapters: { key: string; chapterId: string; chapterAr: string }[] };
    const groups: { subjectAr: string; subjectEn: string; route: string; rows: Row[] }[] = [];
    index.forEach((entry) => {
        let group = groups.find((item) => item.subjectAr === entry.subjectAr);
        if (!group) {
            group = { subjectAr: entry.subjectAr, subjectEn: entry.subjectEn, route: entry.route, rows: [] };
            groups.push(group);
        }
        const target = group;
        (entry.sources ?? []).forEach((source) => {
            const url = (source.url ?? '').trim();
            const title = (source.title ?? '').trim();
            const id = url || title;
            if (!id) return;
            let row = target.rows.find((item) => item.id === id);
            if (!row) {
                row = { id, title, url, chapters: [] };
                target.rows.push(row);
            }
            if (!row.chapters.some((chapter) => chapter.chapterId === entry.chapterId)) {
                row.chapters.push({ key: entry.key, chapterId: entry.chapterId, chapterAr: entry.chapterAr });
            }
        });
    });
    return <div className="dv-src-page">
        <header className="dv-src-head">
            <h1 className="dv-src-title">المصادر</h1>
            <p className="dv-src-count">{dvNum(sourcesTotal())} مصدر، مرتبة بالمادة والشابتر</p>
            <p className="dv-src-intro">كل مصدر استُخدم في أي شابتر، في مكان واحد. المصادر مفتوحة الترخيص ومنشورة رسميًا من ناشرها.</p>
        </header>
        {groups.map((group) => <Group
            key={group.subjectAr}
            label={group.subjectEn && group.subjectEn.trim().toLowerCase() !== group.subjectAr.trim().toLowerCase() ? group.subjectEn : undefined}
            heading={group.subjectAr}
        >
            <ul className="dv-src-items dv-src-unique">
                {group.rows.map((row) => {
                    const isOpen = !!open[row.id];
                    const shown = isOpen ? row.chapters : row.chapters.slice(0, 3);
                    const hidden = row.chapters.length - shown.length;
                    return <li key={row.id}>
                        {row.url
                            ? <a href={row.url} target="_blank" rel="noopener noreferrer">{row.title}</a>
                            : <span>{row.title}</span>}
                        <span className="dv-src-chapters">
                            {shown.map((chapter, position) => <span key={chapter.chapterId}>
                                {position > 0 && <span className="dv-src-sep"> · </span>}
                                <Link to={`/${chapter.key}/${chapter.chapterId}`}>{chapter.chapterAr}</Link>
                            </span>)}
                            {hidden > 0 && <button
                                type="button"
                                className="dv-src-more"
                                aria-expanded={false}
                                onClick={() => setOpen((previous) => ({ ...previous, [row.id]: true }))}
                            >+{dvNum(hidden)}</button>}
                        </span>
                    </li>;
                })}
            </ul>
        </Group>)}
    </div>;
}

/** The whole chapter on one plain page, for printing or saving as PDF. */
function PrintButton() {
    /* The print view is opened inside the viewer's frame, whose sandbox leaves out
       allow-modals, so window.print() can be refused silently. A refusal is detected by the
       absence of beforeprint: if printing really started, the event fires within a moment. */
    const [blocked, setBlocked] = useState(false);
    const armed = useRef(false);
    useEffect(() => {
        const started = () => { armed.current = false; setBlocked(false); };
        window.addEventListener('beforeprint', started);
        return () => window.removeEventListener('beforeprint', started);
    }, []);
    const run = () => {
        armed.current = true;
        try { window.print(); } catch { /* reported below, by the same check */ }
        window.setTimeout(() => { if (armed.current) { armed.current = false; setBlocked(true); } }, 800);
    };
    return <>
        <button type="button" className="file-button is-compact" data-variant="primary" onClick={run}>{arNumbers('طباعة / حفظ PDF')}</button>
        {blocked && <p className="dv-print-hint">المتصفح منع نافذة الطباعة. اضغط <bdi dir="ltr">Ctrl+P</bdi> (<bdi dir="ltr">⌘+P</bdi> على الماك)، وعلى الموبايل: مشاركة ← طباعة.</p>}
    </>;
}

/* One main heading per page. The chapter reader and the print sheet draw their own; the tool
   pages drew their name as styled text, so a screen reader opened them on a section and a crawler
   saw no heading in the content. This puts the page's own name in as the h1 when nothing else on
   the page has one, and takes it away again as soon as the page brings its own. */
function PageH1({ route }: { route: string }) {
    useEffect(() => {
        const place = () => {
            const mine = document.getElementById('dv-page-h1');
            const own = Array.from(document.querySelectorAll('h1'))
                .some((node) => node.id !== 'dv-page-h1' && (node.textContent ?? '').trim().length > 0);
            if (own) { if (mine) mine.remove(); return; }
            const name = (document.title || '').split('—')[0].trim() || 'Dentaverse Library';
            if (mine) { if (mine.textContent !== name) mine.textContent = name; return; }
            const node = document.createElement('h1');
            node.id = 'dv-page-h1';
            node.className = 'dv-page-h1';
            node.textContent = name;
            document.body.prepend(node);
        };
        place();
        const timer = window.setTimeout(place, 500);
        return () => window.clearTimeout(timer);
    }, [route]);
    return null;
}

function PrintRich({ subjectKey, id }: { subjectKey: string; id: string }) {
    /* The printed copy follows the reading that asked for it: an English reader's PDF is the
       English document and an Arabic reader's is the Arabic one, instead of every reader getting
       whichever language this sheet happened to default to. */
    const [arabic, setArabic] = useState(() => readLangPref());
    const [enReady, setEnReady] = useState(false);
    useEffect(() => {
        if (arabic) return undefined;
        let live = true;
        void loadEnglishChapter(subjectKey, id).then(() => { if (live) setEnReady(true); }).catch(() => undefined);
        return () => { live = false; };
    }, [arabic, subjectKey, id]);
    /* The printed copy can be the first thing a reader opens, and it carries every figure of the
       chapter, so it asks for the chapter's own file the same way the reading page does. The
       pictures travel inside that file as data URIs; until it has arrived there is no picture to
       point at, so the sheet waits for it rather than printing a path that 404s. */
    const [figuresReady, setFiguresReady] = useState(false);
    useEffect(() => {
        let live = true;
        void ensureFiguresFor(subjectKey, id).then(() => { if (live) setFiguresReady(true); }).catch(() => undefined);
        return () => { live = false; };
    }, [subjectKey, id]);
    const data = allChapterMaps[subjectKey]?.[id];
    /* The tab, the saved PDF's own title and the language the sheet declares all follow the
       language it is printed in. The shell sets the Arabic print title for every print route, so
       this runs one tick later and wins; the Arabic string is the one already in routes.json. */
    useEffect(() => {
        if (!data) return undefined;
        const timer = window.setTimeout(() => {
            const suffix = ` — ${OWNER_NAME}`;
            document.title = arabic ? `${data.titleAr} — نسخة للطباعة${suffix}` : `${data.titleEn} — Print copy${suffix}`;
            document.documentElement.setAttribute('lang', arabic ? 'ar' : 'en');
        }, 0);
        return () => window.clearTimeout(timer);
    }, [arabic, data?.titleAr, data?.titleEn]);
    if (!data) return <p className="dv-empty">الشابتر مش موجود.</p>;
    /* the printed copy puts each figure in the same section the reader shows it in */
    const figures = data.figures ?? [];
    const figuresAt = (position: number) => {
        if (figures.length === 0 || data.sections.length === 0) return [];
        const tagged = figures.filter((figure) => figure.section === position + 1);
        const untagged = figures.filter((figure) => typeof figure.section !== 'number');
        const before = Math.round((position * untagged.length) / data.sections.length);
        const after = Math.round(((position + 1) * untagged.length) / data.sections.length);
        return [...tagged, ...untagged.slice(before, after)];
    };
    /* The printed sheet reads in the language it is printed in: English sets the page
       left-to-right, so the sources and the answers line up the way an English sheet should. */
    return <div className="dv-print" dir={arabic ? 'rtl' : 'ltr'}>
        <div className="dv-print-bar">
            <Link className="file-button is-compact" data-variant="secondary" to={`/${subjectKey}/${id}`}>رجوع للشابتر</Link>
            <button type="button" className="dv-secbar-chip dv-lang-chip" aria-pressed={arabic} onClick={() => setArabic(!arabic)}>{arabic ? 'اقرأ بالإنجليزي' : 'اقرأ بالعربي'}</button>
            <PrintButton />
        </div>
        <header className="dv-print-head">
            <span className="dv-print-mark">Dentaverse Library</span>
            <span className="dv-print-owner"><bdi dir="ltr">{OWNER_NAME}</bdi></span>
            <h1>{arabic ? data.titleAr : data.titleEn}</h1>
            <span className="dv-print-meta">{subjectOf(subjectKey)?.subject.ar ?? ''} · الإصدار {arDigits(SITE_VERSION)} · صدرت في {arabicDate(CONTENT_UPDATED)}</span>
        </header>
        {!arabic && (enReady && EN[id]
            ? <EnglishBody id={id} arabic={data.sections} titleAr={data.titleAr} titleEn={data.titleEn} figures={data.figures as unknown as ReaderFigure[] | undefined} />
            : <p className="dv-loading-note">Preparing the English chapter…</p>)}
        {arabic && data.sections.map((section, position) => <section key={position} className="dv-print-sec">
            <h2>{dvNum(position + 1)}. {section.ar}</h2>
            {figuresAt(position).map((figure, figureIndex) => <figure className="dv-print-fig" key={figureIndex}>
                {figuresReady && (figureInline[figure.url]
                    ? <img className="dv-print-figure" src={figureInline[figure.url]} alt={figure.caption} />
                    /* A picture whose file carries no copy of its own is named, not left as a broken icon:
                       the reader is told where to see it instead of printing an empty frame. */
                    : <span className="dv-print-figure-missing">الصورة موجودة في صفحة الشابتر</span>)}
                <figcaption className="dv-print-cap">{figure.caption}</figcaption>
                <span className="dv-print-credit">{creditWithLicense(figure.credit, (figure as { license?: string }).license)}{(figure as { source_url?: string }).source_url ? ' · ' + (figure as { source_url?: string }).source_url : ''}</span>
                {((figure as { labels?: { ar: string; en: string }[] }).labels ?? []).length > 0 && <ul className="dv-print-labels">
                    {((figure as { labels?: { ar: string; en: string }[] }).labels ?? []).map((entry, labelIndex) => <li key={labelIndex}>{entry.ar}{entry.en ? <> — <span dir="ltr">{entry.en}</span></> : null}</li>)}
                </ul>}
                {(figure.key ?? []).length > 0 && <ol className="dv-print-keys">
                    {(figure.key ?? []).map((entry) => <li key={entry.n}>{dvNum(entry.n)} {entry.ar} — <span dir="ltr">{entry.en}</span></li>)}
                </ol>}
            </figure>)}
            <RichBody blocks={section.blocks} terms={data.terms} />
        </section>)}
        {(data.quiz?.length ?? 0) > 0 && <section className="dv-print-sec">
            <h2>{arabic ? 'أسئلة اختيار من متعدد' : 'Multiple choice'}</h2>
            {/* The student prints the chapter to practise, so the questions print and the answers
                wait at the end: an answer under its own question is a question he cannot test
                himself on. */}
            <ol className="dv-print-quiz">
                {(data.quiz ?? []).map((item, position) => <li key={position}>
                    <p className="dv-print-q" dir={arabic ? undefined : 'ltr'}>{arabic ? item.q : (item as { qEn?: string }).qEn || item.q}</p>
                    <ol className="dv-print-opts">{item.options.map((option, index) => <li key={index} dir={arabic ? undefined : 'ltr'}>{arabic ? option : ((item as { optionsEn?: string[] }).optionsEn?.[index] || option)}</li>)}</ol>
                </li>)}
            </ol>
        </section>}
        {(data.essays?.length ?? 0) > 0 && <section className="dv-print-sec">
            <h2>{arabic ? 'أسئلة مقالية' : 'Essay questions'}</h2>
            <ol className="dv-print-quiz">
                {(data.essays ?? []).map((essay, position) => <li key={position}>
                    <p className="dv-print-q" dir={arabic ? undefined : 'ltr'}>{arabic ? essay.q : (essay as { qEn?: string }).qEn || essay.q}</p>
                </li>)}
            </ol>
        </section>}
        {(data.terms?.length ?? 0) > 0 && <section className="dv-print-sec">
            <h2>{arabic ? 'المصطلحات' : 'Terms'}</h2>
            <ul className="dv-print-terms">{(data.terms ?? []).map((term, index) => <li key={index}>{arabic ? <><b>{term.ar}</b>{(term.aliases || []).length > 0 && <span className="dv-term-alias"> (ويُسمى كمان: {(term.aliases || []).join(' · ')})</span>}</> : <span dir="ltr">{term.en}</span>}</li>)}</ul>
        </section>}
        {/* A printed chapter keeps its sources in either language: a sheet without them is not
            a chapter he can hand in. */}
        {(data.sources?.length ?? 0) > 0 && <section className="dv-print-sec">
            <h2>{arabic ? 'المصادر' : 'Sources'}</h2>
            <ul className="dv-print-sources">{(data.sources ?? []).map((source, index) => <li key={index}>{source.title}{(source.url ?? '').trim() ? <> — <span dir="ltr">{source.url}</span></> : null}</li>)}</ul>
        </section>}
        {((data.quiz?.length ?? 0) > 0 || (data.essays?.length ?? 0) > 0) && <section className="dv-print-sec dv-print-answers">
            <h2>{arabic ? 'الإجابات' : 'Answers'}</h2>
            {(data.quiz?.length ?? 0) > 0 && <ol className="dv-print-answer-list">
                {(data.quiz ?? []).map((item, position) => <li key={position}>
                    <span className="dv-print-answer-right" dir={arabic ? undefined : 'ltr'}>{dvNum(position + 1)}. {arabic ? item.options[item.answer] : ((item as { optionsEn?: string[] }).optionsEn?.[item.answer] || item.options[item.answer])}</span>
                    {(arabic ? item.why : ((item as { whyEn?: string }).whyEn || item.why)) && <span className="dv-print-answer-why" dir={arabic ? undefined : 'ltr'}>{arabic ? item.why : ((item as { whyEn?: string }).whyEn || item.why)}</span>}
                </li>)}
            </ol>}
            {(data.essays?.length ?? 0) > 0 && <ol className="dv-print-answer-list">
                {(data.essays ?? []).map((essay, position) => <li key={position}>
                    <span className="dv-print-answer-right" dir={arabic ? undefined : 'ltr'}>{dvNum(position + 1)}. {arabic ? essay.q : (essay as { qEn?: string }).qEn || essay.q}</span>
                    <span className="dv-print-answer-why" dir={arabic ? undefined : 'ltr'}>{arabic ? essay.a : (essay as { aEn?: string }).aEn || essay.a}</span>
                </li>)}
            </ol>}
        </section>}
        <p className="dv-print-note">محتوى تعليمي، مش بديل عن المرجع الرسمي أو الاستشارة السريرية.</p>
    </div>;
}

const GUEST_USER: User = { name: 'زائر', email: '', faculty: '', year: '', governorate: '' };

/* The sandbox refuses localStorage, so the profile is kept by the File's own device-local store.
   Nothing goes in the address bar: no name, no email, no id in the link. */
const PROFILE_KEY = 'dentaverse-profile.v2';
const parseProfile = (raw: string): User | null => {
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw) as Partial<User>;
        return parsed && String(parsed.name ?? '').trim() ? (parsed as User) : null;
    } catch {
        return null;
    }
};

export /* ---- progress: the strip, the page, and the week's homework --------------------- */

/** The one line that answers «فين أنا؟» on every page. */
function ProgressStrip() {
    const progress = useChapterProgress();
    const counts = statusCounts(ALL_CHAPTER_IDS);
    const days = progress.streak;
    const white = { color: '#ffffff' };
    /* A streak is only shown once something is finished: opening a page is not a streak, and
       «ستريك 1 يوم» beside «0 من 103» is a small lie the reader catches immediately. */
    return <Link className="dv-strip" to="/progress" style={white}>
        <span className="dv-strip-main" style={white}>خلصت <b style={{ color: '#34dcff' }}>{dvNum(counts.finished)}</b> من {dvNum(counts.total)} شابتر</span>
        {counts.finished > 0 && days > 0 && <>
            <span className="dv-strip-dot" aria-hidden="true" style={white}>·</span>
            <span className="dv-strip-streak" style={white}>ستريك <b style={{ color: '#34dcff' }}>{dvNum(days)}</b> {days === 1 ? 'يوم' : 'أيام'}</span>
        </>}
    </Link>;
}

/** «كمّل من مكانك»: the chapter that was last open, or the first one when nothing is. */
function ContinueCard() {
    const progress = useChapterProgress();
    /* The suggestion changes on every visit and never points at a chapter that is already
       finished: the unfinished ones are walked in library order, one per visit, and when there
       are none left the card closes the library instead of offering a finished chapter. */
    const open = ALL_CHAPTERS.filter((item) => !progress.isDone(item.id));
    const visit = visitIndex();
    if (open.length === 0) {
        return <Link className="dv-continue-card" to="/progress">
            <span className="dv-continue-kicker">خلّصت المكتبة</span>
            <span className="dv-continue-h">كل الشابترات الـ{progress.counts(ALL_CHAPTER_IDS).total} خلصت</span>
            <span className="dv-continue-sub">افتح صفحة تقدّمك تراجع درجاتك وأيامك</span>
        </Link>;
    }
    const row = open[visit % open.length] ?? ALL_CHAPTERS[0];
    if (!row) return null;
    const fresh = progress.status(row.id) === 0;
    return <Link className="dv-continue-card" to={`/${row.subjectKey}/${row.id}`}>
        <span className="dv-continue-kicker">{fresh ? 'ابدأ من هنا' : 'كمّل من مكانك'}</span>
        <span className="dv-continue-h">{row.ar}</span>
        <span className="dv-continue-sub">{row.subjectEn} · {row.en}</span>
    </Link>;
}

const STATUS_LABEL: Record<ChapterStatus, string> = {
    0: 'لسه مفتحتهوش',
    1: 'بدأت فيه',
    2: 'خلصته',
    3: 'خلصته واختبرت نفسك',
};

function ProgressPage() {
    const progress = useChapterProgress();
    /* The weakness board reads the flashcard decks; they load with this page, not with the app. */
    const [decksReady, setDecksReady] = useState(() => decksNow().length > 0);
    useEffect(() => {
        if (decksReady) return undefined;
        let live = true;
        void loadDecks().then(() => { if (live) setDecksReady(true); }).catch(() => { if (live) setDecksReady(true); });
        return () => { live = false; };
    }, [decksReady]);
    const counts = statusCounts(ALL_CHAPTER_IDS);
    const code = useMemo(() => exportCode(), [counts.finished, counts.started, counts.tested]);
    const olderCopy = cameFromOlderCopy();
    const [importText, setImportText] = useState('');
    const [message, setMessage] = useState('');
    const [copied, setCopied] = useState(false);
    const [confirmReset, setConfirmReset] = useState(false);
    /* The kit's Link navigates from its own `to`, which is the one write path that works: this
       link rebuilds the page he is on with the record on the end of its address. */
    const here = useLocation();
    const addressHere = addressCode();
    const linkWithCode = addressHere ? pathWithCode(here?.pathname ?? '/progress', addressHere) : '';
    const days = progress.streak;

    /* The weakness board: what the chapter quiz, the exam papers and the flashcards each said
       about a chapter, added together. A chapter nobody has answered anything in is not weak,
       it is untouched, so it stays off this list. */
    const weak = useMemo(() => {
        const runs = examRuns();
        const cards = cardsState();
        const cardChapters = new Map<string, string[]>();
        allCards().forEach((card) => cardChapters.set(card.id, card.chapters));
        const acc = new Map<string, { ok: number; asked: number; cards: number; box: number }>();
        const cell = (id: string) => {
            const hit = acc.get(id);
            if (hit) return hit;
            const fresh = { ok: 0, asked: 0, cards: 0, box: 0 };
            acc.set(id, fresh);
            return fresh;
        };
        ALL_CHAPTERS.forEach((row) => {
            const record = recordOf(row.id);
            if (record && typeof record.ok === 'number' && typeof record.total === 'number' && record.total > 0) {
                const own = cell(row.id);
                own.ok += record.ok;
                own.asked += record.total;
            }
        });
        runs.forEach((run) => {
            Object.entries(run.ch ?? {}).forEach(([id, marks]) => {
                const own = cell(id);
                own.ok += marks[0];
                own.asked += marks[1];
            });
        });
        Object.entries(cards).forEach(([id, value]) => {
            (cardChapters.get(id) ?? []).forEach((chapterId) => {
                const own = cell(chapterId);
                own.cards += 1;
                own.box += boxOf(value);
            });
        });
        const rows: { id: string; subjectKey: string; label: string; pct: number; quizPct: number | null }[] = [];
        ALL_CHAPTERS.forEach((row) => {
            const own = acc.get(row.id);
            if (!own || (own.asked === 0 && own.cards === 0)) return;
            const quizPct = own.asked > 0 ? Math.round((own.ok * 100) / own.asked) : null;
            const cardPct = own.cards > 0 ? Math.round((own.box * 100) / (own.cards * 5)) : null;
            const pct = quizPct === null ? (cardPct ?? 0) : cardPct === null ? quizPct : Math.round((quizPct * 2 + cardPct) / 3);
            const subjectAr = subjectOf(row.subjectKey)?.subject.ar ?? row.subjectKey;
            rows.push({ id: row.id, subjectKey: row.subjectKey, label: `${subjectAr} ${row.id.split('-').pop() ?? ''}`, pct, quizPct });
        });
        /* A chapter the student is getting right does not belong on a list of what to revise. */
        return rows.filter((row) => row.pct < 80).sort((a, b) => a.pct - b.pct).slice(0, 12);
    }, [counts.finished, counts.tested, decksReady]);

    const bySubject = useMemo(() => {
        const map = new Map<string, { subjectEn: string; ids: string[] }>();
        ALL_CHAPTERS.forEach((row) => {
            const hit = map.get(row.subjectKey);
            if (hit) hit.ids.push(row.id);
            else map.set(row.subjectKey, { subjectEn: row.subjectEn, ids: [row.id] });
        });
        return [...map.entries()];
    }, []);

    const copy = async () => {
        /* The viewer's frame refuses the clipboard API, so the fallback selects the text and
           asks the document itself to copy it. */
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2500);
            return;
        } catch { /* fall through to the older path */ }
        const area = document.querySelector<HTMLTextAreaElement>('.dv-code');
        if (area) {
            area.focus();
            area.select();
            area.setSelectionRange(0, code.length);
            try {
                if (document.execCommand('copy')) {
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 2500);
                    return;
                }
            } catch { /* both paths refused */ }
        }
        setCopied(false);
        setMessage('المتصفح منع النسخ. الكود اتحدد لك — دوس Ctrl+C (أو مطوّل على الكود واختار نسخ).');
    };

    return <>
        <Header
            title="تقدّمي"
            fact={`${dvNum(counts.finished)} من ${dvNum(counts.total)} شابتر · ستريك ${dvNum(days)}`}
            intro="كل شابتر ليه أربع حالات. تقدّمك بيفضل معاك وإنت بتنقّل في الموقع، ولو هتقفل الصفحة أو تغيّر الجهاز احفظ كود التقدّم."
        />

        <Facts items={[
            { label: 'خلصته', value: plural(counts.done, 'شابتر واحد', 'شابترين', 'شباتر', 'شابتر') },
            { label: 'خلصته واختبرت', value: plural(counts.tested, 'شابتر واحد', 'شابترين', 'شباتر', 'شابتر') },
            { label: 'بدأت فيه', value: plural(counts.started, 'شابتر واحد', 'شابترين', 'شباتر', 'شابتر') },
            { label: 'الستريك', value: plural(days, 'يوم واحد', 'يومين', 'أيام', 'يوم') },
        ]} />

        <Group label="أنا ضعيف فين" heading>
            {weak.length === 0
                ? <Caption>مفيش شابتر محتاج مراجعة لحد دلوقتي. اللوحة بتتغذّى من كويزات الشباتر ومن الامتحانات ومن الكروت، وأول ما تظهر نتيجة ضعيفة هتلاقيها هنا بالاسم.</Caption>
                : <>
                    <div className="dv-list">
                        {weak.map((row) => <div className={`dv-sim-row${row.pct < 60 ? ' is-weak' : ''}`} key={row.id}>
                            <span className="dv-sim-row-h">{row.pct < 60 ? 'ضعيف في' : 'محتاج مراجعة في'} {row.label}</span>
                            <span className="dv-sim-row-t">{row.quizPct === null ? 'من الكروت' : <>دقّتك <bdi>{dvNum(row.quizPct)}</bdi>%</>}</span>
                            <Link className="dv-sim-row-l" to={`/${row.subjectKey}/${row.id}`}>الشابتر</Link>
                        </div>)}
                    </div>
                    <Caption>الترتيب من الأضعف: درجة كويز الشابتر ونتايج أسئلته في الامتحانات ومراتب كروته، مع بعض. الشابتر اللي لسه محدش جاوب فيه حاجة مش هنا.</Caption>
                </>}
        </Group>

        <Group label="حالات الشابتر" heading>
            <div className="dv-states">
                {([0, 1, 2, 3] as ChapterStatus[]).map((status) => <div className="dv-state-row" key={status}>
                    <span className={`dv-state-dot is-${status}`} aria-hidden="true" />
                    <span className="dv-state-label">{STATUS_LABEL[status]}</span>
                </div>)}
            </div>
            <Caption>الحالة بتتغيّر لوحدها: أول ما تفتح الشابتر يبقى «بدأت فيه»، ولما تأكد إنك خلصته يبقى «خلصته»، ولما تخلّص اختباره يبقى «خلصته واختبرت نفسك» مع درجة الاختبار.</Caption>
        </Group>

        <Group label="مادة مادة" heading>
            <div className="dv-list">
                {bySubject.map(([subjectKey, entry]) => {
                    const own = statusCounts(entry.ids);
                    const percent = own.total > 0 ? Math.round((own.finished / own.total) * 100) : 0;
                    return <div className="dv-prog-row" key={subjectKey}>
                        <div className="dv-prog-head">
                            <span className="dv-prog-name">{entry.subjectEn}</span>
                            <span className="dv-prog-count">{dvNum(own.finished)} من {dvNum(own.total)}</span>
                        </div>
                        <div className="dv-prog-bar"><span style={{ width: `${percent}%` }} /></div>
                    </div>;
                })}
            </div>
        </Group>

        {(() => {
            const exams = examScores();
            const keys = Object.keys(exams);
            const label = (key: string) => key === 'all' ? 'امتحان شامل · كل المواد' : (subjectOf(key)?.subject.en ?? key);
            return <Group label="درجات الامتحانات" heading>
                {keys.length === 0 ? <Caption>لسه مفيش امتحان مادة خلّصته. امتحان المادة من صفحة «الامتحان»، ودرجته بتتحفظ هنا.</Caption> : null}
                <div className="dv-list">
                    {keys.map((key) => <Item
                        key={key}
                        name={label(key)}
                        detail={`الدرجة ${dvNum(exams[key].ok)} من ${dvNum(exams[key].total)} · ${exams[key].at}`}
                        action={<Link className="file-button is-compact" data-variant="secondary" to={`/exam/${key}`}>امتحن تاني</Link>}
                    />)}
                </div>
            </Group>;
        })()}

        <Group label="درجات الاختبارات" heading>
            {(() => {
                const scored = ALL_CHAPTERS
                    .map((row) => ({ row, record: recordOf(row.id) }))
                    .filter((entry) => entry.record && typeof entry.record.ok === 'number' && typeof entry.record.total === 'number')
                    .sort((a, b) => (b.record!.at ?? '').localeCompare(a.record!.at ?? ''));
                if (scored.length === 0) return <Caption>لسه مفيش اختبار خلّصته. اختبار كل شابتر في آخر صفحته، ودرجته بتتحفظ هنا.</Caption>;
                return <div className="dv-list">
                    {scored.map(({ row, record }) => <Item
                        key={row.id}
                        name={row.en}
                        detail={`${row.subjectEn} · ${row.ar} · الدرجة ${dvNum(record!.ok ?? 0)} من ${dvNum(record!.total ?? 0)}`}
                        action={<Link className="file-button is-compact" data-variant="secondary" to={`/${row.subjectKey}/${row.id}`}>افتح</Link>}
                    />)}
                </div>;
            })()}
        </Group>

        <Group label="كود التقدّم" heading>
            <Paragraph>الكود ده فيه كل حالات الشباتر والدرجات وأيام المذاكرة. تقدّمك محفوظ على الجهاز ده، وبيرجع لوحده لما تفتح الصفحة تاني عليه. والكود علشان تنقله معاك لجهاز تاني: انسخه واحفظه، ولو غيّرت الجهاز الصقه في الخانة اللي تحته وترجع زي ما إنت.</Paragraph>
            {olderCopy && <Paragraph>الكود ده جاي من نسخة أقدم من المكتبة، فاتأكد إن الشباتر المعلّمة هي هي اللي إنت خلصتها.</Paragraph>}
            <textarea className="dv-code" dir="ltr" readOnly value={code} rows={4} onFocus={(event) => event.currentTarget.select()} />
            <div className="dv-done-row">
                <button type="button" className="dv-done-btn is-yes" onClick={copy}>{copied ? 'اتنسخ ✓' : 'انسخ الكود'}</button>
            </div>
            {linkWithCode && <div className="dv-link-code">
                <Link className="file-button is-compact" data-variant="primary" to={linkWithCode}>حدّث لينك تقدّمي</Link>
                <span className="dv-link-code-note">دوس هنا قبل ما تقفل، والعنوان اللي فوق هيبقى شايل تقدّمك: احفظه أو ابعته لنفسك، ولو رجعت له من أي جهاز هيلاقي اللي خلصته.</span>
            </div>}
        </Group>

        <Group label="استيراد كود" heading>
            <textarea
                className="dv-code"
                dir="ltr"
                rows={3}
                placeholder="DV3-..."
                value={importText}
                onChange={(event) => { setImportText(event.target.value); setMessage(''); }}
            />
            <div className="dv-done-row">
                <button type="button" className="dv-done-btn is-yes" onClick={() => {
                    const result = importCode(importText);
                    setMessage(result.message);
                    if (result.ok) setImportText('');
                }}>استورد</button>
                <button type="button" className="dv-done-btn is-no" onClick={() => { setImportText(''); setMessage(''); }}>امسح الخانة</button>
            </div>
            {message && <Caption>{message}</Caption>}
        </Group>

        <Group label="تصفير" heading>
            {confirmReset
                ? <>
                    <Paragraph>هيتمسح تقدّمك على الجهاز ده. لو عندك كود محفوظ، تقدر ترجّعه بعدين.</Paragraph>
                    <div className="dv-done-row">
                        <button type="button" className="dv-done-btn is-no" onClick={() => { resetProgress(); setConfirmReset(false); setMessage('اتصفّر التقدّم على الجهاز ده.'); }}>أيوه، صفّر</button>
                        <button type="button" className="dv-done-btn is-yes" onClick={() => setConfirmReset(false)}>لا، رجّعني</button>
                    </div>
                </>
                : <div className="dv-done-row">
                    <button type="button" className="dv-done-btn is-no" onClick={() => setConfirmReset(true)}>صفّر التقدّم</button>
                </div>}
        </Group>
    </>;
}

const timeLeftLine = (ms: number): string => {
    if (ms <= 0) return 'الوقت خلص';
    const totalMinutes = Math.floor(ms / 60000);
    const days = Math.floor(totalMinutes / 1440);
    const hours = Math.floor((totalMinutes % 1440) / 60);
    const minutes = totalMinutes % 60;
    if (days > 0) return `${dvNum(days)} ${days === 1 ? 'يوم' : 'أيام'} و${dvNum(hours)} ساعة`;
    if (hours > 0) return `${dvNum(hours)} ساعة و${dvNum(minutes)} دقيقة`;
    return `${dvNum(minutes)} دقيقة`;
};

function HomeworkPage() {
    const homework = useMemo(() => homeworkFor(), []);
    const [answers, setAnswers] = useState<number[]>(() => homework.questions.map(() => -1));
    const [submitted, setSubmitted] = useState(false);
    const [left, setLeft] = useState(() => homework.endsAt.getTime() - Date.now());
    const savedScore = homeworkScore(homework.week);

    useEffect(() => {
        const timer = window.setInterval(() => setLeft(homework.endsAt.getTime() - Date.now()), 30000);
        return () => window.clearInterval(timer);
    }, [homework.endsAt]);

    const answered = answers.filter((answer) => answer >= 0).length;
    const score = answers.reduce((total, answer, position) => total + (answer === homework.questions[position]?.answer ? 1 : 0), 0);
    const allAnswered = answered === homework.questions.length;

    const submit = () => {
        if (!allAnswered) return;
        setHomeworkScore(homework.week, score, homework.questions.length);
        setSubmitted(true);
    };

    return <>
        <Header
            title="واجب الأسبوع"
            fact={`${plural(homework.chapters.length, 'شابتر واحد', 'شابترين', 'شباتر', 'شابتر')} · ${questionsLine(homework.questions.length)}`}
            intro="كل أسبوع 3 شباتر و15 سؤال من بنك الأسئلة. الواجب ثابت طول الأسبوع، وبيتغيّر يوم السبت."
        />

        <Callout title="فاضل من الأسبوع" tone="info">
            <Paragraph>{timeLeftLine(left)} · الواجب الجديد يوم السبت.</Paragraph>
        </Callout>

        {savedScore && !submitted && <Callout title="سجلت الواجب ده قبل كده" tone="info">
            <Paragraph>درجتك {dvNum(savedScore.ok)} من {dvNum(savedScore.total)}. تقدر تحله تاني، والدرجة الأخيرة هي اللي بتتحفظ.</Paragraph>
        </Callout>}

        <Group label="شباتر الواجب" heading>
            <div className="dv-list">
                {homework.chapters.map((chapter) => <Item
                    key={chapter.id}
                    name={chapter.en}
                    detail={`${chapter.subjectEn} · ${chapter.ar}`}
                    action={<Link className="file-button is-compact" data-variant="secondary" to={`/${chapter.subjectKey}/${chapter.id}`}>افتح الشرح</Link>}
                />)}
            </div>
        </Group>

        <Group label="الأسئلة" heading>
            {submitted
                ? <div className="dv-quiz-score">
                    <span className="dv-quiz-score-n">{dvNum(score)} من {dvNum(homework.questions.length)}</span>
                    <span className="dv-quiz-score-s">الواجب اتسجل. راجع اللي غلط تحت.</span>
                </div>
                : <Caption>جاوب الـ{dvNum(homework.questions.length)} سؤال، والتصحيح لما تخلص كلهم. جاوبت {dvNum(answered)} لحد دلوقتي.</Caption>}

            <div className="dv-mcq">
                {homework.questions.map((question, questionIndex) => {
                    const chosen = answers[questionIndex];
                    return <div className="dv-mcq-item" key={`${question.chapterId}-${questionIndex}`}>
                        <p className="dv-mcq-q">
                            <span className="dv-mcq-n">{dvNum(questionIndex + 1)}</span>
                            {question.q}
                            <span className="dv-mcq-src">{question.chapterEn}</span>
                        </p>
                        <div className="dv-mcq-opts">
                            {question.options.map((option, optionIndex) => {
                                const state = !submitted || chosen === undefined
                                    ? chosen === optionIndex ? ' is-picked' : ''
                                    : optionIndex === question.answer ? ' is-right' : optionIndex === chosen ? ' is-wrong' : '';
                                return <button
                                    key={optionIndex}
                                    type="button"
                                    className={`dv-mcq-opt${state}`}
                                    onClick={() => {
                                        if (submitted) return;
                                        setAnswers((value) => {
                                            const next = value.slice();
                                            next[questionIndex] = optionIndex;
                                            return next;
                                        });
                                    }}
                                >{option}</button>;
                            })}
                        </div>
                        {submitted && <p className="dv-mcq-why">{question.why}</p>}
                    </div>;
                })}
            </div>

            {!submitted
                ? <div className="dv-done-row">
                    <button type="button" className="dv-done-btn is-yes" onClick={submit} disabled={!allAnswered}>
                        {allAnswered ? 'صحّح الواجب' : `فاضل ${dvNum(homework.questions.length - answered)} سؤال`}
                    </button>
                </div>
                : <div className="dv-done-row">
                    <button type="button" className="dv-done-btn is-no" onClick={() => { setAnswers(homework.questions.map(() => -1)); setSubmitted(false); }}>حلّه تاني</button>
                    <Link className="file-button is-compact" data-variant="secondary" to="/progress">شوف تقدّمي</Link>
                </div>}
        </Group>
    </>;
}

/* The only copy of the record that survives a reload. The frame refuses device storage and the
   host rebuilds the frame address on every load, so the page's own address-bar payload is gone
   the moment the visitor reloads; the viewer's local state is kept per viewer and File, across
   revisions, and comes back on the next load. Two values, because one is capped at 16 KiB and
   the answers alone can approach that on a finished library. */
const PROGRESS_CORE_KEY = 'dentaverse-progress.core.v1';
const PROGRESS_ANSWERS_KEY = 'dentaverse-progress.answers.v1';

function ProgressBridge() {
    const [core, setCore, coreSaved] = useLocalState(PROGRESS_CORE_KEY, '');
    const [answers, setAnswers, answersSaved] = useLocalState(PROGRESS_ANSWERS_KEY, '');
    const ready = coreSaved.ready && answersSaved.ready;
    const hydrated = useRef(false);

    useEffect(() => {
        if (!ready || hydrated.current) return;
        hydrated.current = true;
        mergeStoredHalves(core, answers);
    }, [ready, core, answers]);

    useEffect(() => {
        if (!ready) return undefined;
        return subscribeProgress(() => {
            const halves = storedHalves();
            setCore(halves.core);
            setAnswers(halves.answers);
        });
    }, [ready]);

    return null;
}


/* Every subject's text and its figures arrive together when that subject is opened. These two
   hooks are what the pages wait on, and each page waits for exactly what it reads: a chapter for
   its own subject, and the pages that read across the library for all of it. A page that renders
   from an empty map would answer «not found» about a chapter that exists, which is worse than a
   second of waiting. */
function useSubjectContent(subjectKey: string): boolean {
    const [ready, setReady] = useState(() => Boolean(allChapterMaps[subjectKey]));
    useEffect(() => {
        let live = true;
        if (allChapterMaps[subjectKey]) { setReady(true); return () => { live = false; }; }
        setReady(false);
        loadSubject(subjectKey).then(() => { if (live) setReady(true); }).catch(() => { if (live) setReady(true); });
        return () => { live = false; };
    }, [subjectKey]);
    return ready;
}

/* A chapter route waits for its own chapter only: its Arabic text and its English mirror, in
   parallel, plus its figure file (the reader asks for that separately). */
function useChapterReady(subjectKey: string, chapterId: string, withEnglish = true): { state: 'ready' | 'loading' | 'failed'; retry: () => void } {
    const [state, setState] = useState<'ready' | 'loading' | 'failed'>(() => (allChapterMaps[subjectKey]?.[chapterId] ? 'ready' : 'loading'));
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        let live = true;
        if (allChapterMaps[subjectKey]?.[chapterId]) { setState('ready'); return () => { live = false; }; }
        setState('loading');
        /* A chapter that will not come is not a chapter that does not exist: offline, on a flaky
           connection, or with the host down, the page says so and offers the retry instead of
           claiming the library never had this chapter. */
        Promise.all(withEnglish
            ? [loadChapterText(subjectKey, chapterId), loadEnglishChapter(subjectKey, chapterId)]
            : [loadChapterText(subjectKey, chapterId)])
            .then(() => { if (live) setState('ready'); })
            .catch(() => { if (live) setState('failed'); });
        return () => { live = false; };
    }, [subjectKey, chapterId, attempt, withEnglish]);
    /* The card's retry asks for the same chapter again in place. The loader already made one
       second attempt of its own; this is the reader's own, for when the connection came back. */
    return { state, retry: () => setAttempt((value) => value + 1) };
}

function useWholeLibrary(): boolean {
    const [ready, setReady] = useState(() => allLoaded());
    useEffect(() => {
        let live = true;
        if (allLoaded()) { setReady(true); return () => { live = false; }; }
        setReady(false);
        loadAll().then(() => { if (live) setReady(true); }).catch(() => { if (live) setReady(true); });
        return () => { live = false; };
    }, []);
    return ready;
}

function ContentLoading() {
    return <p className="dv-loading-note">بيجهّز المحتوى…</p>;
}

/** A route that needs one subject waits for it; a route that reads the whole library waits for
    all of it. The children are elements, so nothing inside them runs a hook before it is ready. */
function WaitsForSubject({ subjectKey, children }: { subjectKey: string; children: React.ReactNode }) {
    const ready = useSubjectContent(subjectKey);
    return <>{ready ? children : <ContentLoading />}</>;
}

function WaitsForChapter({ subjectKey, chapterId, children, withEnglish = true }: { subjectKey: string; chapterId: string; children: React.ReactNode; withEnglish?: boolean }) {
    const { state, retry } = useChapterReady(subjectKey, chapterId, withEnglish);
    if (state === 'ready') return <>{children}</>;
    if (state === 'loading') return <ContentLoading />;
    /* A chapter whose file did not arrive is not a chapter that does not exist: the card says so
       and offers the retry, and the retry asks again rather than reloading the whole page. */
    return <section className="dv-day" dir="rtl">
        <span className="dv-day-kicker">الشابتر مش جاهز</span>
        <h2 className="dv-day-h">الشابتر ده ما وصلش كامل</h2>
        <p className="dv-day-t">النت واقف أو التحميل اتقطع، والشابتر ده ما نزّلش. جرّب تاني — لو النت رجع هيفتح، والشباتر اللي فتحتها قبل كده شغالة من غير نت.</p>
        <div className="dv-day-actions">
            <button type="button" className="dv-day-btn" onClick={retry}>جرّب تاني</button>
            <Link className="dv-day-btn is-ghost" to="/">الرئيسية</Link>
        </div>
    </section>;
}

function WaitsForLibrary({ children }: { children: React.ReactNode }) {
    const ready = useWholeLibrary();
    return <>{ready ? children : <ContentLoading />}</>;
}

/* The old «quality» address keeps working, but it no longer serves a second copy of the pages:
   it replaces the address with the subject's real one, carrying the rest of the path with it. */
function QualityAlias() {
    const navigate = useNavigate();
    const { pathname, search, hash } = useLocation();
    const target = pathname.replace(/\/quality(?=\/|$)/, '/quality-in-dentistry') + search + hash;
    useEffect(() => { navigate(target, { replace: true }); }, [target]);
    return null;
}

/* The kit's Routes draws the route it is handed; handing it the route without the address code
   is what lets every page keep matching while the address carries the record. */
const RoutesAt = Routes as unknown as React.ComponentType<{ children?: React.ReactNode; location?: unknown }>;

export function App() {
    const canStore = storageAvailable();
    /* The footer and the closing block sit below the page, so when the page's own content grows
       after the first paint - a loading line replaced by a chapter, a lazy table arriving - they
       move down with it. Measured on /anatomy/anatomy-ch01 that was 83 percent of the page's
       layout shift. They are not rendered until the page has nothing left that says it is still
       loading, so they appear once, at the bottom, where nothing moves them. The timer is the
       fallback for a page whose loading line never goes away. */
    const [settled, setSettled] = useState(false);
    useEffect(() => {
        let alive = true;
        const started = Date.now();
        const step = () => {
            if (!alive) return;
            if (!document.querySelector('.dv-loading-note') || Date.now() - started > 3000) { setSettled(true); return; }
            window.requestAnimationFrame(step);
        };
        step();
        return () => { alive = false; };
    }, []);
    /* The address carries the record. The host keeps the app's route in the page's own address
       and hands it back on the next load, so the last segment of the route is a short code of
       what is marked done, and every page is matched against the route without that segment. */
    const location = useLocation();
    const navigate = useNavigate();
    const routePath = location?.pathname ?? '/';
    const routeCode = codeInPath(routePath) || codeInQuery(window.location.search);
    const baseRoute = pathWithoutCode(routePath);
    /* The tab says where the reader is: every route change, forward or back, sets the title a
       full load of that address would have set. Without this it stayed on whatever the last
       page load wrote, so a reader on /cards still saw the title of the page they came from. */
    useEffect(() => { document.title = titleForPath(baseRoute); }, [baseRoute]);
    useEffect(() => { if (routeCode) applyAddressCode(routeCode); }, [routeCode]);
    /* Storage is refused inside the viewer's frame, so after every render the record is
       mirrored back into the address bar, which is what a reload can read. */
    useEffect(() => { keepProgressInUrl(); });

    /* After an update the page comes back on the same chapter and the same place, not at the top. */
    useEffect(() => {
        try {
            const raw = sessionStorage.getItem(RESUME_KEY);
            if (!raw) return;
            sessionStorage.removeItem(RESUME_KEY);
            const saved = JSON.parse(raw) as { path?: string; y?: number };
            if (!saved?.path || saved.path !== window.location.pathname + window.location.search) return;
            const y = Number(saved.y) || 0;
            if (y > 0) window.setTimeout(() => window.scrollTo(0, y), 80);
        } catch { /* nothing to restore */ }
    }, []);

    /* Search reads the chapter bodies; warming them while the page is idle keeps the first
       search instant instead of freezing it for a second. */
    useEffect(() => {
        const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number }).requestIdleCallback;
        if (typeof idle === 'function') { idle(() => warmSearchBodies(), { timeout: 4000 }); return; }
        const timer = window.setTimeout(() => warmSearchBodies(), 2500);
        return () => window.clearTimeout(timer);
    }, []);

    /* A link click is a fresh load of the whole page, so whatever is not in the address is gone by
       the time the next page draws. This writes the record onto the link's address, which is as far
       as the kit allows: its Link navigates from its own `to` and ignores this href, so the code
       reaches the address only when a plain link is followed. Reading a code back works today; the
       write path needs a navigation hook the kit does not hand the page, and a click interceptor
       that cancels the kit's own navigation is not worth a library whose links stop working. */
    useEffect(() => {
        const onLink = (event: MouseEvent) => {
            const target = event.target as HTMLElement | null;
            const anchor = target && typeof target.closest === 'function' ? (target.closest('a[href]') as HTMLAnchorElement | null) : null;
            if (!anchor) return;
            const raw = anchor.getAttribute('href') ?? '';
            if (!raw.startsWith('/') || raw.startsWith('//')) return;
            /* A print address prints one chapter and nothing else; a code on its end would be read
               as part of the address it has to match. */
            if (raw.startsWith('/print/')) return;
            const code = addressCode();
            if (!code) return;
            try {
                const url = new URL(anchor.href, window.location.href);
                const next = pathWithCode(url.pathname, code);
                if (url.pathname === next) return;
                /* the code is already in `next`; carrying the old query forward would add a second c= */
                url.searchParams.delete('c');
                const rest = url.searchParams.toString();
                anchor.setAttribute('href', next + (rest ? '&' + rest : '') + url.hash);
            } catch {
                /* leave the link alone */
            }
        };
        document.addEventListener('click', onLink, true);
        return () => document.removeEventListener('click', onLink, true);
    }, []);
    /* Privacy hotfix: the profile hook is gone. Nothing mounts a host-backed profile store, so
       nothing can read or overwrite an existing one. */
    /* A reader with no name yet is still a reader: the record is kept under the guest name
       until they choose one, so a chapter opened from a link still counts on the progress page. */
    /* The bank is where a student practises: a signup card under the answers turns a
       practice page into a pitch, so it does not render there at all. */
    /* The library routes on the hash (`#%2Fhistology%2Fbank`), not the pathname, so the route is
       read from there. The bank and the quiz are where a student practises, and a signup card under
       the answers turns practice into a pitch: it does not render on either. */
    const [user, setUser] = useState<User | null>(null);

    /* The entry record, in the viewer's own store: the same one the chapter progress uses, kept per
       viewer and File and carried across revisions. The viewer refuses device storage outright, so
       this is the only place a returning reader can be recognised without a word in the address. */
    const [entryRaw, setEntryRaw, entrySaved] = useLocalState(ENTRY_KEY, '');
    const [entry, setEntry] = useState<User | null>(null);
    /* A reader who wants to see the library before he hands over his details: the same pages, as a
       guest, with nothing written to anyone's progress. */
    /* A preview that lived only in memory ended the moment the reader tapped a link, because the
       library routes on the hash and every link is a fresh document: he was back in front of the
       form mid-chapter. The lease is kept for the visit. */
    const [preview, setPreviewState] = useState(() => {
        try { return window.sessionStorage.getItem('dv-preview') === '1'; } catch { return false; }
    });
    const setPreview = (value: boolean) => {
        setPreviewState(value);
        try {
            if (value) window.sessionStorage.setItem('dv-preview', '1');
            else window.sessionStorage.removeItem('dv-preview');
        } catch { /* a frame that refuses storage keeps the in-memory value */ }
    };
    const [entryChecked, setEntryChecked] = useState(false);
    const [welcomed, setWelcomed] = useState(false);
    /* The stored value can arrive a moment after the store reports ready, so this reads it on every
       change instead of once: a first read of an empty value must not lock the gate open for the
       rest of the visit, which is what made the form come back after a reload. */
    useEffect(() => {
        if (!entrySaved.ready) return;
        const stored = parseEntry(entryRaw) ?? readEntryLocal();
        setEntryChecked(true);
        if (stored) {
            setEntry(stored);
            setUser(stored);
            if (!entryRaw) setEntryRaw(serialiseEntry(stored));
        } else if (readGateSkipped()) {
            /* this device already answered the form with «دخول من غير بيانات» */
            setEntry(GUEST_USER);
        }
    }, [entrySaved.ready, entryRaw]);
    /* A viewer with no store at all is not left waiting on a state that will not come: the gate
       draws, the form is filled, and the welcome says the device refused to keep it. */
    useEffect(() => {
        if (entryChecked || entrySaved.ready) return undefined;
        const timer = window.setTimeout(() => setEntryChecked(true), 1500);
        return () => window.clearTimeout(timer);
    }, [entryChecked, entrySaved.ready]);
    /* Privacy hotfix: the greeting starts blank. An old on-device record or an old host profile is
       not displayed and not read into the greeting, and nothing is deleted; a name shows only
       when it is typed in this visit. */

    /* Strip the legacy name-bearing parameter from the address without touching the route or the
       progress code: every other parameter (including a preview lease) is kept as it was. */
    useEffect(() => {
        try {
            const url = new URL(window.location.href);
            if (!url.searchParams.get('u')) return;
            url.searchParams.delete('u');
            window.history.replaceState(window.history.state, '', url.toString());
        } catch { /* nothing to sanitise */ }
    }, []);

    /* The viewer keeps the profile for this viewer and File. It arrives a moment after the
       first render, so the login gate waits for it instead of flashing the entry screen at a
       visitor who is already signed in. A viewer with no bridge at all is let through after a
       short wait, so a static render never hangs on a state that will not come. */
    /* There is no host profile to wait for any more, so the gate renders at once. */
    const [profileChecked, setProfileChecked] = useState(true);

    /* The stored profile can land after the gate has already shown the form, so it is watched
       until a visitor exists: whoever it names is signed straight in, form and all. */
    /* Privacy hotfix: an old host profile is not hydrated. Nothing that was stored by the host
       before this release signs anybody in, and the greeting never switches the progress user. */

    /* Hooks stay above the login gate: an early return must never change the hook order. */
    /* keepProfile is deliberately not called: it used to put the name back into the address. */
    useEffect(() => { setProgressUser((user ?? entry)?.name ?? GUEST_USER.name); }, [user, entry]);

    /* Reading never waits for a name. A shared chapter link, a bookmark or a reload opens the
       chapter itself; the name is asked for in a card on the page, because a student who
       follows a link from a colleague should not land on a form. */
    if (!profileChecked) return <FileCard lang="ar" dir="rtl">
        <ProgressBridge />
        <p className="dv-guest-note">لحظة…</p>
    </FileCard>;


    /* The gate stands in front of every route, the print views included: a page that skips the form
       is the first thing anyone technical would find. Nothing here is authentication: it collects
       five fields once, and it never blocks a reader whose device cannot keep them. */
    /* The form stands at the entry point only. Nothing on this host keeps a value past a page load,
       so a gate on every route would ask the same student five questions per chapter; the landing
       route is where a first-time visitor meets it, and the library itself stays open. */
    /* The form is the front door: a first-time visitor on this device meets it alone, before the
       library, whatever route they asked for. The address is untouched, so a shared chapter link
       still opens that chapter once the name is in. A returning visitor never sees it again. */
    if (!entryChecked) return <FileCard lang="ar" dir="rtl">
        <ProgressBridge />
        <p className="dv-guest-note">لحظة…</p>
    </FileCard>;

    /* A link a colleague sends must open what it points at. A chapter, a book or a glossary that
       arrives from outside opens in preview with no form in the way; the form is asked for once the
       reader has opened more than three chapters in this visit, or when he saves progress. */
    const deepLink = /^\/sample(\/|$)/.test(baseRoute)
        || /^\/rescue(\/|$)/.test(baseRoute)
        || /^\/(books|print\/)/.test(baseRoute)
        || /^\/[a-z-]+\/(glossary|night|bank)/.test(baseRoute)
        || /^\/[a-z-]+\/[a-z0-9-]*ch\d+/.test(baseRoute);
    /* Only a chapter counts against the free allowance, and only a chapter can carry the form: the
       home page, the cards, the exam, the rescue sheet and the book shelf are the way into the
       library and stay open to anyone. Counting every route was what let four chapter visits put
       the form in front of the whole site. */
    const chapterRoute = /^\/[a-z-]+\/[a-z0-9-]*ch\d+/.test(baseRoute)
        || /^\/print\/[a-z-]+\/[a-z0-9-]*ch\d+/.test(baseRoute);
    if (deepLink && !entry) {
        try {
            const seen: string[] = JSON.parse(window.sessionStorage.getItem('dv-visits') || '[]');
            if (!seen.includes(baseRoute)) {
                seen.push(baseRoute);
                window.sessionStorage.setItem('dv-visits', JSON.stringify(seen.slice(-9)));
            }
        } catch { /* a frame that refuses storage still reads */ }
    }
    const visits = (() => {
        try { return (JSON.parse(window.sessionStorage.getItem('dv-visits') || '[]') as string[]).length; }
        catch { return 0; }
    })();
    /* «سجّل عشان يتحفظ» is a request the reader made, and the form must not come back at him on
       the next page he opens. The flag says exactly that; a shortcut used to write numbers into
       the visit counter instead, which was a different thing wearing the same effect. */
    const gateAck = (() => {
        try { return window.localStorage.getItem('dv-gate-ack') === '1'; }
        catch { return false; }
    })();

    /* A visitor reads three chapters whole. The fourth asks for the form, on that chapter and on
       the chapters after it; nothing else on the site is closed to him. */
    const FREE_CHAPTERS = 3;
    /* The form used to replace the chapter once a visitor had read three: a reader in the middle of
       a section got 219 characters of "إنت مين؟" instead of the page. The owner's instruction is
       that nothing is required to read, so it is a line at the top of the chapter that can be
       dismissed for the session, and the chapter below it is never touched. */
    const lineOff = (() => {
        try { return window.sessionStorage.getItem('dv-gate-line-off') === '1'; }
        catch { return false; }
    })();
    const showSignupLine = !entry && !preview && !gateAck && chapterRoute && visits > FREE_CHAPTERS && !lineOff;
    /* The form is still there, but only when the reader asks for it: the line links here. */
    const gateWanted = (() => { try { return /[?&]signup=1/.test(window.location.search); } catch { return false; } })();
    if (gateWanted && !entry) return <FileCard lang="ar" dir="rtl">
        <ProgressBridge />
        <div className="dv-signup-gate" id="dv-signup">
            <LoginScreen compact reason={chapterRoute ? 'قرأت ٣ شباتر كاملة كزائر. سجّل بياناتك عشان تكمّل باقي المكتبة، وتقدّمك يتحفظ على جهازك.' : undefined} onPreview={() => {
                /* The button promises a chapter, so it opens one: the first anatomy chapter, in
                   preview, with nothing written to anyone's record. */
                setPreview(true);
                navigate('/anatomy/anatomy-ch01');
            }} onDone={(next) => {
                /* A reader who corrected his name (a typo, or the Arabic spelling of it) used to
                   find his progress gone: the record is kept per name, and the new name started
                   from an empty one. The edit form leaves the name it opened with, so the old
                   record is carried over here before the new one is written. */
                try {
                    const before = JSON.parse(window.localStorage.getItem('dv-edit-prefill') || 'null');
                    if (before && before.name && next.name && before.name.trim().toLowerCase() !== next.name.trim().toLowerCase()) {
                        const oldKey = `dentaverse-progress.v3:${before.name.trim().toLowerCase()}`;
                        const newKey = `dentaverse-progress.v3:${next.name.trim().toLowerCase()}`;
                        const carried = window.localStorage.getItem(oldKey);
                        if (carried) {
                            const there = window.localStorage.getItem(newKey);
                            if (!there) window.localStorage.setItem(newKey, carried);
                            else {
                                try {
                                    const from = JSON.parse(carried);
                                    const to = JSON.parse(there);
                                    to.chapters = { ...(from.chapters || {}), ...(to.chapters || {}) };
                                    to.days = [...new Set([...(from.days || []), ...(to.days || [])])];
                                    window.localStorage.setItem(newKey, JSON.stringify(to));
                                } catch { /* an unreadable record is not worth losing the entry over */ }
                            }
                        }
                    }
                    window.localStorage.removeItem('dv-edit-prefill');
                } catch { /* storage refused: the entry still opens */ }
                setEntry(next);
                setUser(next);
                setEntryRaw(serialiseEntry(next));
                if (next.name.trim()) {
                    writeEntryLocal(next);
                    /* The name goes to the registration row and nowhere else: the visit log records
                       pages, not people. */
                } else writeGateSkipped();
            }} />
        </div>
    </FileCard>;

    const viewer: User = user ?? GUEST_USER;

    return <FileCard lang="ar" dir="rtl">
        <ProgressBridge />
        <LiveUpdate />
        <ChunkGuard />
        <RefreshButton />
        <PageH1 route={baseRoute} />
        {showSignupLine && <div className="dv-signup-line">
            <span>قرأت ٣ شباتر كاملة كزائر. بياناتك بتخلّي تقدّمك يتحفظ على الجهاز.</span>
            <a href="?signup=1">سجّل بياناتك</a>
            <button type="button" onClick={(event) => {
                try { window.sessionStorage.setItem('dv-gate-line-off', '1'); } catch { /* a frame that refuses storage keeps the line */ }
                const box = event.currentTarget.parentElement as HTMLElement | null;
                if (box) box.style.display = 'none';
            }}>مش دلوقتي</button>
        </div>}
        {!entry && (preview || deepLink) && <div className="dv-preview-bar">
            <span>معاينة من غير تسجيل — تقدّمك مش هيتحفظ.</span>
            <button type="button" onClick={() => {
                try { window.localStorage.setItem('dv-gate-ack', '1'); } catch { /* storage refused: the form comes back next visit */ }
                setPreview(false);
            }}>سجّل عشان يتحفظ</button>
        </div>}
        <Brand
            onEditProfile={() => {
                /* Editing the profile is not the same as handing the device over, and the two sat
                   behind one button: a reader who only wanted to fix a letter lost the greeting and
                   had to type everything again. The question says which of the two he is doing,
                   and a «no» changes nothing. */
                if (!window.confirm('هتعدّل بياناتك؟ تقدّمك محفوظ ومش هيتصفّر، وبياناتك الحالية هتظهر في النموذج. لو غيّرت اسمك هننقل تقدّمك للاسم الجديد.')) return;
                try { window.localStorage.setItem('dv-edit-prefill', JSON.stringify({ ...(entry || {}), _at: Date.now() })); } catch { /* storage refused */ }
                /* Handing the device to a second student: the entry record, the guest flag, the
                   visitor name and the progress scope all go, and the page reloads on the front
                   door. Without the reload the first student's progress stayed in memory under the
                   second student's name, so the handover showed his chapters as the new one's. */
                clearUser();
                clearEntryLocal();
                clearGateSkipped();
                try { window.localStorage.removeItem('dv-visitor-name'); } catch { /* nothing to clear */ }
                setProgressUser('');
                setUser(null);
                setEntry(null);
                setWelcomed(false);
                setEntryRaw('');
                try { window.location.replace('/'); } catch { /* a frame that refuses the address keeps the screen */ }
            }}
            onSignup={entry || /\/(bank|exam|quiz)/.test(baseRoute) ? undefined : () => {
                /* The card sits at the end of the page; this jumps to it without touching the
                   hash, which the router owns. */
                const card = document.getElementById('dv-signup');
                if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
        />
        {/* The greeting stands at the top of the home screen only, above the cards and the hero:
            one line, the name as it was typed, and nothing at all for a guest. */}
        {baseRoute === '/' && !isGuestName(entry?.name) && <p className="dv-greeting">مرحبا <b>{(entry?.name ?? '').trim()}</b></p>}
        {/* The strip sits under the subject cards on the home page, where the reference puts it,
            and stays at the top everywhere else. */}
        {baseRoute !== '/' && !baseRoute.startsWith('/c/') && <ProgressStrip />}
        {/* The «ابدأ من هنا» card used to sit here, above the tab bar, where it took the top of
            the first screen on a phone. It is the same card, drawn inside the home page under the
            subject rail: the landing leads with the promise and one button, and a new reader still
            gets a chapter picked for him one short scroll down. */}
        <TabBar route={baseRoute} />
        <RoutesAt location={{ ...location, pathname: baseRoute }}>
            <Route path="/" element={<Home user={viewer} canStore={canStore} />} />
            {/* The library's front door with the record on the end of its address. */}
            <Route path="/c/*" element={<Home user={viewer} canStore={canStore} />} />
            <Route path="/books/*" element={<Books />} />
            <Route path="/about/*" element={<About />} />
            <Route path="/sources/*" element={<SourcesPage />} />
            <Route path="/tools/gpa/*" element={<GpaPage />} />
            <Route path="/tools/teeth/*" element={<TeethPage />} />
            <Route path="/tools/anaesthesia/*" element={<AnaesthesiaPage />} />
            <Route path="/tools/pomodoro/*" element={<PomodoroPage />} />
            <Route path="/tools/word/*" element={<WordPage />} />
            <Route path="/tools/instruments/*" element={<InstrumentsPage />} />
            <Route path="/tools/equipment/*" element={<EquipmentGuide />} />
            <Route path="/rescue/*" element={<RescueMe />} />
            <Route path="/tools/measurements/*" element={<MeasurementsPage />} />
            <Route path="/exam/*" element={<WaitsForLibrary><Exam /></WaitsForLibrary>} />
            <Route path="/exam/all/*" element={<WaitsForLibrary><Exam preset="all" /></WaitsForLibrary>} />
            <Route path="/exam/papers/*" element={<WaitsForLibrary><ExamPapers /></WaitsForLibrary>} />
            {Object.keys(subjectChapterLists).map((key) => <Route key={`exam-${key}`} path={`/exam/${key}/*`} element={<WaitsForSubject subjectKey={key}><Exam preset={key} /></WaitsForSubject>} />)}
            {/* The cards page reads the glossaries, not the chapter text: waiting for the whole
                library here made it download every subject before showing a single card. */}
            <Route path="/cards/*" element={<Cards />} />
            {/* The cards page was linked as /flashcards before it moved: an old address follows it. */}
            <Route path="/flashcards/*" element={<RedirectTo to="/cards" />} />
            <Route path="/flashcard/*" element={<RedirectTo to="/cards" />} />
            {Object.keys(subjectChapterLists).map((key) => <Route key={`cards-${key}`} path={`/cards/${key}/*`} element={<Cards preset={key} />} />)}
            <Route path="/today/*" element={<WaitsForLibrary><Plan /></WaitsForLibrary>} />
            <Route path="/glossary/*" element={<GlossaryHub />} />
            <Route path="/grades/*" element={<Grades />} />
            <Route path="/histology/*" element={<Histology />} />
            <Route path="/histology/night/*" element={<NightSheets />} />
            <Route path="/histology/bank/*" element={<QuestionBank />} />
            <Route path="/histology/glossary/*" element={<Glossary />} />
            <Route path="/anatomy/*" element={<Anatomy />} />
            <Route path="/anatomy/night/*" element={<NightSheets source="anatomy" subjectAr="أناتومي" />} />
            <Route path="/anatomy/bank/*" element={<QuestionBank source="anatomy" subjectAr="أناتومي" />} />
            <Route path="/anatomy/glossary/*" element={<Glossary source="anatomy" subjectAr="أناتومي" />} />
            <Route path="/biology/*" element={<Biology />} />
            <Route path="/hospital-management/*" element={<HospitalManagement />} />
            <Route path="/physiology/*" element={<Physiology />} />
            <Route path="/physiology/night/*" element={<NightSheets source="physiology" subjectAr="فسيولوجي" />} />
            <Route path="/biology/night/*" element={<NightSheets source="biology" subjectAr="بيولوجي" />} />
            <Route path="/biology/bank/*" element={<QuestionBank source="biology" subjectAr="بيولوجي" />} />
            <Route path="/physiology/bank/*" element={<QuestionBank source="physiology" subjectAr="فسيولوجي" />} />
            <Route path="/biochemistry/night/*" element={<NightSheets source="biochemistry" subjectAr="بيوكمستري" />} />
            <Route path="/biochemistry/bank/*" element={<QuestionBank source="biochemistry" subjectAr="بيوكمستري" />} />
            <Route path="/hospital-management/night/*" element={<NightSheets source="hospital-management" subjectAr="إدارة مستشفيات" />} />
            <Route path="/hospital-management/bank/*" element={<QuestionBank source="hospital-management" subjectAr="إدارة مستشفيات" />} />
            <Route path="/hospital-management/glossary/*" element={<Glossary source="hospital-management" subjectAr="إدارة مستشفيات" />} />
            <Route path="/human-rights/night/*" element={<NightSheets source="human-rights" subjectAr="حقوق إنسان" />} />
            <Route path="/human-rights/bank/*" element={<QuestionBank source="human-rights" subjectAr="حقوق إنسان" />} />
            <Route path="/quality-in-dentistry/night/*" element={<NightSheets source="quality-in-dentistry" subjectAr="الجودة" />} />
            <Route path="/quality-in-dentistry/bank/*" element={<QuestionBank source="quality-in-dentistry" subjectAr="الجودة" />} />
            <Route path="/english/night/*" element={<NightSheets source="english" subjectAr="إنجليزي" />} />
            <Route path="/english/bank/*" element={<QuestionBank source="english" subjectAr="إنجليزي" />} />
            <Route path="/physiology/glossary/*" element={<Glossary source="physiology" subjectAr="فسيولوجي" />} />
            <Route path="/biology/glossary/*" element={<Glossary source="biology" subjectAr="بيولوجي" />} />
            <Route path="/biochemistry/glossary/*" element={<Glossary source="biochemistry" subjectAr="بيوكمستري" />} />
            <Route path="/human-rights/glossary/*" element={<Glossary source="human-rights" subjectAr="حقوق إنسان" />} />
            <Route path="/quality-in-dentistry/glossary/*" element={<Glossary source="quality-in-dentistry" subjectAr="الجودة" />} />
            <Route path="/english/glossary/*" element={<Glossary source="english" subjectAr="إنجليزي" />} />
            <Route path="/biochemistry/*" element={<Biochemistry />} />
            <Route path="/human-rights/*" element={<HumanRights />} />
            <Route path="/quality-in-dentistry/*" element={<Quality />} />
            {/* «quality» is the name people type for «quality-in-dentistry». It used to answer with a
                second copy of every quality page at a second address, so the same chapter lived at two
                URLs. One subject, one address: this sends the reader to the canonical one. */}
            <Route path="/quality/*" element={<QualityAlias />} />
            {/* the print view had the same second address, and it answered «مش موجود» */}
            <Route path="/print/quality/*" element={<QualityAlias />} />
            <Route path="/english/*" element={<English />} />
            {/* two duplicate biology chapters were folded into their parents; the old addresses open the parent */}
            {Object.entries(subjectChapterLists).map(([key, list]) => list.map((item) => <Route
                key={`${key}-${item.id}`}
                path={`/${key}/${item.id}/*`}
                element={<WaitsForChapter subjectKey={key} chapterId={item.id}><SubjectChapter subjectKey={key} id={item.id} list={list} label={subjectOf(key)?.subject.en ?? ''} /></WaitsForChapter>}
            />))}
            {/* The chapter route waits for its subject's content; the print route did not, so
                PrintRich ran before the data arrived and every chapter printed as «مش موجود». */}
            {Object.entries(subjectChapterLists).map(([key, list]) => list.map((item) => <Route
                key={`print-${key}-${item.id}`}
                path={`/print/${key}/${item.id}/*`}
                element={<WaitsForChapter subjectKey={key} chapterId={item.id} withEnglish={false}><PrintRich subjectKey={key} id={item.id} /></WaitsForChapter>}
            />))}
            <Route path="/print/*" element={<PrintMissing />} />
            {/* A subject that has no night sheet, bank or glossary yet used to open on a blank
                page: a header, a footer and nothing between them. An address that leads nowhere
                now says so and offers the two places that always exist. */}
            <Route path="*" element={<PageMissing />} />
            <Route path="/print/epithelium/*" element={<PrintChapter id="epithelium" />} />
            <Route path="/print/connective/*" element={<PrintChapter id="connective" />} />
            <Route path="/print/microscopy/*" element={<PrintChapter id="microscopy" />} />
            <Route path="/print/cell/*" element={<PrintChapter id="cell" />} />
            <Route path="/print/cartilage/*" element={<PrintChapter id="cartilage" />} />
            <Route path="/print/bone/*" element={<PrintChapter id="bone" />} />
            <Route path="/print/blood/*" element={<PrintChapter id="blood" />} />
            <Route path="/print/muscular/*" element={<PrintChapter id="muscular" />} />
            <Route path="/print/nervous/*" element={<PrintChapter id="nervous" />} />
            <Route path="/print/circulatory/*" element={<PrintChapter id="circulatory" />} />
            <Route path="/print/skin/*" element={<PrintChapter id="skin" />} />
            <Route path="/print/lymphatic/*" element={<PrintChapter id="lymphatic" />} />
            <Route path="/histology/epithelium/quiz/*" element={<Quiz />} />
            <Route path="/histology/epithelium/sheet/*" element={<Sheet />} />
            <Route path="/subject/anatomy/*" element={<SubjectPage indexKey="anatomy" />} />
            <Route path="/subject/biology/*" element={<SubjectPage indexKey="biology" />} />
            <Route path="/subject/biochemistry/*" element={<SubjectPage indexKey="biochemistry" />} />
            <Route path="/subject/hospital-management/*" element={<SubjectPage indexKey="hospital-management" />} />
            <Route path="/subject/physiology/*" element={<SubjectPage indexKey="physiology" />} />
            <Route path="/plan/*" element={<Plan />} />
            <Route path="/progress/*" element={<ProgressPage />} />
            {/* One chapter in a new visual direction, at its own address, until the owner decides. */}
            <Route path="/sample/*" element={<SampleGate />} />
            <Route path="/homework/*" element={<WaitsForLibrary><HomeworkPage /></WaitsForLibrary>} />
        </RoutesAt>
        {settled && <SiteFooter />}
        {settled && <div className="dv-closing-wrap"><Closing>اسمك وتقدّمك محفوظين على جهازك بس. وبنسجّل الصفحات اللي بتتفتح مع معرّف جهاز عشوائي (من غير اسمك) عشان نطوّر المكتبة، وفي إحصائيات استخدام مجمّعة بـGoogle Tag Manager بس، من غير تسجيل جلسات. مفيش إعلانات ولا بيع بيانات.</Closing></div>}
    </FileCard>;
}
