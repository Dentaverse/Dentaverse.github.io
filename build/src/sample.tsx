/* A single sample chapter in a new visual direction, at its own address and touching nothing else.

   The direction: black, dark navy and cyan; cards rather than columns of text; a figure beside the
   paragraph that explains it; a comparison table as a table; light motion that stops for anyone who
   asked their device to stop it. English is the default reading and the Arabic sits behind the same
   kind of control the rest of the library uses.

   It reads the chapter it is given through the same loaders the real chapter routes use, so the
   sample cannot drift from the library's own text. Nothing here writes to a chapter, and no other
   route imports this file. */

import { useEffect, useMemo, useRef, useState } from 'react';
import { chapterTextLoaders, chapterEnLoaders } from './content/chapter-loaders';
import { figureInline } from './content/figures-inline';
import routesData from './content/routes.json';
import { ensureFiguresFor } from './content/lazy';
import { longBone, boneFunctions } from './sample-lecture';

type ArBlock = { t?: string; x?: string; rows?: string[][] };
type ArSection = { ar: string; blocks: ArBlock[] };
type ArChapter = { titleAr: string; titleEn?: string; sections: ArSection[]; figures?: ArFigure[]; sources?: { title: string; url: string }[]; terms?: { ar: string; en: string }[] };
type ArFigure = { url: string; urlEn?: string; caption: string; credit?: string; section?: number; section_index?: number; labels?: { ar: string; en: string }[] };
type EnBlock = { type?: string; text?: string };
type EnSection = { headingEn: string; blocks: EnBlock[]; arabic?: ArSection };
type EnChapter = { titleEn: string; sections: EnSection[] };

/* v4 item 14: which quiz items belong beside which section, decided by the words alone
   (build/tools/quiz-section-map.py). A question with no clear match stays in the chapter's quiz. */
import quizMap from './content/sample-quiz-map.json';
type PlacedQuiz = { section: number; q: string; qEn: string; options: string[]; optionsEn: string[]; answer: number; why: string; whyEn: string };
const PLACED: Record<number, PlacedQuiz[]> = {};
for (const item of Object.values((quizMap as { placed: Record<string, PlacedQuiz> }).placed || {})) {
    (PLACED[item.section] = PLACED[item.section] || []).push(item);
}

const SUBJECT = 'anatomy';
const CHAPTER = 'anatomy-ch05';
const CHAPTER_NO = 5;
type GlossaryEntry = { ar?: string; en?: string; definition?: string; definitionEn?: string; chapters?: number[] };
/* v4 item 9: a saved highlight is anchored to the section plus the words themselves, never to a
   character offset. When the chapter is corrected the quote may stop existing; the note is kept and
   marked orphaned rather than dropped or moved onto different words. */
type SavedMark = { id: string; section: number; quote: string; note: string; at: number };
const MARKS_KEY = `dv-sample-marks-${CHAPTER}`;
const loadMarks = (): SavedMark[] => {
    try { const raw = window.localStorage.getItem(MARKS_KEY); return raw ? (JSON.parse(raw) as SavedMark[]) : []; } catch { return []; }
};
const LANG_KEY = 'dv-sample-lang';

/* The section kinds the sample draws differently. Everything else falls through to a paragraph. */
const KEY_KINDS = new Set(['sum', 'key_sentence']);
const NOTE_KINDS = new Set(['more', 'note']);

/* Founder pass (2 Jan 2027): the owner's own lecture figures, inside the concept card they
   explain - functions beside Functions (section 1), the long bone beside Structure (section 3).
   Sample only; nothing here generalises to the other chapters. */
const LECTURE_FIGURES: Record<number, { src: string; en: string; ar: string }> = {
    1: { src: boneFunctions, en: 'From your lecture: what the skeleton does - protection, fat and mineral storage, blood-cell production, movement and support.', ar: 'من محاضرتك: وظائف الهيكل العظمي - حماية، تخزين دهون ومعادن، تكوين خلايا الدم، حركة ودعم.' },
    3: { src: longBone, en: 'From your lecture: a long bone - epiphysis at each end, diaphysis (shaft) between, epiphyseal plate, marrow cavity, compact and cancellous bone.', ar: 'من محاضرتك: العظم الطويل - مشاشة في كل طرف، وجسم العظم في النص، وصفيحة النمو، وتجويف النخاع، والعظم المضغوط والإسفنجي.' },
};

/* The chapter text carries the writer's **bold** marks, the way the library's own renderers expect.
   Printing them raw put a row of asterisks in the middle of a sentence, so they become bold here. */
/* Reading time for a section, from the words it actually carries. */
const minutesOf = (text: string) => Math.max(1, Math.round((text || '').split(/\s+/).filter(Boolean).length / 200));

/* v4 item 3: the highlighter marks the chapter's own terms - the `terms` list the chapter record
   carries - and nothing else. Bolding is the writer's habit; the term list is the content's own
   definition of a key term, and it is the same list the term popover reads, so the two agree. */
const escapeTerm = (term: string) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const termRegex = (terms: string[] | undefined): RegExp | null => {
    const clean = (terms || [])
        .map((term) => (term || '').trim())
        .filter((term) => term.length > 1)
        .sort((a, b) => b.length - a.length);
    if (!clean.length) return null;
    const branches = clean.map((term) => {
        const body = escapeTerm(term);
        /* a Latin term matches as a word, so "os" cannot light up inside "osteoclast" */
        return /^[A-Za-z][A-Za-z \-']*$/.test(term) ? `(?<![A-Za-z])${body}(?![A-Za-z])` : body;
    });
    try { return new RegExp(`(${branches.join('|')})`, 'g'); } catch { return null; }
};

const rich = (text: string, terms: RegExp | null) => {
    const parts: (string | JSX.Element)[] = [];
    const pushPlain = (chunk: string) => {
        if (!chunk) return;
        if (!terms) { parts.push(chunk); return; }
        terms.lastIndex = 0;
        let at = 0;
        let hit: RegExpExecArray | null;
        while ((hit = terms.exec(chunk)) !== null) {
            if (hit[0].length === 0) break;
            if (hit.index > at) parts.push(chunk.slice(at, hit.index));
            parts.push(<mark className="smp-hl" key={`m${parts.length}`}>{hit[1] ?? hit[0]}</mark>);
            at = hit.index + hit[0].length;
        }
        if (at < chunk.length) parts.push(chunk.slice(at));
    };
    const marks = /\*\*(.+?)\*\*/g;
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = marks.exec(text)) !== null) {
        pushPlain(text.slice(last, match.index));
        parts.push(<strong key={match.index}>{match[1]}</strong>);
        last = match.index + match[0].length;
    }
    pushPlain(text.slice(last));
    return parts.length ? parts : text;
};


/* v4 item 1: a block that runs past three lines is split where the writer already ended a sentence.
   Every word is kept, nothing is reworded, and no ellipsis appears: this is layout, not an edit.
   A single sentence longer than three lines stays whole - splitting it would mean breaking it
   somewhere the writer did not, which is worse than a long block - and it is counted separately. */
/* Sentences are found outside the writer's **bold** spans, never inside them: cutting a bold run in
   half left an opening ** on one line and a closing ** on the next, and both rendered as literal
   asterisks in the reader's face. */
const splitSentences = (text: string): string[] => {
    const out: string[] = [];
    let start = 0;
    let bold = false;
    for (let i = 0; i < text.length; i += 1) {
        if (text.startsWith('**', i)) { bold = !bold; i += 1; continue; }
        if (bold) continue;
        const ch = text[i];
        if (ch === '.' || ch === '!' || ch === '?' || ch === '؟' || ch === '؛' || ch === '\n') {
            let end = i + 1;
            while (end < text.length && /\s/.test(text[end])) end += 1;
            const piece = text.slice(start, end).trim();
            if (piece) out.push(piece);
            start = end;
            i = end - 1;
        }
    }
    const tail = text.slice(start).trim();
    if (tail) out.push(tail);
    return out.length ? out : [text];
};
const LongBlock = ({ text, hi, className, kind }: { text: string; hi: (t: string) => React.ReactNode; className: string; kind: string }) => {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const sentences = splitSentences(text);
    useEffect(() => {
        const host = hostRef.current;
        if (!host) return;
        const spans = Array.from(host.querySelectorAll<HTMLElement>('span.smp-sent'));
        if (spans.length < 2) { host.dataset.single = '1'; return; }
        /* an inline span that wraps has a union rect as tall as all its lines, so the line height has
           to come from the paragraph's own computed style, never from a span's box */
        const style = getComputedStyle(host);
        const computedLine = parseFloat(style.lineHeight);
        const lineHeight = !isNaN(computedLine) ? computedLine : (parseFloat(style.fontSize) || 15) * 1.6;
        const groups: HTMLElement[][] = [];
        let current: HTMLElement[] = [];
        let startTop: number | null = null;
        for (const span of spans) {
            const rects = span.getClientRects();
            const box = rects.length ? rects[0] : span.getBoundingClientRect();
            const bottom = span.getBoundingClientRect().bottom;
            const top = startTop ?? box.top;
            const lines = Math.round((bottom - top) / lineHeight);
            /* the span that would push the group past three lines starts the next block, unless it is
               the first span of the group - then it is one long sentence and it stays whole */
            if (current.length && lines > 3) {
                groups.push(current);
                current = [span];
                startTop = box.top;
            } else {
                if (!current.length) startTop = box.top;
                current.push(span);
            }
        }
        if (current.length) groups.push(current);
        if (groups.length < 2) { host.dataset.single = '1'; return; }
        host.dataset.split = String(groups.length);
        const paragraphs: HTMLElement[] = [];
        for (const group of groups) {
            const paragraph = document.createElement('p');
            paragraph.className = 'smp-part';
            paragraph.dataset.part = '1';
            for (const span of group) paragraph.appendChild(span);
            paragraphs.push(paragraph);
        }
        host.replaceChildren(...paragraphs);
    }, [text, className]);
    return <div className={`smp-split ${className}`} data-kind={kind} ref={hostRef}>
        {sentences.map((sentence, i) => <span className="smp-sent" key={i}>{hi(sentence)} </span>)}
    </div>;
};


/* One reveal for every route that shows cards. The hidden state is claimed here, with is-reveal on
   the shell, and released by the observer; anything already on screen is released on a short timer
   too. /sample/subject had no reveal at all, so its cards kept the stylesheet's opacity 0 and the
   page was empty below the hero for every reader - a state that cannot happen again, because
   without this claim the cards are simply visible. */
const useCardReveal = (rootRef: React.RefObject<HTMLElement | null>, deps: React.DependencyList) => {
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const cards = Array.from(root.querySelectorAll<HTMLElement>('.smp-card'));
        if (!cards.length) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') return;
        root.classList.add('is-reveal');
        const seen = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-in');
                    seen.unobserve(entry.target);
                }
            });
        }, { rootMargin: '0px 0px -8% 0px' });
        cards.forEach((card) => seen.observe(card));
        const timer = window.setTimeout(() => {
            const h = window.innerHeight;
            cards.forEach((card) => {
                const r = card.getBoundingClientRect();
                if (r.top < h * 0.95 && r.bottom > 0) card.classList.add('is-in');
            });
        }, 700);
        return () => {
            window.clearTimeout(timer);
            seen.disconnect();
            root.classList.remove('is-reveal');
            cards.forEach((card) => card.classList.remove('is-in'));
        };
    }, deps);
};

/* v3's subject page, on the sample route: the subject as a path - every chapter of it in order,
   what the reader has marked done, and one place to continue from. Times and difficulty are not in
   the content, so the page shows what it has and says what it does not. */
const SampleSubject = () => {
    const subjectRef = useRef<HTMLDivElement | null>(null);
    useCardReveal(subjectRef, []);
    /* Same rule as the chapter: the library's own light header, progress pill and tab bar are hidden
       while this route is mounted, so the sample is not framed by a white strip. */
    useEffect(() => {
        document.body.classList.add('smp-route');
        return () => document.body.classList.remove('smp-route');
    }, []);
    const chapters = (routesData as { path: string; title: string }[])
        .filter((route) => /^\/anatomy\/anatomy-ch\d+$/.test(route.path))
        .sort((a, b) => a.path.localeCompare(b.path));
    const progressFor = (path: string) => {
        try {
            const raw = window.localStorage.getItem(`dv-sample-done-${path.split('/').pop()}`);
            const marks = raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
            return Object.values(marks).filter(Boolean).length;
        } catch { return 0; }
    };
    const withProgress = chapters.map((chapter) => ({ ...chapter, done: progressFor(chapter.path) }));
    const lastTouched = withProgress.filter((chapter) => chapter.done > 0).pop();
    const next = lastTouched || withProgress[4] || withProgress[0];
    return <div className="smp-shell is-ar" dir="rtl" ref={subjectRef}>
        <header className="smp-hero">
            <div className="smp-hero-glow" aria-hidden="true" />
            <div className="smp-hero-inner">
                <p className="smp-kicker">نموذج تصميم · صفحة المادة</p>
                <h1 className="smp-title">التشريح</h1>
                <p className="smp-title-sub" dir="ltr">Anatomy</p>
                <ul className="smp-meta smp-bento">
                    <li className="is-wide"><b>{chapters.length}</b><span>شابتر</span></li>
                    <li><b>{withProgress.filter((chapter) => chapter.done > 0).length}</b><span>بدأتهم</span></li>
                    <li><b>{withProgress.reduce((sum, chapter) => sum + chapter.done, 0)}</b><span>أقسام خلصتها</span></li>
                </ul>
                <div className="smp-hero-actions">
                    <a className="smp-btn smp-btn-cyan" href={`${next.path}/`}>كمّل من {next.title.split(' — ')[0]}</a>
                    <a className="smp-btn smp-btn-ghost" href="/sample/">الشابتر النموذجي</a>
                </div>
            </div>
        </header>
        <main className="smp-flow">
            <section className="smp-card">
                <div className="smp-card-head"><span className="smp-n">01</span><h2 className="smp-h">مسار الشابترات</h2></div>
                <div className="smp-body">
                    <ol className="smp-path">
                        {withProgress.map((chapter, i) => <li key={chapter.path} className={`smp-path-row${chapter.done > 0 ? ' is-done' : ''}`}>
                            <a href={`${chapter.path}/`}>
                                <span className="smp-path-n">{String(i + 1).padStart(2, '0')}</span>
                                <span className="smp-path-t">{chapter.title.split(' — ')[0]}</span>
                                <span className="smp-path-s">{chapter.done > 0 ? `✓ ${chapter.done} قسم` : 'لسه'}</span>
                            </a>
                        </li>)}
                    </ol>
                    <p className="smp-path-note">الوقت المتوقع للشابتر ومستوى الصعوبة مش موجودين في المحتوى، فالصفحة مش بتعرضهم. اللي معروض هو اللي المحتوى بيقوله.</p>
                </div>
            </section>
        </main>
    </div>;
};


/* Splitting the long blocks is done in two passes over the whole chapter: every measurement first,
   then every change. Done per block it forced a layout for each of the 179 blocks on mount, which is
   the kind of work that turns into seconds on a phone. */
const splitLongBlocks = (root: HTMLElement) => {
    const hosts = Array.from(root.querySelectorAll<HTMLElement>('.smp-split'));
    const plans: { host: HTMLElement; groups: HTMLElement[][] }[] = [];
    for (const host of hosts) {
        const spans = Array.from(host.querySelectorAll<HTMLElement>('span.smp-sent'));
        if (spans.length < 2) { host.dataset.single = '1'; continue; }
        const style = getComputedStyle(host);
        const computedLine = parseFloat(style.lineHeight);
        const lineHeight = !isNaN(computedLine) ? computedLine : (parseFloat(style.fontSize) || 15) * 1.6;
        const rects = spans.map((span) => span.getBoundingClientRect());
        const groups: HTMLElement[][] = [];
        let current: HTMLElement[] = [];
        let startTop: number | null = null;
        spans.forEach((span, i) => {
            const box = rects[i];
            const top = startTop ?? box.top;
            const lines = Math.round((box.bottom - top) / lineHeight);
            if (current.length && lines > 3) {
                groups.push(current);
                current = [span];
                startTop = box.top;
            } else {
                if (!current.length) startTop = box.top;
                current.push(span);
            }
        });
        if (current.length) groups.push(current);
        if (groups.length < 2) { host.dataset.single = '1'; continue; }
        plans.push({ host, groups });
    }
    for (const plan of plans) {
        plan.host.dataset.split = String(plan.groups.length);
        plan.host.replaceChildren(...plan.groups.map((group) => {
            const paragraph = document.createElement('p');
            paragraph.className = 'smp-part';
            paragraph.dataset.part = '1';
            for (const span of group) paragraph.appendChild(span);
            return paragraph;
        }));
    }
};

const SampleChapter = () => {
    const [ar, setAr] = useState<ArChapter | null>(null);
    const [en, setEn] = useState<EnChapter | null>(null);
    const [failed, setFailed] = useState(false);
    const [lang, setLang] = useState<'en' | 'ar'>(() => {
        try { return window.localStorage.getItem(LANG_KEY) === 'ar' ? 'ar' : 'en'; } catch { return 'en'; }
    });
    const [contentsOpen, setContentsOpen] = useState(false);
    /* The inline figure map starts empty and is filled on demand: reading it before that import
       finishes is what gave every <img> an empty src. The page draws figures only once it is in. */
    const [figuresReady, setFiguresReady] = useState(false);
    /* The chapter's captions are written in Arabic; the library keeps an English caption for every
       figure beside them, so the English reading uses that instead of an Arabic line under the image. */
    const [enCaptions, setEnCaptions] = useState<Record<string, string>>({});
    /* The glossary entries carry the chapters each term belongs to, which is what lets the sample
       highlight this chapter's terms rather than every bold phrase on the page. */
    const [glossary, setGlossary] = useState<GlossaryEntry[] | null>(null);
    /* v4 item 6: one tap on a highlighted term opens what the glossary says about it - the term,
       the same term in the other language, and the glossary's own definition. Nothing else is put
       in it, and nothing is written for it. */
    const [term, setTerm] = useState<{ entry: GlossaryEntry; x: number; y: number } | null>(null);
    /* v4 item 8: flashcards come from the same glossary entries the highlighter and the term card
       use, so a card cannot say something the chapter does not. */
    /* v4 item 11: the short-summary reading shows each section's lead and its one line, and the full
       reading shows everything. Nothing is removed from the chapter - the toggle only changes what is drawn. */
    const [summary, setSummary] = useState(false);
    /* v4 item 7: blur mode hides the paragraphs behind a blur so the reader recalls before looking.
       One tap on a paragraph clears it; the toggle turns the mode off and everything is readable. */
    const [blur, setBlur] = useState(false);
    /* v4 item 16: the split-view mini-atlas. The drawings in this chapter carry labelled terms but no
       coordinates - nothing in the content says which part of the drawing a paragraph is about - so the
       atlas shows the drawing and its labels and lights nothing. A cyan blob placed by eye would be
       guessing at anatomy. */
    const [atlas, setAtlas] = useState(false);
    /* v4 item 13: accordion reading. Sections fold to their heading; «فهمت» marks one understood and
       opens the next; the bar carries the share understood. Off by default, so the chapter still reads
       straight through for anyone who does not want it. */
    const [accordion, setAccordion] = useState(false);
    const [concept, setConcept] = useState(0);
    /* The bar carries the title, the text size and the language. Everything else lives behind one
       control: six or seven buttons in one strip on a 320 screen is furniture, not a reading tool. */
    const [toolsOpen, setToolsOpen] = useState(false);
    const [dark, setDark] = useState(() => { try { return document.documentElement.getAttribute('data-theme') === 'dark'; } catch { return false; } });
    const toggleDark = () => setDark((on) => {
        const next = !on;
        try { document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light'); window.localStorage.setItem('dv-theme', next ? 'dark' : 'light'); } catch { /* private mode */ }
        return next;
    });
    const [openSection, setOpenSection] = useState<number | null>(0);
    /* one answer per section's inline question, kept for the visit */
    const [picked, setPicked] = useState<Record<number, number>>({});
    const [marks, setMarks] = useState<SavedMark[]>(() => (typeof window === 'undefined' ? [] : loadMarks()));
    const [draft, setDraft] = useState<{ section: number; quote: string; x: number; y: number } | null>(null);
    useEffect(() => { try { window.localStorage.setItem(MARKS_KEY, JSON.stringify(marks)); } catch { /* private mode */ } }, [marks]);
    const [card, setCard] = useState(0);
    const [flipped, setFlipped] = useState(false);
    useEffect(() => {
        let live = true;
        import('./content/figure-captions-en.json')
            .then((mod) => { if (live) setEnCaptions(((mod as { default?: unknown }).default ?? mod) as Record<string, string>); })
            .catch(() => { /* a chapter with no English captions keeps its own */ });
        return () => { live = false; };
    }, []);
    useEffect(() => {
        let live = true;
        import('./content/anatomy-glossary.json')
            .then((mod) => { if (live) setGlossary(((mod as { default?: unknown }).default ?? mod) as GlossaryEntry[]); })
            .catch(() => { /* a chapter with no glossary simply carries no highlights */ });
        return () => { live = false; };
    }, []);
    useEffect(() => {
        let live = true;
        /* A chapter's pictures ship with the chapter, in their own chunk: this fills the map the
           <img> tags read from. Without it the map is empty and every figure is an empty box. */
        ensureFiguresFor(SUBJECT, CHAPTER).then(() => { if (live) setFiguresReady(true); }).catch(() => { if (live) setFiguresReady(true); });
        return () => { live = false; };
    }, []);
    const rootRef = useRef<HTMLDivElement | null>(null);
    /* Temporary trace for the loading sequence, only with ?smp-trace in the address. */
    useEffect(() => {
        const trace = (window as unknown as { __smpTrace?: [string, number][] }).__smpTrace;
        if (trace) trace.push([ar || en ? 'chapter-data-in' : 'chapter-shell-wait', Math.round(performance.now())]);
    }, [ar, en]);

    /* v3, the reading experience. Which section the reader is in comes from scroll position; which
       ones they marked done is kept on their device, so a return visit resumes rather than restarts.
       Minutes are reading time at 200 words a minute, computed from the section's own text. */
    const [current, setCurrent] = useState(0);
    const [done, setDone] = useState<Record<number, boolean>>(() => {
        try { return JSON.parse(window.localStorage.getItem(`dv-sample-done-${CHAPTER}`) || '{}') as Record<number, boolean>; } catch { return {}; }
    });
    const [focus, setFocus] = useState(false);
    const [scale, setScale] = useState(1);
    useEffect(() => {
        try { window.localStorage.setItem(`dv-sample-done-${CHAPTER}`, JSON.stringify(done)); } catch { /* private mode */ }
    }, [done]);
    useEffect(() => {
        const onScroll = () => {
            const cards = Array.from(document.querySelectorAll<HTMLElement>('.smp-card[data-i]'));
            const at = window.innerHeight * 0.32;
            let here = 0;
            for (const card of cards) if (card.getBoundingClientRect().top <= at) here = Number(card.dataset.i ?? 0);
            setCurrent(here);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);


    useEffect(() => {
        const loadAr = chapterTextLoaders[`${SUBJECT}/${CHAPTER}`];
        const loadEn = chapterEnLoaders[`${SUBJECT}/${CHAPTER}`];
        Promise.all([loadAr ? loadAr() : undefined, loadEn ? loadEn() : undefined])
            .then(([a, e]) => {
                const arData = ((a as { default?: unknown })?.default ?? a) as ArChapter;
                const enData = ((e as { default?: unknown })?.default ?? e) as EnChapter;
                setAr(arData);
                setEn(enData);
                if (!arData) setFailed(true);
            })
            .catch(() => setFailed(true));
    }, []);

    /* The library's own header, progress pill and tab bar are light, and they sit above this page:
       a review of a dark design should not be framed by a white strip. The class is put on the body
       only while this route is mounted and removed when it unmounts, so no other page is affected.
       The footer, with the privacy line in it, is left exactly where it is. */
    /* Selecting words inside a section offers to save them. The section comes from the card the
       selection started in, the quote from what was actually selected. */
    useEffect(() => {
        const onSelect = () => {
            const selection = window.getSelection();
            const text = (selection?.toString() || '').trim();
            if (!selection || text.length < 4 || !selection.rangeCount) { setDraft(null); return; }
            const node = selection.getRangeAt(0).startContainer.parentElement;
            const card = node?.closest('.smp-card') as HTMLElement | null;
            if (!card) { setDraft(null); return; }
            const box = selection.getRangeAt(0).getBoundingClientRect();
            setDraft({ section: Number(card.dataset.i ?? 0), quote: text.slice(0, 400), x: Math.round(box.left + box.width / 2), y: Math.round(box.bottom) });
        };
        document.addEventListener('selectionchange', onSelect);
        return () => document.removeEventListener('selectionchange', onSelect);
    }, []);

    useEffect(() => {
        document.body.classList.add('smp-route');
        /* The black/cyan palette is fixed on .smp-shell in the stylesheet, so nothing here depends
           on the reader's theme: an attribute pinned from this effect lost to the app's own theme
           effect, which runs after it, and the cards came out white anyway. */
        return () => document.body.classList.remove('smp-route');
    }, []);

    /* Light motion only, and only for a reader who did not ask the system to stop it. */
    useCardReveal(rootRef, [ar, en, lang]);

    const chooseLang = (next: 'en' | 'ar') => {
        setLang(next);
        try { window.localStorage.setItem(LANG_KEY, next); } catch { /* a device that refuses storage keeps the default */ }
        setContentsOpen(false);
    };

    /* A table that is wider than the card gets a fade at the edge it continues past, and one line
       that says so. Both are shown only when the table really does overflow, and the fade goes once
       the reader has scrolled to the end: a sliced column that looks deliberate, not broken. */
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const wraps = Array.from(root.querySelectorAll<HTMLElement>('.smp-table-wrap'));
        const update = () => wraps.forEach((wrap) => {
            const block = wrap.closest('.smp-table-block');
            if (!block) return;
            const over = wrap.scrollWidth > wrap.clientWidth + 2;
            const atEnd = Math.abs(wrap.scrollLeft) + wrap.clientWidth >= wrap.scrollWidth - 2;
            block.classList.toggle('is-scrollable', over);
            block.classList.toggle('is-at-end', over && atEnd);
        });
        update();
        const id = window.setTimeout(update, 350);
        wraps.forEach((wrap) => wrap.addEventListener('scroll', update, { passive: true }));
        window.addEventListener('resize', update);
        return () => {
            window.clearTimeout(id);
            wraps.forEach((wrap) => wrap.removeEventListener('scroll', update));
            window.removeEventListener('resize', update);
        };
    /* The dependency list cannot name `sections`: it is declared below this effect, and reading it
       here threw before the page could render at all. The chapter and the language are what change
       the tables, so they are what the effect watches. */
    }, [ar, en, lang, figuresReady]);

    /* One list for both readings: the English section carries its own Arabic copy, so the two
       readings can never show different sections. The Arabic chapter is the fallback for a
       chapter with no English mirror. */
    const sections = useMemo(() => {
        if (en?.sections?.length) {
            return en.sections.map((section, index) => ({
                index,
                headingEn: section.headingEn,
                headingAr: section.arabic?.ar ?? ar?.sections?.[index]?.ar ?? '',
                en: section.blocks ?? [],
                arBlocks: (section.arabic?.blocks ?? ar?.sections?.[index]?.blocks ?? []) as ArBlock[],
            }));
        }
        return (ar?.sections ?? []).map((section, index) => ({
            index,
            headingEn: section.ar,
            headingAr: section.ar,
            en: [] as EnBlock[],
            arBlocks: section.blocks ?? [],
        }));
    }, [ar, en]);
    /* Reading time per section, and the one-line the checkpoint reveals: both come from the
       chapter's own words, never from anything written for the sample. */
    const sectionMinutes = sections.map((section) => {
        const text = [section.headingAr, ...section.arBlocks.map((b) => b.x ?? ''), ...section.en.map((b) => (b as { text?: string }).text ?? '')].join(' ');
        return minutesOf(text);
    });
    const totalMinutes = sectionMinutes.reduce((sum, m) => sum + m, 0);
    const keyLine = (index: number) => {
        /* The summary line follows the reading language: an Arabic key line in the English
           reading is the leak the owner flagged, so English reads its own blocks only. */
        if (lang === 'ar') {
            const blocks = sections[index]?.arBlocks ?? [];
            const key = blocks.find((b) => b.t === 'sum' || b.t === 'key_sentence' || b.t === 'more' || b.t === 'note');
            return key?.x ?? '';
        }
        const blocks = sections[index]?.en ?? [];
        const key = blocks.find((b) => b.type === 'sum' || b.type === 'key_sentence' || b.type === 'more' || b.type === 'note');
        return key?.text ?? '';
    };

    const figures = ar?.figures ?? [];
    const arabic = lang === 'ar';
    /* v4 item 3: the highlighter marks the subject glossary's entries for this chapter, and nothing
       else. The glossary is the content's own definition of a key term, and it is the same list the
       term popover reads, so the highlight and the popover cannot disagree. The Arabic reading also
       prints the Latin term beside each Arabic one, so both forms are marked there. */
    const termsRe = useMemo(() => {
        const words: string[] = [];
        for (const entry of glossary || []) {
            if (!(entry.chapters || []).includes(CHAPTER_NO)) continue;
            if (arabic) { if (entry.ar) words.push(entry.ar); if (entry.en) words.push(entry.en); }
            else if (entry.en) words.push(entry.en);
        }
        return termRegex(words);
    }, [glossary, arabic]);
    const hi = (text: string) => rich(text, termsRe);
    const dir = arabic ? 'rtl' : 'ltr';
    const title = arabic ? (ar?.titleAr ?? 'الشابتر') : (en?.titleEn ?? ar?.titleEn ?? 'Chapter');
    const otherTitle = arabic ? (en?.titleEn ?? '') : '';
    const figureCount = figures.length;
    const tableCount = sections.reduce((n, s) => n + s.arBlocks.filter((b) => b.t === 'table').length, 0);

    /* The contents panel is 52 rows tall, so closing it and scrolling in the same frame scrolled
       to where the section used to be: the page shrank under the jump and the reader landed about
       2,300px past the heading he tapped. Close first, then measure once the panel is gone, and
       stop short of the sticky bar so the heading is not hidden under it. */
    const openTerm = (event: React.MouseEvent<HTMLDivElement>) => {
        const para = (event.target as HTMLElement).closest('p.smp-p, p.smp-point, li, p.smp-sum-line') as HTMLElement | null;
        if (blur && para && !(event.target as HTMLElement).closest('mark.smp-hl')) { para.classList.toggle('is-shown'); return; }
        const node = (event.target as HTMLElement).closest('mark.smp-hl') as HTMLElement | null;
        if (!node) { setTerm(null); return; }
        const word = (node.textContent || '').trim();
        const entry = (glossary || []).find((item) => (item.ar || '').trim() === word || (item.en || '').trim() === word);
        if (!entry) { setTerm(null); return; }
        const box = node.getBoundingClientRect();
        /* the card is centred on the word, so a word near an edge would push it off the screen */
        const half = Math.min(160, (window.innerWidth - 24) / 2);
        const x = Math.min(Math.max(box.left + box.width / 2, half + 12), window.innerWidth - half - 12);
        setTerm({ entry, x: Math.round(x), y: Math.round(box.bottom) });
    };

    /* One pass, after the chapter is drawn: measure every block, then change every block. */
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const id = window.setTimeout(() => splitLongBlocks(root), 0);
        return () => window.clearTimeout(id);
    }, [ar, en, summary, scale]);

    const jump = (index: number) => {
        setContentsOpen(false);
        window.setTimeout(() => {
            const node = document.getElementById(`smp-s${index}`);
            if (!node) return;
            const bar = document.querySelector('.smp-bar') as HTMLElement | null;
            const offset = (bar?.offsetHeight ?? 0) + 10;
            const top = node.getBoundingClientRect().top + window.scrollY - offset;
            window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        }, 60);
    };

    /* v4 item 20: a concept slider between the two ends of one idea. Chapter 5 has no contrasting
       pair of its own in the glossary, so this uses the subject's Extension/Flexion pair, and the
       card says which chapters they belong to rather than pretending they are this chapter's. */
    const conceptPair = useMemo(() => {
        const list = glossary || [];
        const left = list.find((entry) => (entry.en || '').toLowerCase() === 'extension');
        const right = list.find((entry) => (entry.en || '').toLowerCase() === 'flexion');
        return left && right ? [left, right] : null;
    }, [glossary]);

    if (failed) return <div className="smp-shell" dir="rtl"><p className="smp-state">الشابتر مش موجود.</p></div>;
    /* The wait inside the sample's own shell says the same thing as the wait before it arrives, in
       the same words, so the reader reads one message across both rather than a change of subject. */
    if (!ar && !en) return <div className="smp-shell"><div className="smp-wait">
        <p className="smp-wait-name">Dentaverse Library · Dr. Abdullah El-Sebaey</p>
        <p className="smp-wait-line">{arabic ? 'بنجهّز الشابتر…' : 'Getting the chapter ready…'}</p>
    </div></div>;

    /* A quote is orphaned when the section it came from no longer contains its words. */
    const sectionText = (index: number) => {
        const section = sections[index];
        if (!section) return '';
        return [section.headingAr, ...section.arBlocks.map((b) => b.x ?? ''), ...section.en.map((b) => (b as { text?: string }).text ?? '')].join(' ').replace(/\s+/g, ' ');
    };
    const orphaned = (mark: SavedMark) => !sectionText(mark.section).includes(mark.quote.replace(/\s+/g, ' ').trim());
    const saveMark = () => {
        if (!draft) return;
        setMarks((list) => [...list, { id: `m${Date.now()}`, section: draft.section, quote: draft.quote, note: '', at: Date.now() }]);
        setDraft(null);
        window.getSelection()?.removeAllRanges();
    };

    const chapterTerms = (glossary || []).filter((entry) => (entry.chapters || []).includes(CHAPTER_NO));
    const cardEntry = chapterTerms.length ? chapterTerms[Math.min(card, chapterTerms.length - 1)] : null;
    const stepCard = (by: number) => {
        if (!chapterTerms.length) return;
        setFlipped(false);
        setCard((current) => (current + by + chapterTerms.length) % chapterTerms.length);
    };
    let touchX = 0;

    return <div className={`smp-shell ${arabic ? 'is-ar' : 'is-en'}${focus ? ' is-focus' : ''}${blur ? ' is-blur' : ''}${atlas ? ' is-split' : ''}`} style={{ ['--smp-scale' as string]: String(scale) } as React.CSSProperties} dir={dir} ref={rootRef} onClick={openTerm}>
        <header className="smp-hero">
            <div className="smp-hero-glow" aria-hidden="true" />
            <div className="smp-hero-inner">
                <p className="smp-kicker">{arabic ? 'نموذج تصميم · شابتر واحد' : 'Design sample · one chapter'}</p>
                <h1 className="smp-title">{title}</h1>
                {otherTitle && <p className="smp-title-sub" dir={arabic ? 'ltr' : 'rtl'}>{otherTitle}</p>}
                {/* v4 item 19: the chapter's own numbers as a bento of glass tiles - same palette,
                    a frosted surface instead of a flat one, and one tile wider than the rest. */}
                <ul className="smp-meta smp-bento">
                    <li className="is-wide"><b>{sections.length}</b><span>{arabic ? 'قسم' : 'sections'}</span></li>
                    <li><b>{totalMinutes}</b><span>{arabic ? 'دقيقة قراءة' : 'minutes'}</span></li>
                    <li><b>{figureCount}</b><span>{arabic ? 'شكل' : 'figures'}</span></li>
                    <li><b>{tableCount}</b><span>{arabic ? 'مقارنة' : 'tables'}</span></li>
                </ul>
                <div className="smp-hero-actions">
                    <button type="button" className="smp-btn smp-btn-ghost" onClick={() => setContentsOpen((open) => !open)} aria-expanded={contentsOpen}>
                        {arabic ? 'المحتوى' : 'Contents'}
                    </button>
                    <button type="button" className="smp-btn smp-btn-cyan" onClick={() => jump(0)}>
                        {arabic ? 'ابدأ القراءة' : 'Start reading'}
                    </button>
                </div>
            </div>
        </header>

        <div className="smp-bar">
            <button type="button" className="smp-bar-title" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                {title}
            </button>
            <div className="smp-bar-tools">
                <button type="button" className="smp-tool" onClick={() => setScale((v) => Math.max(0.9, +(v - 0.1).toFixed(2)))} title={arabic ? 'تصغير الخط' : 'Smaller text'} aria-label={arabic ? 'تصغير الخط' : 'Smaller text'}>A−</button>
                <button type="button" className="smp-tool" onClick={() => setScale((v) => Math.min(1.4, +(v + 0.1).toFixed(2)))} title={arabic ? 'تكبير الخط' : 'Larger text'} aria-label={arabic ? 'تكبير الخط' : 'Larger text'}>A+</button>
                <button type="button" className={`smp-tool smp-tool-more${toolsOpen ? ' is-on' : ''}`} aria-expanded={toolsOpen} aria-controls="smp-bar-more" onClick={() => setToolsOpen((open) => !open)} title={arabic ? 'أدوات القراءة' : 'Reading tools'} aria-label={arabic ? 'أدوات القراءة' : 'Reading tools'}>⋯</button>
                <button type="button" className={`smp-tool smp-tool-theme${dark ? ' is-on' : ''}`} aria-pressed={dark} onClick={toggleDark} title={arabic ? 'الوضع الليلي' : 'Night mode'} aria-label={arabic ? 'الوضع الليلي' : 'Night mode'}>{dark ? (arabic ? 'نهاري' : 'Day') : (arabic ? 'ليلي' : 'Night')}</button>
                <div className="smp-lang" role="group" aria-label={arabic ? 'لغة القراءة' : 'Reading language'}>
                    <button type="button" className={`smp-lang-btn${arabic ? '' : ' is-on'}`} onClick={() => chooseLang('en')} aria-pressed={!arabic}>EN</button>
                    <button type="button" className={`smp-lang-btn${arabic ? ' is-on' : ''}`} onClick={() => chooseLang('ar')} aria-pressed={arabic}>ع</button>
                </div>
            </div>
            {toolsOpen && <div className="smp-bar-more" id="smp-bar-more">
                <button type="button" className={`smp-more-btn${focus ? ' is-on' : ''}`} aria-pressed={focus} onClick={() => setFocus((on) => !on)}>{arabic ? 'تركيز' : 'Focus'}</button>
                <button type="button" className={`smp-more-btn${summary ? ' is-on' : ''}`} aria-pressed={summary} onClick={() => setSummary((v) => !v)}>{summary ? (arabic ? 'شرح كامل' : 'Full') : (arabic ? 'ملخص' : 'Summary')}</button>
                <button type="button" className={`smp-more-btn${accordion ? ' is-on' : ''}`} aria-pressed={accordion} onClick={() => setAccordion((v) => !v)}>{arabic ? 'أكورديون' : 'Fold'}</button>
                <button type="button" className={`smp-more-btn${atlas ? ' is-on' : ''}`} aria-pressed={atlas} onClick={() => setAtlas((v) => !v)}>{arabic ? 'أطلس' : 'Atlas'}</button>
                <button type="button" className={`smp-more-btn${blur ? ' is-on' : ''}`} aria-pressed={blur} onClick={() => setBlur((v) => !v)}>{arabic ? 'طمس' : 'Blur'}</button>
            </div>}
            <span className="smp-progress" aria-hidden="true"><i style={{ width: `${Math.round((Object.keys(done).length / Math.max(1, sections.length)) * 100)}%` }} /></span>
            <span className="smp-bar-pct">{Math.round((Object.keys(done).length / Math.max(1, sections.length)) * 100)}%</span>
        </div>

        {contentsOpen && <nav className="smp-contents" aria-label={arabic ? 'خريطة الشابتر' : 'Section map'}>
            <p className="smp-contents-head">
                <span>{arabic ? 'خريطة الشابتر' : 'Section map'}</span>
                <span>{arabic ? `${sections.length} أقسام · ${totalMinutes} دقيقة` : `${sections.length} sections · ${totalMinutes} min`}</span>
            </p>
            {sections.map((section) => {
                const state = done[section.index] ? 'is-done' : section.index === current ? 'is-here' : section.index < current ? 'is-past' : 'is-next';
                return <button key={section.index} type="button" className={`smp-contents-row ${state}`} onClick={() => jump(section.index)}>
                    <span className="smp-contents-n">{done[section.index] ? '✓' : String(section.index + 1).padStart(2, '0')}</span>
                    <span className="smp-contents-t">{arabic ? section.headingAr : section.headingEn}</span>
                    <span className="smp-contents-m">{sectionMinutes[section.index]}′</span>
                </button>;
            })}
        </nav>}

        {/* v4 item 18: the chapter's own four opening sections as a four-node map. Nothing is
            invented here - the nodes are the headings the chapter already carries, and each one
            jumps to its section. */}
        {sections.length >= 4 && <section className="smp-map4" aria-label={arabic ? 'خريطة الشابتر' : 'Chapter map'}>
            <div className="smp-map4-grid">
                <span className="smp-map4-centre">{arabic ? 'الشابتر' : 'Chapter'}</span>
                {sections.slice(0, 4).map((section, i) => <button
                    type="button"
                    key={section.index}
                    className={`smp-map4-node n${i}`}
                    onClick={() => jump(section.index)}
                >
                    <span className="smp-map4-n">{String(section.index + 1).padStart(2, '0')}</span>
                    <span className="smp-map4-t">{arabic ? section.headingAr : section.headingEn}</span>
                </button>)}
            </div>
        </section>}

        <main className="smp-flow">
            {sections.map((section) => {
                const heading = arabic ? section.headingAr : section.headingEn;
                const sectionFigures = figures.filter((figure) => {
                    const at = typeof figure.section === 'number' && figure.section >= 0 && figure.section < sections.length ? figure.section : 0;
                    return at === section.index;
                });
                /* The seven comparison tables exist only in the Arabic chapter: the English mirror
                   carries their words as bullets. A table is worth keeping in both readings, so the
                   Arabic table is drawn in English too, under a line that says what it is. */
                /* The comparison tables exist only in the Arabic chapter and the English mirror
                   carries their words as bullets, so the Arabic table itself stays behind the
                   translation control instead of leaking into the English reading. */
                const blocks = arabic
                    ? section.arBlocks.map((block, i) => ({ key: `a${i}`, kind: block.t ?? 'p', text: block.x ?? '', rows: block.rows }))
                    : section.en.map((block, i) => ({ key: `e${i}`, kind: block.type ?? 'paragraph', text: block.text ?? '', rows: undefined as string[][] | undefined }));
                const lead = blocks.find((block) => block.kind === 'p' || block.kind === 'paragraph');
                const rest = blocks.filter((block) => block !== lead);
                const folded = accordion && openSection !== section.index;
                return <section className={`smp-card${folded ? ' is-folded' : ''}`} id={`smp-s${section.index}`} data-i={section.index} key={section.index}>
                    <div className="smp-card-head">
                        <span className="smp-n">{String(section.index + 1).padStart(2, '0')}</span>
                        <h2 className="smp-h">{heading}</h2>
                        {accordion && <button type="button" className="smp-fold" aria-expanded={!folded} onClick={() => setOpenSection(folded ? section.index : null)}>
                            {folded ? (arabic ? 'افتح' : 'Open') : (arabic ? 'اقفل' : 'Close')}
                        </button>}
                    </div>
                    {!folded && <div className="smp-body">
                        {lead && <p className="smp-lead">{hi(lead.text)}</p>}
                        {/* Inline annotated visuals: the lecture figure sits inside the concept card,
                            right after the paragraph it explains - never grouped at the chapter end.
                            Labels from the chapter data ride on the figure as numbered teal pins. */}
                        {!summary && LECTURE_FIGURES[section.index] && <figure className="smp-figure smp-lecture">
                            <div className="smp-figure-media">
                                <img src={LECTURE_FIGURES[section.index].src} alt={arabic ? LECTURE_FIGURES[section.index].ar : LECTURE_FIGURES[section.index].en} loading="lazy" />
                                <figcaption className="smp-figure-text"><p>{arabic ? LECTURE_FIGURES[section.index].ar : LECTURE_FIGURES[section.index].en}</p></figcaption>
                            </div>
                        </figure>}
                        {!summary && figuresReady && sectionFigures.map((figure, i) => <figure className="smp-figure" key={`f${i}`}>
                            <div className="smp-figure-media">
                                <img src={figureInline[figure.url] ?? ''} alt={arabic ? figure.caption : (enCaptions[figure.url] ?? '')} loading="lazy" />
                                {(figure.labels || []).length > 0 && <ul className="smp-figure-labels" aria-label={arabic ? 'أجزاء الرسم' : 'Parts of the figure'}>
                                    {(figure.labels || []).map((label, li) => <li key={li}>
                                        <span className="smp-figure-pin" aria-hidden="true">{li + 1}</span>
                                        <span>{arabic ? label.ar : label.en}</span>
                                    </li>)}
                                </ul>}
                                <figcaption className="smp-figure-text">
                                    <p>{arabic ? figure.caption : (enCaptions[figure.url] ?? '')}</p>
                                    {figure.credit && <span className="smp-credit">{figure.credit}</span>}
                                </figcaption>
                            </div>
                        </figure>)}
                        {summary && keyLine(section.index) && <p className="smp-sum-line">{hi(keyLine(section.index))}</p>}
                        {!summary && <>
                        {rest.map((block) => {
                            if (block.kind === 'table' && block.rows?.length) {
                                const [head, ...rows] = block.rows;
                                /* v4 item 2: a three-column table is a straight comparison - one label and
                                   two sides - so on a phone it reads as two capsules per row instead of a
                                   squeezed table. The real table still returns from 760 up. */
                                const caps = (block.rows?.[0]?.length ?? 0) === 3;
                                return <div className={`smp-table-block${caps ? ' is-caps' : ''}`} key={block.key}>
                                    <p className="smp-table-hint">{arabic ? 'الجدول أوسع من الشاشة — اسحبه جانبيًا عشان تشوف باقي الأعمدة.' : 'This table is wider than the screen — swipe it sideways to see the rest of the columns.'}</p>
                                    <div className="smp-table-frame">
                                    <div className="smp-table-wrap">
                                    <table className="smp-table">
                                        <thead><tr>{head.map((cell, i) => <th key={i}>{hi(cell)}</th>)}</tr></thead>
                                        <tbody>{rows.map((row, r) => <tr key={r}>{row.map((cell, c) => <td key={c}>{hi(cell)}</td>)}</tr>)}</tbody>
                                    </table>
                                    </div>
                                    </div>
                                    {/* A table narrower than its card is fine; a table wider than a phone
                                        slices Arabic words in half, which is unreadable rather than
                                        scrollable. Below 760 the same rows are stacked: the Latin term
                                        heads the block, its Arabic labels sit under it label over value. */}
                                    {caps && <div className="smp-caps">
                                        {rows.map((row, r) => <div className="smp-cap-row" key={r}>
                                            <p className="smp-cap-label">{hi(row[0])}</p>
                                            <div className="smp-cap-pair">
                                                {[1, 2].map((c) => <div className="smp-capsule" key={c}>
                                                    <span className="smp-capsule-h">{hi(head[c] ?? '')}</span>
                                                    <span className="smp-capsule-v">{hi(row[c] ?? '')}</span>
                                                </div>)}
                                            </div>
                                        </div>)}
                                    </div>}
                                    <div className="smp-rows">
                                        {rows.map((row, r) => <div className="smp-row" key={r}>
                                            <p className="smp-row-term" dir="ltr">{hi(row[0])}</p>
                                            <dl className="smp-row-pairs">
                                                {row.slice(1).map((cell, c) => <div className="smp-row-pair" key={c}>
                                                    <dt>{hi(head[c + 1] ?? '')}</dt>
                                                    <dd>{hi(cell)}</dd>
                                                </div>)}
                                            </dl>
                                        </div>)}
                                    </div>
                                </div>;
                            }
                            if (KEY_KINDS.has(block.kind)) return <p className="smp-key" key={block.key}>
                                <span className="smp-key-label">{arabic ? 'الزتونة' : 'Exam Tip · الزتونة'}</span>
                                {hi(block.text)}
                            </p>;
                            if (NOTE_KINDS.has(block.kind)) return <p className="smp-note" key={block.key}>{hi(block.text)}</p>;
                            if (block.kind === 'ul' || block.kind === 'bullet' || block.kind === 'li') return <LongBlock key={block.key} text={block.text} hi={hi} className="smp-point" kind="point" />;
                            if (block.kind === 'h') return <h3 className="smp-sub" key={block.key}>{hi(block.text)}</h3>;
                            if (block.kind === 'mindmap') return null;
                            return <LongBlock key={block.key} text={block.text} hi={hi} className="smp-p" kind="p" />;
                        })}
                        </>}
                    </div>}
                    {!folded && (PLACED[section.index] || []).map((item, qi) => {
                        const key = section.index * 10 + qi;
                        const options = arabic ? item.options : item.optionsEn;
                        const chosen = picked[key];
                        const answered = typeof chosen === 'number';
                        return <div className="smp-micro" key={qi}>
                            <p className="smp-micro-tag">{arabic ? 'سؤال سريع' : 'Quick question'}</p>
                            <p className="smp-micro-q">{hi(arabic ? item.q : item.qEn)}</p>
                            <div className="smp-micro-opts">
                                {options.map((option, i) => <button
                                    type="button"
                                    key={i}
                                    className={`smp-micro-opt${answered && i === item.answer ? ' is-right' : ''}${answered && i === chosen && i !== item.answer ? ' is-wrong' : ''}`}
                                    aria-pressed={chosen === i}
                                    onClick={() => setPicked((p) => ({ ...p, [key]: i }))}
                                 >{hi(option)}</button>)}
                            </div>
                            {answered && <p className="smp-micro-why">{hi(arabic ? item.why : (item.whyEn || ''))}</p>}
                        </div>;
                    })}
                    {!folded && keyLine(section.index) && <div className="smp-check">
                        <details>
                            <summary>
                                <span className="smp-check-tag">{arabic ? 'تذكّر سريع' : 'Quick recall'}</span>
                                <span className="smp-check-q">{arabic ? 'قبل ما تفتح: إيه الفكرة اللي القسم ده بيوصلها؟' : 'Before you open it: what is the idea this section lands on?'}</span>
                            </summary>
                            <p className="smp-check-a">{hi(keyLine(section.index))}</p>
                            <button type="button" className="smp-check-back" onClick={() => jump(section.index)}>{arabic ? 'ارجع للفقرة اللي فيها الإجابة' : 'Back to the paragraph that answers it'}</button>
                        </details>
                    </div>}
                    <div className="smp-card-foot">
                        <span className="smp-card-min">{sectionMinutes[section.index]}′ {arabic ? 'قراءة' : 'read'}</span>
                        {accordion && <button type="button" className="smp-understood" onClick={() => {
                            setDone((d) => ({ ...d, [section.index]: true }));
                            setOpenSection(section.index + 1 < sections.length ? section.index + 1 : null);
                        }}>{arabic ? 'فهمت، اللي بعده' : 'Understood, next'}</button>}
                        <button type="button" className={`smp-done${done[section.index] ? ' is-on' : ''}`} aria-pressed={!!done[section.index]} onClick={() => setDone((d) => ({ ...d, [section.index]: !d[section.index] }))}>
                            {done[section.index] ? (arabic ? '✓ خلصته' : '✓ Done') : (arabic ? 'علّمه كخلاص' : 'Mark done')}
                        </button>
                    </div>
                </section>;
            })}
        </main>

        {marks.length > 0 && <section className="smp-marks" aria-label={arabic ? 'تحديداتك وملاحظاتك' : 'Your highlights and notes'}>
            <h2 className="smp-marks-h">{arabic ? 'تحديداتك وملاحظاتك' : 'Your highlights and notes'}</h2>
            <ul className="smp-marks-list">
                {marks.map((mark) => <li key={mark.id} className={`smp-mark${orphaned(mark) ? ' is-orphan' : ''}`}>
                    <button type="button" className="smp-mark-jump" onClick={() => jump(mark.section)}>
                        {arabic ? `قسم ${mark.section + 1}` : `Section ${mark.section + 1}`}
                    </button>
                    <p className="smp-mark-quote">«{mark.quote}»</p>
                    {orphaned(mark) && <p className="smp-mark-orphan">{arabic ? 'النص ده اتغيّر في الشابتر، والتحديد بقى مش لاقي مكانه. الملاحظة محفوظة زي ما هي.' : 'This passage has changed in the chapter, so the highlight no longer finds its place. The note is kept as it was.'}</p>}
                    <textarea
                        className="smp-mark-note"
                        placeholder={arabic ? 'اكتب ملاحظتك' : 'Add a note'}
                        value={mark.note}
                        onChange={(event) => setMarks((list) => list.map((item) => item.id === mark.id ? { ...item, note: event.target.value } : item))}
                    />
                    <button type="button" className="smp-mark-del" onClick={() => setMarks((list) => list.filter((item) => item.id !== mark.id))}>
                        {arabic ? 'امسح' : 'Delete'}
                    </button>
                </li>)}
            </ul>
        </section>}

        {conceptPair && <section className="smp-concept" aria-label={arabic ? 'شريط المفهوم' : 'Concept slider'}>
            <h2 className="smp-concept-h">{arabic ? 'شريط المفهوم: حركة المفصل' : 'Concept slider: movement at a joint'}</h2>
            <div className="smp-concept-body">
                <p className="smp-concept-term" dir={arabic ? 'rtl' : 'ltr'}>{arabic ? conceptPair[concept].ar : conceptPair[concept].en}</p>
                {arabic && <p className="smp-concept-alt" dir="ltr">{conceptPair[concept].en}</p>}
                <p className="smp-concept-def">{hi(arabic ? (conceptPair[concept].definition || '') : (conceptPair[concept].definitionEn || ''))}</p>
            </div>
            <input
                className="smp-concept-range"
                type="range"
                min={0}
                max={1}
                step={1}
                value={concept}
                aria-label={arabic ? 'اختر طرف المفهوم' : 'Choose the end of the concept'}
                onChange={(event) => setConcept(Number(event.target.value))}
            />
            {/* The two ends are buttons as well as a slider: a tap has to work even where dragging
                the range does not, and a control that only looks interactive is worse than none. */}
            <div className="smp-concept-ends">
                {[0, 1].map((side) => <button
                    type="button"
                    key={side}
                    className={`smp-concept-end${concept === side ? ' is-on' : ''}`}
                    aria-pressed={concept === side}
                    onClick={() => setConcept(side)}
                >{arabic ? conceptPair[side].ar : conceptPair[side].en}</button>)}
            </div>
            <p className="smp-concept-note">{arabic
                ? 'المصطلحان من قاموس المادة (شابتر 1 و3) — الشابتر ده مالوش زوج متقابل في القاموس.'
                : 'Both terms come from the subject glossary (chapters 1 and 3). This chapter has no contrasting pair of its own in it.'}</p>
        </section>}

        {cardEntry && <section className="smp-cards" aria-label={arabic ? 'كروت المراجعة' : 'Flashcards'}>
            <div className="smp-cards-head">
                <h2 className="smp-cards-h">{arabic ? 'كروت المراجعة' : 'Flashcards'}</h2>
                <span className="smp-cards-n">{card + 1} / {chapterTerms.length}</span>
            </div>
            <div
                className={`smp-card-face${flipped ? ' is-flipped' : ''}`}
                role="button"
                tabIndex={0}
                onClick={() => setFlipped((f) => !f)}
                onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setFlipped((f) => !f); } }}
                onTouchStart={(event) => { touchX = event.touches[0]?.clientX ?? 0; }}
                onTouchEnd={(event) => {
                    const end = event.changedTouches[0]?.clientX ?? touchX;
                    if (Math.abs(end - touchX) > 40) stepCard(end < touchX ? 1 : -1);
                }}
            >
                <p className="smp-card-term" dir={arabic ? 'rtl' : 'ltr'}>{arabic ? cardEntry.ar : cardEntry.en}</p>
                {flipped
                    ? <p className="smp-card-def" dir={arabic ? 'rtl' : 'ltr'}>{hi(arabic ? (cardEntry.definition || '') : (cardEntry.definitionEn || ''))}</p>
                    : <p className="smp-card-tap">{arabic ? 'دوس على الكارت تشوف التعريف' : 'Tap the card to see the definition'}</p>}
            </div>
            <div className="smp-cards-foot">
                <button type="button" className="smp-card-btn" onClick={() => stepCard(-1)} aria-label={arabic ? 'الكارت اللي قبله' : 'Previous card'}>‹</button>
                <span className="smp-cards-hint">{arabic ? 'اسحب يمين أو شمال' : 'Swipe left or right'}</span>
                <button type="button" className="smp-card-btn" onClick={() => stepCard(1)} aria-label={arabic ? 'الكارت اللي بعده' : 'Next card'}>›</button>
            </div>
        </section>}

        <section className="smp-end">
            <h2 className="smp-end-h">{arabic ? 'آخر الشابتر' : 'End of the chapter'}</h2>
            <ul className="smp-takeaways">
                {sections.slice(-3).map((section) => <li key={section.index}>
                    <b>{arabic ? section.headingAr : section.headingEn}</b>
                    <span>{hi(keyLine(section.index) || (arabic ? '' : ''))}</span>
                </li>)}
            </ul>
            <button type="button" className="smp-btn smp-btn-cyan" onClick={() => setDone(Object.fromEntries(sections.map((x) => [x.index, true])))}>
                {arabic ? 'علّم الشابتر كامل كخلاص' : 'Mark the chapter complete'}
            </button>
            <a className="smp-next" href={`/${SUBJECT}/${SUBJECT}-ch06`}>
                <span className="smp-next-tag">{arabic ? 'الشابتر اللي بعده' : 'Next chapter'}</span>
                <span className="smp-next-t">{arabic ? 'الشابتر السادس في التشريح' : 'Anatomy, chapter six'}</span>
                <span className="smp-next-a" aria-hidden="true">→</span>
            </a>
        </section>

        {atlas && (() => {
            /* The panel stays empty until the reader reaches a section that has a drawing: opening on a
               drawing from section 27 while the reader is on section 1 reads as broken. */
            const withFigure = figures.filter((figure) => typeof figure.section === 'number' && figure.section <= current);
            const figure = withFigure.length ? withFigure[withFigure.length - 1] : null;
            if (!figure) return <aside className="smp-atlas is-empty" aria-label={arabic ? 'الأطلس المصغّر' : 'Mini atlas'}>
                <div className="smp-atlas-head">
                    <span className="smp-atlas-t">{arabic ? 'الأطلس المصغّر' : 'Mini atlas'}</span>
                    <button type="button" className="smp-atlas-x" aria-label={arabic ? 'إغلاق' : 'Close'} onClick={() => setAtlas(false)}>×</button>
                </div>
                <p className="smp-atlas-note">{arabic ? 'الرسم بيظهر لما توصل للقسم اللي فيه رسم.' : 'The drawing appears when you reach the section that has one.'}</p>
            </aside>;
            return <aside className="smp-atlas" aria-label={arabic ? 'الأطلس المصغّر' : 'Mini atlas'}>
                <div className="smp-atlas-head">
                    <span className="smp-atlas-t">{arabic ? `رسم القسم ${(figure.section ?? 0) + 1}` : `Drawing for section ${(figure.section ?? 0) + 1}`}</span>
                    <button type="button" className="smp-atlas-x" aria-label={arabic ? 'إغلاق' : 'Close'} onClick={() => setAtlas(false)}>×</button>
                </div>
                <div className="smp-atlas-media"><img src={figureInline[figure.url] ?? ''} alt={figure.caption} /></div>
                <p className="smp-atlas-cap">{arabic ? figure.caption : (enCaptions[figure.url] ?? '')}</p>
                {(figure.labels || []).length > 0 && <ul className="smp-atlas-labels">
                    {(figure.labels || []).map((label, i) => <li key={i}>{arabic ? label.ar : label.en}</li>)}
                </ul>}
                <p className="smp-atlas-note">{arabic ? 'الرسم مش موشّر على جزء معيّن: مفيش في المحتوى ربط بين الفقرة وجزء من الرسم، فمفيش تظليل.' : 'Nothing on the drawing is lit: the content has no mapping from a paragraph to a part of the drawing, so there is nothing to light.'}</p>
            </aside>;
        })()}

        {draft && <button type="button" className="smp-save" style={{ left: draft.x, top: draft.y }} onClick={saveMark}>
            {arabic ? 'احفظ التحديد' : 'Save highlight'}
        </button>}

        {term && <div className="smp-term" style={{ left: term.x, top: term.y }} role="dialog" aria-label={arabic ? 'تعريف المصطلح' : 'Term definition'}>
            <button type="button" className="smp-term-x" aria-label={arabic ? 'إغلاق' : 'Close'} onClick={() => setTerm(null)}>×</button>
            <p className="smp-term-t" dir={arabic ? 'rtl' : 'ltr'}>{arabic ? term.entry.ar : term.entry.en}</p>
            {arabic && <p className="smp-term-alt" dir="ltr">{term.entry.en}</p>}
            <p className="smp-term-d">{hi(arabic ? (term.entry.definition || '') : (term.entry.definitionEn || ''))}</p>
        </div>}

        <footer className="smp-foot">
            <p>{arabic ? 'نموذج تصميم لشابتر واحد، على مساره الخاص. باقي المكتبة زي ما هي.' : 'A design sample for one chapter, at its own address. The rest of the library is untouched.'}</p>
        </footer>
    </div>;
};

const SampleRoute = () => {
    const path = typeof window === 'undefined' ? '' : window.location.pathname.replace(/\/+$/, '');
    return /\/sample\/subject$/.test(path) ? <SampleSubject /> : <SampleChapter />;
};

export default SampleRoute;
