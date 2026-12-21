import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { chaptersContent, type Section } from './chapter';
import { subjectIndexes } from './subjects';
import { chapterVideos } from './videos';
import { arabicVideos } from './videos-ar';
import { chapterQuiz } from './quiz';
import type { RichChapter, RichBlock } from './content/histology';
import { loadChapters, loadChapterText, loadAll, loadSubject, allLoaded, allChapterMaps, ensureFigureInline, ensureFiguresFor, loadSubjectFigures, type ChapterMap } from './content/lazy';
import { chapterEnLoaders } from './content/chapter-loaders';
import { SITE_VERSION, CONTENT_UPDATED, arabicDate, libraryStats, sourcesIndex, OWNER_NAME } from './site';
import { subjectCovers, coverImage, loadCovers } from './covers';
import clinicHero from './photos/clinic-hero.webp';
import clinicRamatGan from './photos/clinic-ramat-gan.webp';
import clinicDubai from './photos/clinic-dubai.webp';
import clinicFranklin from './photos/clinic-franklin.webp';
import clinicNcChair from './photos/clinic-nc-chair.webp';
import clinicWindowChair from './photos/clinic-window-chair.webp';
import clinicKarelia from './photos/clinic-karelia.webp';
import clinicAoude from './photos/clinic-aoude.webp';
import { searchChapters, searchGlossary, warmSearchBodies, loadGlossaries, glossariesLoaded } from './chapterSearch';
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
import { catalog, yearLine, subjectOf, histologyList, anatomyList, biologyList, hospitalList, physiologyList, biochemistryList, humanRightsList, qualityList, englishList, chemistryList, subjectChapterLists } from './catalog';
import { clearUser, loadUser, saveUser, storageAvailable, type User } from './user';
import { ENTRY_KEY, parseEntry, serialiseEntry, readEntryLocal, writeEntryLocal, clearEntryLocal, readGateSkipped, writeGateSkipped } from './entry';
import { keepProfile, readProfile, remembersProfile, writeProfile } from './session';
import { shelves, shelfOf, type BookEntry } from './books';
import { openBooks, type OpenBook } from './books-open';
import { egyptSources } from './sources-egypt';
import curriculum from './curriculum.json';
import yearOnePlan from './content/year1-plan.json';
import { bookPreviews, previewUrl } from './book-previews';

import { loadNightRows, loadBankRows, loadGlossTerms } from './content/sheets';
import { chapterPdf } from './downloads';
import { buildPaper, chapterPool, examPool, type ExamQuestion } from './exam';
import { allCards, boxOf, deckOf, decksNow, loadDecks, dueOf, dueCount, TODAY, isDue, nextCard, type Card, type Grade } from './cards';
import { CARD_COUNT } from './content/card-count';
import { figureInline } from './content/figures-inline';
import enFigureCaptions from './content/figure-captions-en.json';
import EpitheliumTypes from './figures/EpitheliumTypes';
import logo from './photos/dv-logo-alpha.webp';
import logoHeader from './photos/dv-logo-alpha.png';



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
    const ready = Boolean(chaptersContent[chapter.id]);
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

function Brand({ onEditProfile, onSignup }: { onEditProfile?: () => void; onSignup?: () => void }) {
    const [open, setOpen] = useState(false);
    return <>
        <header className="dv-brand dv-top">
            {/* Right to left: the wordmark sits on the right, the menu on the left, as in the reference. */}
            <span className="dv-top-mark">
                <img className="dv-top-logo" src={logoHeader} alt="Dentaverse Library" width={30} height={30} />
                <span className="dv-top-mark-text">
                    <span className="dv-top-mark-en">DENTAVERSE LIBRARY</span>
                    <span className="dv-top-mark-ar">Dr Abdullah</span>
                </span>
            </span>
            <span className="dv-top-actions">
                {onSignup && <button type="button" className="dv-signup-jump" onClick={onSignup}>سجّل اسمك</button>}
                <button type="button" className="dv-menu-btn" aria-label="القائمة" onClick={() => setOpen((value) => !value)}>
                    <span /><span /><span />
                </button>
            </span>
        </header>
        {open && <nav className="dv-menu">
            <Link to="/" onClick={() => setOpen(false)}>الرئيسية</Link>
            <Link to="/books" onClick={() => setOpen(false)}>الكتب</Link>
            <Link to="/exam" onClick={() => setOpen(false)}>الامتحان</Link>
            <Link to="/cards" onClick={() => setOpen(false)}>كروت المراجعة</Link>
            <Link to="/today" onClick={() => setOpen(false)}>خطة المذاكرة</Link>
            <Link to="/homework" onClick={() => setOpen(false)}>واجب الأسبوع</Link>
            <Link to="/progress" onClick={() => setOpen(false)}>تقدّمي</Link>
            <Link to="/about" onClick={() => setOpen(false)}>عن المشروع</Link>
            <Link to="/sources" onClick={() => setOpen(false)}>المصادر</Link>
            {catalog[0].subjects.map((subject) => <Link key={subject.key} to={subject.route} onClick={() => setOpen(false)}>{subject.en}</Link>)}
            {onEditProfile && <button type="button" className="dv-menu-edit" onClick={() => { setOpen(false); onEditProfile(); }}>تعديل بياناتك</button>}
        </nav>}
    </>;
}

function BookItem({ book }: { book: BookEntry }) {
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
                <div className="dv-book-thumbs">
                    {preview.files.map((file) => <img key={file} src={previewUrl(file)} alt={`صفحة من ${book.title}`} width={400} height={520} loading="lazy" decoding="async" />)}
                </div>
                <p className="dv-book-credit"><span dir="ltr">{preview.credit}</span>{preview.nc && <span className="dv-book-nc">المعاينة للاستخدام غير التجاري فقط</span>}</p>
            </details>}
        </div>
    </article>;
}

function BooksShelf({ shelfKey }: { shelfKey: string }) {
    const shelf = shelfOf(shelfKey);
    if (!shelf) return null;
    return <Group label={shelf.en} heading={shelf.ar}>
        <div className="dv-books-grid">
            {shelf.books.map((book) => <BookItem key={book.title} book={book} />)}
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
            <div className="dv-book-thumbs">
                {preview.files.map((file) => <img key={file} src={previewUrl(file)} alt={`صفحة من ${book.title}`} width={400} height={520} loading="lazy" decoding="async" />)}
            </div>
            <p className="dv-book-credit"><span dir="ltr">{preview.credit}</span>{preview.nc && <span className="dv-book-nc">المعاينة للاستخدام غير التجاري فقط</span>}</p>
        </details>}
        <div className="dv-lib-actions">
            <a className="file-button is-compact" data-variant="primary" href={book.downloadUrl} target="_blank" rel="noopener noreferrer">تحميل PDF</a>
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
                        <span className="dv-year-subject-ar">{subject.ar || subject.en}</span>
                        <span className={`dv-year-tag is-${subject.type === 'major' ? 'major' : 'minor'}`}>{subject.type === 'major' ? 'تخصصية' : 'عامة'}</span>
                        <span className="dv-year-wip">تحت الإنشاء</span>
                    </div>
                    <span className="dv-year-subject-en">{subject.en}{subject.code ? ` · ${subject.code}` : ''}</span>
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
    useEffect(() => {
        if (trimmed.length < 2 || loaded) return;
        let live = true;
        Promise.all([loadAll(), glossariesLoaded() ? Promise.resolve() : loadGlossaries()])
            .then(() => { if (live) setLoaded(true); });
        return () => { live = false; };
    }, [trimmed, loaded]);
    const hits = trimmed.length > 0 ? (loaded ? searchChapters(trimmed) : []) : [];
    /* The glossaries answer too: the Arabic headword, the Latin name, and every alternative name
       the entry carries, so «تحليل الوظيفة» finds «تحليل العمل» and lands on the entry itself. */
    const terms = trimmed.length > 0 ? (loaded ? searchGlossary(trimmed) : []) : [];
    return <div className="dv-search">
        {/* The button sits in the row, not on top of it: an absolutely positioned button floated
            over the third result of an open list and swallowed the tap. */}
        <div className="dv-search-row">
            <input
                className="dv-search-input"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="ابحث عن شابتر أو مصطلح"
                aria-label="ابحث في المكتبة"
                autoComplete="off"
            />
            <button type="button" className="dv-search-go" onClick={() => setQuery((value) => value.trim())}>دور</button>
        </div>
        {trimmed.length > 0 && <div className="dv-search-results">
            {!loaded
                ? <p className="dv-search-empty">بيدوّر في المكتبة…</p>
                : hits.length === 0 && terms.length === 0
                ? <p className="dv-search-empty">مفيش حاجة بالاسم ده ولا جوه نص الشباتر ولا في المسارد</p>
                : <>
                    {terms.map((term) => <Link
                        key={`term-${term.subjectKey}-${term.termEn}-${term.termAr}`}
                        className="dv-search-hit is-term"
                        to={`/${term.subjectKey}/glossary?q=${encodeURIComponent(term.termAr)}`}
                    >
                        <span className="dv-search-hit-ar">{term.termAr}</span>
                        <span className="dv-search-hit-en" dir="ltr">{term.termEn}</span>
                        <span className="dv-search-hit-sub">مصطلح في مسرد {term.subjectAr}</span>
                        {term.aliases.length > 0 && <span className="dv-search-hit-alias">ويُسمى كمان: {term.aliases.join(' · ')}</span>}
                    </Link>)}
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
   picture. The reference screen opens on exactly this: one clinic, then the words. */
const heroSlides = [
    { image: clinicHero, label: 'عيادة أسنان', alt: 'غرفة علاج في عيادة أسنان جامعية: كراسي وأجهزة وحوض', credit: 'Valentin · CC BY-SA 3.0 · Wikimedia Commons' },
    { image: clinicRamatGan, label: 'عيادة أسنان', alt: 'غرفة علاج في عيادة أسنان: كرسي ووحدة وأجهزة على المنضدة', credit: 'Rakoon · CC0 · Wikimedia Commons' },
    { image: clinicDubai, label: 'عيادة أسنان', alt: 'غرفة علاج حديثة بكرسيين وأجهزة تعقيم', credit: 'Challiyan · CC BY-SA 4.0 · Wikimedia Commons' },
    { image: clinicFranklin, label: 'عيادة أسنان', alt: 'مدخل عيادة أسنان وممر السيارات أمامها', credit: 'Harrison Keely · CC BY 4.0 · Wikimedia Commons' },
    { image: clinicNcChair, label: 'عيادة أسنان', alt: 'غرفة علاج بكرسي مغطى وخزائن خشبية', credit: 'Harrison Keely · CC BY 4.0 · Wikimedia Commons' },
    { image: clinicWindowChair, label: 'عيادة أسنان', alt: 'كرسي أسنان جانب الشباك وأجهزة على حاملة', credit: 'Shixart1985 · CC BY 2.0 · Wikimedia Commons' },
    { image: clinicKarelia, label: 'عيادة أسنان', alt: 'غرفة علاج بكرسيين ومصباح وأجهزة على المنضدة', credit: 'Igor Georgievskiy · CC BY-SA 4.0 · Wikimedia Commons' },
    { image: clinicAoude, label: 'عيادة أسنان', alt: 'غرفة علاج حديثة بكرسي ومصباح وحوض', credit: 'Jeangagnon · CC BY-SA 4.0 · Wikimedia Commons' },
];

/* ---- النهاردة: what the student's own record says today holds ---------------------- */
function DailyCard() {
    const progress = useChapterProgress();
    const counts = statusCounts(ALL_CHAPTER_IDS);
    /* Due today, counted from the record instead of from the decks: a card never seen is due, and a
       seen one is due when its box says so. The ten glossaries stay off the home screen this way. */
    const state = cardsState();
    const seen = Object.keys(state).length;
    const due = Math.max(0, CARD_COUNT - seen) + Object.values(state).filter((value) => dueOf(value) <= TODAY()).length;
    const open = Math.max(0, counts.total - counts.finished);

    if (counts.started === 0) {
        /* The card opens on a different chapter on every visit, walking the ones not finished
           yet instead of always pointing at the same first chapter. */
        const fresh = ALL_CHAPTERS.filter((row) => !progress.isDone(row.id));
        const pick = fresh[visitIndex() % Math.max(1, fresh.length)] ?? ALL_CHAPTERS[0];
        return <section className="dv-day is-new">
            <span className="dv-day-kicker">ابدأ من هنا</span>
            <h2 className="dv-day-h">{pick.ar}</h2>
            <p className="dv-day-t">{plural(counts.total, 'شابتر واحد', 'شابترين', 'شباتر', 'شابتر')} و{plural(CARD_COUNT, 'كارت مراجعة واحد', 'كارتا مراجعة', 'كروت مراجعة', 'كارت مراجعة')} مستنيينك. {pick.subjectEn} · {pick.en} — الشابتر بياخد ربع ساعة، والكويز في آخره بيقولك فهمت منه قد إيه.</p>
            <Link className="dv-day-btn" to={`/${pick.subjectKey}/${pick.id}`}>افتح الشابتر</Link>
        </section>;
    }

    const done = open === 0;
    return <section className="dv-day">
        <div className="dv-day-top">
            <span className="dv-day-kicker">النهاردة</span>
            <span className="dv-day-streak">خلصت <bdi>{dvNum(counts.finished)}</bdi> من <bdi>{dvNum(counts.total)}</bdi></span>
        </div>
        <h2 className="dv-day-h">{done ? 'الشباتر خلصت كلها' : <><bdi>{dvNum(open)}</bdi> شابتر لسه مفتوح</>}</h2>
        <p className="dv-day-t">{due > 0
            ? <><bdi>{dvNum(due)}</bdi> كارت مستحق للمراجعة النهاردة</>
            : 'مفيش كروت مستحقة النهاردة — جدد المراجعة وقت ما تحب'}</p>
        <div className="dv-day-bar"><span style={{ width: `${counts.total > 0 ? Math.round((counts.finished / counts.total) * 100) : 0}%` }} /></div>
        <div className="dv-day-actions">
            <Link className="dv-day-btn" to={done ? '/cards' : '/today'}>{done ? 'راجع الكروت' : 'ابدأ الجلسة'}</Link>
            <Link className="dv-day-btn is-ghost" to="/exam">امتحن نفسك</Link>
        </div>
    </section>;
}

/* ---- the app's own tab bar: the four places a student moves between ------------------ */
function TabBar({ route }: { route: string }) {
    const tabs = [
        { to: '/', label: 'الرئيسية', glyph: '\u2302' },
        { to: '/exam', label: 'المحاكي', glyph: '\u2713' },
        { to: '/cards', label: 'الكروت', glyph: '\u25ad' },
        { to: '/progress', label: 'تقدّمي', glyph: '\u25d4' },
    ];
    const here = (to: string) => (to === '/' ? route === '/' || route.startsWith('/c/') : route === to || route.startsWith(`${to}/`));
    return <nav className="dv-tabbar" aria-label="التنقل">
        {tabs.map((tab) => <Link key={tab.to} className={`dv-tab${here(tab.to) ? ' is-on' : ''}`} to={tab.to}>
            <span className="dv-tab-glyph" aria-hidden="true">{tab.glyph}</span>
            <span className="dv-tab-label">{tab.label}</span>
        </Link>)}
    </nav>;
}

function Home({ user, canStore }: { user: User | null; canStore: boolean }) {
    /* The card photographs are 1.1 MB of inlined data; the home screen is the only place that
       draws them, so it is the only place that asks for them. */
    const [, setCoversIn] = useState(0);
    useEffect(() => { void loadCovers().then(() => setCoversIn((n) => n + 1)); }, []);
    const [year, setYear] = useState(1);
    /* One photograph per visit: the pool is fixed, the choice is not. */
    const hero = heroSlides[visitIndex() % heroSlides.length];
    const [subjectFilter, setSubjectFilter] = useState('all');
    const current = catalog.find((item) => Number(item.id.replace('year-', '')) === year);
    const readySubjects = current ? current.subjects.filter((subject) => subject.ready > 0) : [];
    /* The reference screen puts Anatomy first, and in a right-to-left grid the first card sits on
       the right. Everything else keeps the catalogue order. */
    const live = readySubjects
        .filter((subject) => subjectFilter === 'all' || subject.key === subjectFilter)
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
        <DailyCard />
        <div className="dv-hero">
            <img
                key={hero.label}
                className="dv-hero-img is-active"
                src={hero.image}
                alt={hero.alt}
                loading="lazy"
                decoding="async"
            />
            <span className="dv-hero-shade" aria-hidden="true" />
            <span className="dv-hero-credit">{hero.credit}</span>
        </div>

        <div className="dv-intro">
            <span className="dv-eyebrow"><i className="dv-eyebrow-square" aria-hidden="true" />كتب وملخصات لطلبة طب الأسنان</span>
                <h1 className="dv-headline">بتصوّر السلايدات<br />وترجع البيت مش فاهم حاجة؟</h1>
        </div>

        <ChapterSearch />

        <div className="dv-filters">
            <label className="dv-pill dv-pill-select">
                <span className="dv-sr">السنة</span>
                <select value={String(year)} onChange={(event) => { setYear(Number(event.target.value)); setSubjectFilter('all'); }}>
                    {[1, 2, 3, 4, 5].map((n) => <option key={n} value={String(n)}>{YEAR_LABEL[n]}</option>)}
                </select>
                <b aria-hidden="true">▾</b>
            </label>
            {yearReady > 0 && <label className="dv-pill dv-pill-select">
                <span className="dv-sr">المادة</span>
                <select value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value)}>
                    <option value="all">كل المواد</option>
                    {readySubjects.map((subject) => <option key={subject.key} value={subject.key}>{subject.en}</option>)}
                </select>
                <b aria-hidden="true">▾</b>
            </label>}
        </div>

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

        {year === 1 && <div className="dv-sectionhead">
            <h2 className="dv-sectiontitle">{subjectFilter === 'all' ? `مواد ${current?.label ?? yearLabel}` : (readySubjects.find((subject) => subject.key === subjectFilter)?.en ?? 'المواد')}</h2>
            <Link className="dv-sectionlink" to="/books">كل المواد —</Link>
        </div>}

        {year !== 1
            ? <YearPage year={year} />
            : live.length === 0
            ? <p className="dv-empty">{readySubjects.length === 0
                ? `السنة دي لسه مفيش فيها مواد على الموقع. اللي نزل: ${catalog[0].label}.`
                : 'المادة دي مش في السنة المختارة. غيّر السنة أو اختار «كل المواد».'}</p>
            : <div className="dv-subjects-grid">
                {live.map((subject) => {
                    const cover = subjectCovers.find((item) => item.key === subject.key);
                    const books = booksForSubject(subject.key);
                    return <Link key={subject.key} className="dv-subject-card" to={subject.route}>
                        {cover && coverImage(cover.key)
                            ? <img className="dv-subject-card-img" src={coverImage(cover.key)} alt={cover.alt} loading="lazy" decoding="async" />
                            : <span className="dv-subject-card-img is-plain" aria-hidden="true"><i className="dv-subject-glyph" /></span>}
                        <span className="dv-subject-card-body">
                            {/* Arabic first: the title is the Arabic subject name, the subtitle the English one. */}
                            <span className="dv-subject-card-ar">{subject.ar}</span>
                            <span className="dv-subject-card-en">{subject.en}</span>
                            {/* The badge used to be pinned to one subject by key, so a card told a
                                visitor there was nothing to read while eight chapters sat behind it.
                                Both lines now come from the numbers and from the subject's own note. */}
                            {subject.chapters > subject.ready && <span className="dv-wip-badge">فاضل {dvNum(subject.chapters - subject.ready)} شابتر</span>}
                            {subject.note && <span className="dv-wip-note">{subject.note}</span>}
                            <CountLine books={books} chapters={subject.ready} />
                        </span>
                    </Link>;
                })}
            </div>}

        <div className="dv-intro dv-intro-below">
                {user && user.name && <span className="dv-hello">أهلاً يا {user.name}</span>}
                <span className="dv-intro-line">{yearReady > 0
                    ? `${yearLabel} طب أسنان: ${plural(yearSubjects, 'مادة واحدة', 'مادتين', 'مواد', 'مادة')} و${plural(yearReady, 'شابتر واحد', 'شابترين', 'شابتر', 'شابتر')} جاهز${yearPlanned > yearReady ? ` من ${dvNum(yearPlanned)} في اللائحة` : ''}، شرح بالعربي وكل مصطلح جنبه بالإنجليزي، بمصادر مفتوحة مرخّصة وأسئلة بتعليل.`
                    : `${yearLabel} طب أسنان: ${plural(yearSubjects, 'مادة واحدة', 'مادتين', 'مواد', 'مادة')} في اللائحة${yearPlanned > 0 ? `، و${plural(yearPlanned, 'شابتر واحد', 'شابترين', 'شابتر', 'شابتر')} متوقع` : ''}، ولسه مفيش شابتر جاهز فيها. اللي جاهز للقراءة دلوقتي ${plural(homeStats.chapters, 'شابتر واحد', 'شابترين', 'شابتر', 'شابتر')} في سنة أولى.`}</span>
                        </div>

        <div className="dv-stats">
            <span className="dv-stat"><b>{dvNum(yearSubjects)}</b><span>مادة في {yearLabel}</span></span>
            <span className="dv-stat"><b>{dvNum(yearReady)}</b><span>شابتر جاهز</span></span>
            {yearReady === 0 && yearPlanned > 0 && <span className="dv-stat"><b>{dvNum(yearPlanned)}</b><span>شابتر متوقع</span></span>}
            <span className="dv-stat"><b>{dvNum(homeStats.sources)}</b><span>مصدر في المكتبة</span></span>
            <span className="dv-stat"><b>{dvNum(openBooks.length)}</b><span>كتاب في المواد</span></span>
        </div>

        <ProgressStrip />

        <ContinueCard />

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

        <div className="dv-clinical">
            <span className="dv-clinical-h">المواد السريرية</span>
            <span className="dv-clinical-sub">قريبًا: ملخصات من إعدادي</span>
        </div>

        <div className="dv-legend">
            <span><i className="dv-legend-dot" />شرح كامل بالعربي ومصطلحاته بالإنجليزي</span>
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
type BankChapter = { title_ar: string; title_en: string; chapter_number: number; mcq: { stem: string; options: string[]; answer_index: number; answer_text?: string; explanation: string }[]; essays?: { q: string; a: string }[] };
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
    return <NightSheetBody rows={rows} subjectAr={subjectAr} />;
}

function NightSheetBody({ rows, subjectAr }: { rows: [string, NightSheet][]; subjectAr: string }) {
    if (rows.length === 0) return <MissingState title="الحتة دي لسه بتتكمل" line="ورقة ليلة الامتحان مش منزّلة للمادة دي لسه." />;
    return <div className="dv-extra">
        <h1 className="dv-extra-h">ليلة الامتحان</h1>
        <p className="dv-extra-note">{subjectAr} · {arDigits(rows.length)} شابتر في ورقة واحدة: النقط اللي بتتقال{rows.some(([, sheet]) => sheet.numbers.length > 0) ? '، الأرقام اللي تتحفظ' : ''}، والأخطاء اللي بتتكرر. دوس على الشابتر يفتح.</p>
        {rows.map(([id, sheet]) => <details className="dv-extra-card" key={id}>
            <summary className="dv-extra-sum">
                <span className="dv-extra-n">{arDigits(sheet.chapter_number)}</span>
                <span className="dv-extra-t">{sheet.title_ar}</span>
                <span className="dv-extra-en">{sheet.title_en}</span>
            </summary>
            <h4 className="dv-extra-sub">النقط</h4>
            <ul className="dv-extra-list">{sheet.points.map((point, index) => <li key={index}>{point}</li>)}</ul>
            {sheet.numbers.length > 0 && <>
                <h4 className="dv-extra-sub">أرقام لازم تحفظها</h4>
                <ul className="dv-extra-list">{sheet.numbers.map((item, index) => <li key={index}>{item}</li>)}</ul>
            </>}
            {sheet.traps.length > 0 && <>
                <h4 className="dv-extra-sub">أخطاء بتتكرر</h4>
                <ul className="dv-extra-list is-trap">{sheet.traps.map((item, index) => <li key={index}>{item}</li>)}</ul>
            </>}
            {sheet.final_line && <p className="dv-extra-final">{sheet.final_line}</p>}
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
    if (rows.length === 0) return <MissingState title="الحتة دي لسه بتتكمل" line="بنك الأسئلة مش منزّل للمادة دي لسه." />;
    const total = rows.reduce((sum, [, chapter]) => sum + chapter.mcq.length, 0);
    const essays = rows.reduce((sum, [, chapter]) => sum + (chapter.essays?.length ?? 0), 0);
    return <div className="dv-extra">
        <h1 className="dv-extra-h">بنك الأسئلة</h1>
        {/* A student revising on paper had no way to get these questions off the screen, so the
            bank carries its own print. The answers sit behind «الإجابة» and stay off the paper,
            which is what a question sheet is for. */}
        <div className="dv-bank-print">
            <PrintButton />
            <span className="dv-bank-print-note">الأسئلة بتطبع، والإجابة والتعليل مطويين تحت كل سؤال ومش بيطلعوا في الورق.</span>
        </div>
        <p className="dv-extra-note">{subjectAr} · {arDigits(total)} سؤال اختيار من متعدد و{arDigits(essays)} سؤال مقالي، مجموعين على شابتراتهم. الإجابة والتعليل تحت زرار «الإجابة».</p>
        {rows.map(([id, chapter]) => <section className="dv-extra-card is-open" key={id}>
            <h2 className="dv-extra-chapter"><span className="dv-extra-n">{arDigits(chapter.chapter_number)}</span> {chapter.title_ar}</h2>
            {chapter.mcq.map((item, index) => <div className="dv-bank-q" key={index}>
                <p className="dv-bank-stem">{arDigits(index + 1)}. {item.stem}</p>
                <ol className="dv-bank-options">{item.options.map((option, at) => <li key={at}>{option}</li>)}</ol>
                <details className="dv-bank-answer">
                    <summary>الإجابة</summary>
                    <p className="dv-bank-right">{item.answer_text ?? item.options[item.answer_index]}</p>
                    <p className="dv-bank-why">{item.explanation}</p>
                </details>
            </div>)}
            {(chapter.essays?.length ?? 0) > 0 && <>
                <h3 className="dv-extra-sub">أسئلة مقالية</h3>
                {chapter.essays!.map((essay, index) => <div className="dv-bank-q" key={`e-${index}`}>
                    <p className="dv-bank-stem">{essay.q}</p>
                    <details className="dv-bank-answer"><summary>الإجابة</summary><p className="dv-bank-why">{essay.a}</p></details>
                </div>)}
            </>}
        </section>)}
    </div>;
}

/* ---- المسرد: one alphabetical list for the subject ---- */
function Glossary({ source = 'histology', terms: termsProp, subjectAr = 'هيستولوجي' }: { source?: string; terms?: GlossTerm[]; subjectAr?: string }) {
    const [fetched, setFetched] = useState<GlossTerm[] | null>(null);
    useEffect(() => {
        if (termsProp) return undefined;
        let live = true;
        void loadGlossTerms(source).then((terms) => { if (live) setFetched(terms as unknown as GlossTerm[]); });
        return () => { live = false; };
    }, [source, termsProp]);
    const terms = termsProp ?? fetched;
    if (!terms) return <p className="dv-loading-note">بيجهّز المسرد…</p>;
    return <GlossaryBody terms={terms} subjectAr={subjectAr} />;
}

function GlossaryBody({ terms, subjectAr }: { terms: GlossTerm[]; subjectAr: string }) {
    /* A search hit links here with ?q=, so the reader lands on that entry instead of on eight
       hundred rows. Typing in the box then takes over. */
    const location = useLocation();
    const seed = new URLSearchParams(location.search).get('q') ?? '';
    const [query, setQuery] = useState(seed);
    useEffect(() => { setQuery(new URLSearchParams(location.search).get('q') ?? ''); }, [location.search]);
    if (terms.length === 0) return <MissingState title="الحتة دي لسه بتتكمل" line="المسرد مش منزّل للمادة دي لسه." />;
    /* The glossary runs to hundreds of terms on one page, so it answers as he types: the Arabic
       name, the Latin one, and «المينا» for «مينا» because the article is dropped on both sides. */
    const bare = (value: string) => normalise(value).replace(/(^|\s)ال/g, '$1');
    /* A term the chapters name but never explain has no definition; the note says how many do. */
    const defined = terms.filter((term) => (term.definition || '').trim().length > 0).length;
    const needle = bare(query);
    /* A second Arabic name for the same concept resolves to this entry: the student who meets
       «تاجي» in a slide and «إكليلي» here is looking at one thing, so the search finds it either way. */
    const shown = needle.length === 0 ? terms : terms.filter((term) => bare(`${term.ar} ${term.en} ${(term.aliases || []).join(' ')}`).includes(needle));
    return <div className="dv-extra">
        <h1 className="dv-extra-h">المسرد</h1>
        <p className="dv-extra-note">{subjectAr} · {arDigits(terms.length)} مصطلح، بالعربي وجنبه اللاتيني أو الإنجليزي{defined === terms.length ? ' وتعريفه' : `، و${arDigits(defined)} منهم بتعريف من نص الشابتر`}، وكل مصطلح مربوط بالشابتر اللي جاي منه.</p>
        <div className="dv-search">
            <input
                className="dv-search-input"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="دوّر على مصطلح بالعربي أو بالإنجليزي"
                aria-label="ابحث في المسرد"
                autoComplete="off"
            />
        </div>
        {needle.length > 0 && <p className="dv-gloss-count">
            {shown.length === 0 ? 'مفيش مصطلح بالاسم ده في المسرد' : `${arDigits(shown.length)} من ${arDigits(terms.length)} مصطلح`}
        </p>}
        {shown.map((term, index) => <div className="dv-gloss-row" key={index}>
            <p className="dv-gloss-head"><span className="dv-gloss-ar">{term.ar}</span><span className="dv-gloss-en" dir="ltr">{term.en}</span></p>
            {(term.aliases || []).length > 0 && <p className="dv-gloss-alias">ويُسمى كمان: {(term.aliases || []).join(' · ')}</p>}
            {(term.definition || '').trim().length > 0 && <p className="dv-gloss-def">{term.definition}</p>}
            <p className="dv-gloss-ch">{term.chapters.map((number) => `شابتر ${arDigits(number)}`).join(' · ')}</p>
        </div>)}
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
function ChapterAudio({ audio }: { audio: { src: string; seconds?: number; title?: string } }) {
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
            <span className="dv-audio-h">ملخص صوتي للشابتر</span>
            <span className="dv-audio-t">{playing ? `${clock(position)} من ${clock(length)}` : spoken(length)}</span>
        </span>
    </div>;
}

/* ---- مذاكرة النهاردة: three chapters a day, picked from what is still unread ---- */
/* ---- exam simulator: the student picks the chapters, the number and the clock ------- */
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
        const hit = clean.match(/^(.*?)\/(?:print|exam|books|about|sources|today|histology|anatomy|biology|physiology|biochemistry|hospital-management|human-rights|quality-in-dentistry|english|chemistry)(?:\/|$)/);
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
    const [review, setReview] = useState(false);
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
                const id = `${key}|${item.chapter}`;
                map[id] = (map[id] ?? 0) + 1;
            });
        });
        return map;
    }, [scopeKey, withFigures]);

    /* A single subject narrows the pool by chapter; «كل المواد» narrows it by subject instead. */
    const chapterFilter = useMemo<Record<string, string[]> | null>(() => {
        if (subject === 'all' || !subject) return null;
        return chosen && chosen.length > 0 ? { [subject]: chosen } : null;
    }, [subject, chosen]);

    const pool = useMemo(
        () => chapterPool(scopeKeys, chapterFilter, withFigures),
        [scopeKey, chosen, withFigures, chapterFilter],
    );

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
    };

    const startExam = () => {
        const wanted = countPick === 'all' ? pool.length : Math.min(countPick, pool.length);
        const items = buildPaper({ subjects: scopeKeys, chapters: chapterFilter, count: wanted, seed: (Date.now() % 100000) + 1, withFigures });
        if (items.length === 0) return;
        begin(items, minutes > 0 ? minutes * 60 : null, false);
    };

    const finish = () => {
        const ok = paper.reduce((total, item, position) => total + (answers[position] === item.answer ? 1 : 0), 0);
        const used = Math.max(0, Math.round((Date.now() - startedAt.current) / 1000));
        setSpent(used);
        setDeadline(null);
        setStage('result');
        if (review || paper.length === 0) return;
        recordExam(subject, ok, paper.length);
        const ch: Record<string, [number, number]> = {};
        paper.forEach((item, position) => {
            const cell = ch[item.chapter] ?? [0, 0];
            cell[0] += answers[position] === item.answer ? 1 : 0;
            cell[1] += 1;
            ch[item.chapter] = cell;
        });
        recordExamRun({ at: dayKey(), s: subject, ok, total: paper.length, t: used, ch });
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
                <h1 className="dv-chapter-title">محاكي الامتحان</h1>
                <span className="dv-chapter-sub">اختار المادة</span>
            </div>
            <p className="dv-exam-lead">بعد المادة بتختار الشباتر وعدد الأسئلة والوقت. الأسئلة من بنك أسئلة المكتبة، من غير تكرار في نفس الجلسة، ومؤقّت بيعد لحد آخر سؤال.</p>
            <div className="dv-exam-subjects">
                {allSubjects.map((item) => <button key={item.key} type="button" className="dv-exam-subject" onClick={() => { setSubject(item.key); setChosen(null); setStage('setup'); }}>
                    <span className="dv-exam-subject-h">{item.en}</span>
                    <span className="dv-exam-subject-t">{plural(examPool(item.key).filter((question) => question.kind === 'mcq').length, 'سؤال واحد في البنك', 'سؤالين في البنك', 'أسئلة في البنك', 'سؤال في البنك')}</span>
                </button>)}
                <button type="button" className="dv-exam-subject" onClick={() => { setSubject('all'); setChosen(null); setStage('setup'); }}>
                    <span className="dv-exam-subject-h">كل المواد</span>
                    <span className="dv-exam-subject-t">امتحان شامل من كل مواد المكتبة</span>
                </button>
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
        const total = subject === 'all' ? 'كل المواد' : (subjectOf(subject)?.subject.en ?? '');
        return <>
            <div className="dv-chapter-head dv-plain">
                <h1 className="dv-chapter-title">محاكي الامتحان</h1>
                <span className="dv-chapter-sub">{total}</span>
            </div>
            <div className="dv-sim">
                <section className="dv-sim-block">
                    <h2 className="dv-sim-h">{subject === 'all' ? 'المواد' : 'الشباتر'}</h2>
                    <p className="dv-sim-t">{chosen === null ? `كل ${subject === 'all' ? 'المواد' : 'الشباتر'} داخلين. دوس على أي واحد تشيله.` : `${dvNum(pickedCount)} من ${dvNum(options.length)} داخلين.`}</p>
                    <div className="dv-sim-chips">
                        <button type="button" className={`dv-sim-chip${chosen === null ? ' is-on' : ''}`} onClick={() => setChosen(null)}>الكل</button>
                        {options.map((option) => <button
                            key={option.id}
                            type="button"
                            className={`dv-sim-chip${chosen === null || chosen.includes(option.id) ? ' is-on' : ''}`}
                            onClick={() => toggleChapter(option.id)}
                        >{option.label}<span className="dv-sim-chip-n">{dvNum(option.n)}</span></button>)}
                    </div>
                </section>
                <section className="dv-sim-block">
                    <h2 className="dv-sim-h">عدد الأسئلة</h2>
                    <p className="dv-sim-t">{available > 0 ? `${plural(available, 'سؤال واحد متاح', 'سؤالين متاحين', 'أسئلة متاحة', 'سؤال متاح')} من اللي مختاره.` : 'مفيش أسئلة في اللي مختاره. اختار شابتر تاني.'}</p>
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
                    <h2 className="dv-sim-h">الوقت</h2>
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
                    <h2 className="dv-sim-h">نوع الأسئلة</h2>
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
    const percent = examPercent(score, paper.length);
    const answered = answers.filter((value) => value >= 0).length;

    if (stage === 'result') {
        const perChapter: Record<string, [number, number]> = {};
        const perKind: Record<string, [number, number]> = {};
        paper.forEach((item, position) => {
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
        const wrong = paper.filter((item, position) => answers[position] !== item.answer);
        return <>
            <div className="dv-chapter-head dv-plain">
                <h1 className="dv-chapter-title">{review ? 'مراجعة الغلط' : 'نتيجة الامتحان'}</h1>
                <span className="dv-chapter-sub">{subject === 'all' ? 'كل المواد' : (subjectOf(subject)?.subject.en ?? '')}</span>
            </div>
            {/* Every number sits in its own <bdi>: an Arabic sentence with a Latin numeral in it
                is reordered by the browser otherwise, and «1 من 10» was reading as «10 من 1». */}
            <div className="dv-sim-score">
                <span className="dv-sim-score-n">جاوبت صح <bdi>{dvNum(score)}</bdi> من <bdi>{dvNum(paper.length)}</bdi></span>
                <span className="dv-sim-score-p"><bdi>{dvNum(percent)}%</bdi></span>
                <span className="dv-sim-score-s">جاوبت <bdi>{dvNum(answered)}</bdi> من <bdi>{dvNum(paper.length)}</bdi></span>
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
                            <span className="dv-quiz-review-q">{item.q}</span>
                            {!right && <span className="dv-quiz-answer">إجابتك: {answers[position] >= 0 ? item.options[answers[position]] : 'مش محددة'}</span>}
                            <span className="dv-quiz-correct">الصح: {item.options[item.answer]}</span>
                            <span className="dv-quiz-why">{item.why}</span>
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
        <p className="dv-quiz-q">{question.q}</p>
        <div className="dv-quiz-opts">
            {question.options.map((option, position) => <button
                key={option}
                type="button"
                className={`dv-quiz-opt${answers[index] === position ? ' is-picked' : ''}`}
                onClick={() => {
                    const updated = answers.slice();
                    updated[index] = position;
                    setAnswers(updated);
                }}
            >{option}</button>)}
        </div>
        <div className="dv-done-row">
            <button type="button" className="dv-done-btn is-no" disabled={index === 0} onClick={() => setIndex(index - 1)}>السابق</button>
            {last
                ? <button type="button" className="dv-done-btn is-yes" onClick={finish}>صحّح</button>
                : <button type="button" className="dv-done-btn is-yes" onClick={() => setIndex(index + 1)}>التالي</button>}
        </div>
        <div className="dv-sim-foot">
            <span>جاوبت <bdi>{dvNum(answered)}</bdi> من <bdi>{dvNum(paper.length)}</bdi></span>
            <button type="button" className="dv-sim-quit" onClick={finish}>صحّح وقفل</button>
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

    const due = dueCount(scoped, state);

    /* A cold load lands here before the decks exist; the page says it is preparing them instead of
       showing an empty subject list that looks like the library has no cards. */
    if (!decksReady) return <p className="dv-loading-note">بيجهّز الكروت…</p>;

    const startSession = () => {
        const pool = scoped.filter((card) => isDue(state[card.id]));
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
                <h1 className="dv-chapter-title">كروت المراجعة</h1>
                <span className="dv-chapter-sub">{subject === 'all' ? 'كل المواد' : (subjectOf(subject)?.subject.ar ?? '')}</span>
            </div>
            <div className="dv-exam-bar">
                <span className="dv-quiz-progress">كارت <bdi>{dvNum(index + 1)}</bdi> من <bdi>{dvNum(queue.length)}</bdi></span>
                <span className="dv-exam-kind">{(subjectChapterLists[card.subject] ?? []).find((item) => item.id === card.chapters[0])?.en ?? (subjectOf(card.subject)?.subject.en ?? '')}</span>
            </div>
            <div className="dv-card">
                <span className="dv-card-term">{card.ar || card.en}</span>
                {card.en && card.ar && <span className="dv-card-en" dir="ltr">{card.en}</span>}
                {flipped
                    ? <p className="dv-card-def">{card.definition}</p>
                    : <button type="button" className="dv-card-flip" onClick={() => setFlipped(true)}>اقلب الكارت</button>}
            </div>
            {flipped
                ? <div className="dv-card-grades">
                    <button type="button" className="dv-card-grade is-again" onClick={() => grade('again')}>تاني</button>
                    <button type="button" className="dv-card-grade is-hard" onClick={() => grade('hard')}>صعب</button>
                    <button type="button" className="dv-card-grade is-know" onClick={() => grade('know')}>حفظت</button>
                </div>
                : <div className="dv-done-row">
                    <button type="button" className="dv-done-btn is-yes" onClick={() => setFlipped(true)}>شوف التعريف</button>
                    <button type="button" className="dv-done-btn is-no" onClick={() => setStage('setup')}>اقفل</button>
                </div>}
            <div className="dv-sim-foot">
                <span>حفظت <bdi>{dvNum(tally.know)}</bdi> · صعب <bdi>{dvNum(tally.hard)}</bdi> · تاني <bdi>{dvNum(tally.again)}</bdi></span>
                <span>من <bdi>{dvNum(total)}</bdi></span>
            </div>
        </>;
    }

    if (stage === 'done') {
        return <>
            <div className="dv-chapter-head dv-plain">
                <h1 className="dv-chapter-title">خلصت الجلسة</h1>
                <span className="dv-chapter-sub">{subject === 'all' ? 'كل المواد' : (subjectOf(subject)?.subject.ar ?? '')}</span>
            </div>
            <div className="dv-sim-score">
                <span className="dv-sim-score-n">راجعت <bdi>{dvNum(total)}</bdi> كارت</span>
                <span className="dv-sim-score-s">حفظت <bdi>{dvNum(tally.know)}</bdi></span>
                <span className="dv-sim-score-s">صعب <bdi>{dvNum(tally.hard)}</bdi></span>
                <span className="dv-sim-score-s">تاني <bdi>{dvNum(tally.again)}</bdi></span>
                <span className="dv-sim-score-a">الكروت اللي قلت عليها «تاني» أو «صعب» هترجعلك في الجلسة الجاية حسب إجابتك.</span>
            </div>
            <div className="dv-done-row">
                <button type="button" className="dv-done-btn is-yes" onClick={() => { setStage('setup'); }}>جلسة تانية</button>
                <Link className="dv-done-btn is-no" to="/cards">اختار مادة تانية</Link>
            </div>
        </>;
    }

    const deckOptions = decksNow().map((deck) => ({ key: deck.key, label: deck.ar, n: deck.cards.length }));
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
            <h1 className="dv-chapter-title">كروت المراجعة</h1>
            <span className="dv-chapter-sub">{subject === 'all' ? 'كل المواد' : (subjectOf(subject)?.subject.ar ?? '')}</span>
        </div>
        <div className="dv-sim">
            <section className="dv-sim-block">
                <h2 className="dv-sim-h">المادة</h2>
                <p className="dv-sim-t">الكروت من مسارد المكتبة: المصطلح قدام والتعريف ورا.</p>
                <div className="dv-sim-chips">
                    <button type="button" className={`dv-sim-chip${subject === 'all' ? ' is-on' : ''}`} onClick={() => { setSubject('all'); setChosen(null); }}>كل المواد<span className="dv-sim-chip-n">{dvNum(allCards().length)}</span></button>
                    {deckOptions.map((option) => <button
                        key={option.key}
                        type="button"
                        className={`dv-sim-chip${subject === option.key ? ' is-on' : ''}`}
                        onClick={() => { setSubject(option.key); setChosen(null); }}
                    >{option.label}<span className="dv-sim-chip-n">{dvNum(option.n)}</span></button>)}
                </div>
            </section>
            {chapterOptions.length > 1 && <section className="dv-sim-block">
                <h2 className="dv-sim-h">الشباتر</h2>
                <p className="dv-sim-t">{chosen === null ? 'كل شباتر المادة داخلين. دوس على أي واحد تشيله.' : `${dvNum(chosen.length)} من ${dvNum(chapterOptions.length)} داخلين.`}</p>
                <div className="dv-sim-chips">
                    <button type="button" className={`dv-sim-chip${chosen === null ? ' is-on' : ''}`} onClick={() => setChosen(null)}>الكل</button>
                    {chapterOptions.map((option) => <button
                        key={option.id}
                        type="button"
                        className={`dv-sim-chip${chosen === null || chosen.includes(option.id) ? ' is-on' : ''}`}
                        onClick={() => toggleChapter(option.id)}
                    >{option.label}<span className="dv-sim-chip-n">{dvNum(option.n)}</span></button>)}
                </div>
            </section>}
            <section className="dv-sim-block">
                <h2 className="dv-sim-h">الجلسة</h2>
                <p className="dv-sim-t">مستحق النهاردة: <bdi>{dvNum(due)}</bdi> كارت.</p>
                <div className="dv-sim-chips">
                    {CARD_SIZES.map((value) => <button
                        key={value}
                        type="button"
                        className={`dv-sim-chip${size === value ? ' is-on' : ''}`}
                        onClick={() => setSize(value)}
                    >{plural(value, 'كارت واحد', 'كارت', 'كروت', 'كارت')}</button>)}
                </div>
            </section>
            <div className="dv-sim-start">
                <span className="dv-sim-start-t">
                    <span>{plural(Math.min(size, due), 'كارت واحد', 'كارت', 'كروت', 'كارت')}</span>
                    <span>مستحق النهاردة</span>
                </span>
                <button type="button" className="dv-done-btn is-yes" disabled={due === 0} onClick={startSession}>{due === 0 ? 'مفيش كروت مستحقة' : 'ابدأ'}</button>
            </div>
        </div>
    </>;
}

function ChapterQuiz({ id, questions: given, startNow = false }: { id: string; questions?: { q: string; options: string[]; answer: number; why: string }[]; startNow?: boolean }) {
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
        <h3 className="dv-quiz-h">تحب تجرّب نفسك؟</h3>

        {stage === 'ask' && <>
            <p className="dv-quiz-sub">{questionsLine(questions.length)} اختيار من متعدد على الشابتر ده، وتصحيح وتعليل في الآخر.</p>
            <div className="dv-done-row">
                <button type="button" className="dv-done-btn is-yes" onClick={start}>نعم</button>
                <button type="button" className="dv-done-btn is-no" onClick={() => setDeclined(true)}>لا</button>
            </div>
            {declined && <p className="dv-done-note">تمام. الاختبار موجود هنا في آخر الشابتر وقت ما تحبه.</p>}
        </>}

        {stage === 'quiz' && <>
            <div className="dv-quiz-progress">سؤال {dvNum(index + 1)} من {dvNum(questions.length)}</div>
            <p className="dv-quiz-q">{question.q}</p>
            <div className="dv-quiz-opts">
                {question.options.map((option, position) => <button
                    key={option}
                    type="button"
                    className={`dv-quiz-opt${picked === position ? ' is-picked' : ''}`}
                    onClick={() => setPicked(position)}
                >{option}</button>)}
            </div>
            <div className="dv-done-row">
                <button type="button" className="dv-done-btn is-yes" onClick={advance} disabled={picked === null}>
                    {last ? 'صحّح' : 'التالي'}
                </button>
            </div>
        </>}

        {stage === 'result' && <>
            <div className="dv-quiz-score">
                <span className="dv-quiz-score-n">{dvNum(score)} من {dvNum(questions.length)}</span>
                <span className="dv-quiz-score-s">
                    {score === questions.length ? 'كل الإجابات صح.' : score >= questions.length - 2 ? 'قريب جدًا، راجع اللي تحت.' : 'راجع اللي تحت وارجع للصفحات.'}
                </span>
            </div>
            <ol className="dv-quiz-review">
                {questions.map((item, position) => {
                    const right = answers[position] === item.answer;
                    return <li key={item.q} className={right ? 'is-right' : 'is-wrong'}>
                        <span className="dv-quiz-mark">{right ? '✓' : '✗'}</span>
                        <span className="dv-quiz-review-q">{item.q}</span>
                        {!right && <span className="dv-quiz-answer">إجابتك: {answers[position] >= 0 ? item.options[answers[position]] : 'مش محددة'}</span>}
                        <span className="dv-quiz-correct">الصح: {item.options[item.answer]}</span>
                        <span className="dv-quiz-why">{item.why}</span>
                        <Link className="dv-quiz-back" to={`/${item.subject}/${item.chapter}`}>{chapterName(item.subject, item.chapter)}</Link>
                    </li>;
                })}
            </ol>
            <div className="dv-done-row">
                <button type="button" className="dv-done-btn is-yes" onClick={start}>جرّب تاني</button>
                <button type="button" className="dv-done-btn is-no" onClick={() => setStage('ask')}>اقفل</button>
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

/* The English mirror is 13 MB of text that a student only asks for when they press
   «اقرأ بالإنجليزي». Loading it eagerly put the whole library in the first download, so it now
   arrives on demand; `enIndex` carries the only thing the page needs before that: which chapters
   have a mirror at all. */
const EN_INDEX: string[] = enIndexRaw as string[];
const EN: Record<string, { titleEn: string; sections: EnSection[] }> = {};
/* One file per chapter, English side. It used to be one file per subject, and before that all ten
   at once: a student reading biology-ch01 in English downloaded all sixteen biology chapters of it.
   The map is generated at build time beside the Arabic one, keyed the same way. */
const enLoadedChapters = new Set<string>();
const loadEnglishChapter = (subjectKey: string, chapterId: string): Promise<void> => {
    const key = `${subjectKey}/${chapterId}`;
    if (EN[chapterId]) return Promise.resolve();
    const loader = chapterEnLoaders[key];
    if (!loader) return Promise.resolve();
    if (enLoadedChapters.has(key)) return Promise.resolve();
    enLoadedChapters.add(key);
    return loader().then((mod) => {
        const entry = (mod as { default?: unknown }).default ?? mod;
        EN[chapterId] = entry as { titleEn: string; sections: EnSection[] };
    }).catch(() => { enLoadedChapters.delete(key); });
};

/* The English file keeps the writer's **bold** marks; render them as bold instead of printing them. */
/* A number range inside Arabic text must not break across a line at its dash: "5–" ending one
   line and "6 لتر" starting the next reads as a stray dash. Each run is isolated LTR and kept whole. */
/* «70S» in an Arabic cell came out as «S70»: the paragraph is RTL, the digits are weak, so the
   Latin letter jumped to the front. A cell that carries no Arabic letter reads left to right. */
const cellDir = (text: string): 'ltr' | 'auto' =>
    /[\u0621-\u064A]/.test(text) ? 'auto' : 'ltr';

const arNumbers = (text: string) => text.split(/(\d+(?:[.,]\d+)?(?:\s*[–-]\s*\d+(?:[.,]\d+)?)?\s*%?)/g).map((piece, index) => (
    /^\d/.test(piece)
        ? <bdi key={index} dir="ltr" style={{ whiteSpace: 'nowrap' }}>{piece}</bdi>
        : <React.Fragment key={index}>{piece}</React.Fragment>
));

const renderBold = (text: string) => text.split(/\*\*(.+?)\*\*/g).map((part, index) => (
    index % 2 === 1 ? <b key={index}>{arNumbers(part)}</b> : <span key={index}>{arNumbers(part)}</span>
));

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
function EnglishBody({ id, arabic, figures = [] }: { id: string; arabic: { ar: string; blocks: { t?: string; x?: string; lines?: string[] }[] }[]; figures?: ReaderFigure[] }) {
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
            <h3 className="dv-en-h" dir="rtl">{arNumbers(row.section.ar)}</h3>
            {row.section.blocks.filter((block) => (block.x ?? '').trim().length > 0 || block.t === 'table').map((block, position) => (
                block.t === 'table'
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
        {pairs.map(({ section, at }, index) => {
            const arabicSection = !wholeArabic && at >= 0 ? live[at] : undefined;
            const onlyHere = takeArabicOnlyBefore(at);
            return <div key={index}>
                {showArabic && renderArabicOnly(onlyHere)}
                <section className="dv-en-sec">
                    <h3 className="dv-en-h" dir="ltr"><span className="dv-en-num">{index + 1}.</span> {renderBold(section.headingEn)}</h3>
                    {section.blocks.map((block, position) => {
                        /* pair by position over ALL blocks: filtering to text-only blocks first
                           dropped every Arabic table and shifted the rest under the wrong English. */
                        const arBlock = arabicSection?.blocks?.[position];
                        const kind = block.type ?? 'paragraph';
                        return <div key={position} className={`dv-en-block is-${kind}`}>
                            {kind === 'sub'
                                ? <h4 className="dv-en-sub" dir="ltr">{renderBold(block.text ?? '')}</h4>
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
                                        {(block.rows ?? []).map((row, rowIndex) => <tr key={rowIndex}>
                                            {row.map((cell, cellIndex) => rowIndex === 0
                                                ? <th key={cellIndex}>{renderBold(cell)}</th>
                                                : <td key={cellIndex} data-label={(block.rows?.[0] ?? []).length > 2 && cellIndex > 0 ? String(block.rows?.[0]?.[cellIndex] ?? '') : undefined}>{renderBold(cell)}</td>)}
                                        </tr>)}
                                    </tbody></table></div>
                                    : <p className={`dv-en-text${kind === 'bullet' ? ' is-bullet' : ''}`} dir="ltr">{renderBold(block.text ?? '')}</p>}

                        </div>;
                    })}
                    {(showArabic || openSections[index]) && arabicSection && <div className="dv-en-tr" dir="rtl">
                        <span className="dv-en-tr-h">{renderBold(arabicSection.ar)}</span>
                        {arabicSection.blocks.filter((block) => (block.x ?? '').trim().length > 0 || block.t === 'table').map((block, position) => (
                            block.t === 'table'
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
                {figures.filter((figure) => figure.section === at + 1).map((figure, figureIndex) => <FigureBlock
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

function ChapterDone({ id, nextChapter, prevChapter, base = '/histology', questions }: { id: string; nextChapter?: Chapter; prevChapter?: Chapter; base?: string; questions?: { q: string; options: string[]; answer: number; why: string }[] }) {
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

    const openQuiz = () => setStep('quiz');

    return <div className="dv-done-card">
        {step !== 'quiz' && <>
            <h3 className="dv-done-h">هل أنهيت الشابتر؟</h3>
        {addressLink && <div className="dv-link-code">
            <Link className="file-button is-compact" data-variant="primary" to={addressLink}>حدّث لينك تقدّمي</Link>
            <button type="button" className="dv-en-tr-btn" onClick={copyCode}>{codeCopied ? 'اتنسخ ✓' : 'انسخ كود تقدّمي'}</button>
            <span className="dv-link-code-note">دوس «حدّث لينك تقدّمي» والعنوان فوق هيبقى شايل اللي خلصته، وبعدها أي reload أو bookmark بيرجّعه. ولو هتقفل الصفحة، انسخ الكود وخليه معاك.</span>
        </div>}
        {finished && recordCode && <div className="dv-code-once">
            <span className="dv-code-once-h">ده كود تقدّمك</span>
            <code className="dv-code-once-v" dir="ltr">{recordCode}</code>
            <span className="dv-code-once-n">بيه بترجع اللي خلصته على أي جهاز تاني، وبعد أي تحديث للمكتبة. خُده معاك أو ابعته لنفسك قبل ما تقفل.</span>
        </div>}
            {finished
                ? <p className="dv-done-state">✓ متسجل إنك خلصت الشابتر ده، والعلامة ظاهرة في قايمة الفصول.</p>
                : <p className="dv-done-state">دوس نعم عشان يتعلّم إنه خلص في قايمة الفصول، ويظهرلك الشابتر اللي بعده.</p>}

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
                }}>نعم</button>

            {step === 'scored' && <p className="dv-done-note">اتسجلت درجتك من إجاباتك على أسئلة الشابتر، وهي ظاهرة في صفحة التقدّم.</p>}
                <button type="button" className="dv-done-btn is-no" onClick={() => setStep('quiet')}>لسه</button>
            </div>}

            {step === 'try' && canQuiz && <>
                <p className="dv-done-note dv-try-q">تحب تجرّب نفسك؟</p>
                <div className="dv-done-row">
                    <button type="button" className="dv-done-btn is-yes" onClick={openQuiz}>نعم</button>
                    <button type="button" className="dv-done-btn is-no" onClick={() => setStep('quiet')}>لا</button>
                </div>
            </>}

            {step === 'quiet' && <>
                <p className="dv-done-note">تمام، سيبنا الشابتر من غير علامة. تقدر ترجعله في أي وقت.</p>
                {canQuiz && <button type="button" className="dv-quiet-quiz" onClick={openQuiz}>تحب تجرّب نفسك في الشابتر ده؟ ({dvNum(quiz.length)} سؤال)</button>}
            </>}

            {/* next and previous are part of reading in order, so they are always here and do
                not wait for an answer to «هل أنهيت الشابتر؟» */}
            {(prevChapter || nextChapter) && <div className="dv-done-row">
                {prevChapter && <Link className="file-button is-compact" data-variant="secondary" to={`${base}/${prevChapter.id}`}>الشابتر اللي قبله: {prevChapter.en}</Link>}
                {nextChapter && <Link className="file-button is-compact" data-variant="primary" to={`${base}/${nextChapter.id}`}>الشابتر اللي بعده: {nextChapter.en}</Link>}
            </div>}
            {(finished || step === 'quiet') && <div className="dv-done-row">
                <button type="button" className="dv-done-undo" onClick={() => { progress.unmark(id); setStep('ask'); }}>شيل العلامة</button>
            </div>}
        </>}

        {step === 'quiz' && canQuiz && <ChapterQuiz id={id} questions={quiz} startNow />}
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
                <span className="dv-mark">DENTAVERSE LIBRARY</span>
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
                    <span className="dv-video-row-t"><bdi>{arabicVideos[id].title}</bdi> · <bdi>{arabicVideos[id].channel}</bdi> · <bdi dir="ltr">{arabicVideos[id].duration}</bdi></span>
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
                <Item
                    name="اختبر نفسك"
                    detail={`${questionsLine(chapterQuiz.epithelium?.length ?? 0)} على الفصل بتصحيح فوري وتعليل`}
                    action={<Link className="file-button is-compact" data-variant="primary" to="/histology/epithelium/quiz">ابدأ الاختبار</Link>}
                />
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
};

/** A figure that opens bigger on tap, with its numbered key wired to the numbers. */
function FigureBlock({ figure, idPrefix, showArabic = true, preferEn = false, englishView = false }: { figure: { url: string; urlEn?: string; caption: string; credit?: string; source_url?: string; narrow?: boolean; maxWidth?: number; key?: { n: number; ar: string; en: string }[]; labels?: { ar: string; en: string }[]; marks?: { n: number; x: number; y: number }[] }; idPrefix: string; preferEn?: boolean; englishView?: boolean }) {
    const [zoomed, setZoomed] = useState(false);
    const [hot, setHot] = useState<number | null>(null);
    const [captionText, splitCredit] = splitCaption(figure.caption);
    const enCaption = (enFigureCaptions as Record<string, string>)[figure.url] || '';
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
    /* A credit the library wrote itself is Arabic text, so the English view says it in English.
       Any new library credit goes in this map and is then handled the same way everywhere. */
    const creditShown = englishView ? (LIBRARY_CREDITS_EN[credit.trim()] ?? credit) : credit;
    /* the licence line names the author and the licence; the link is the page a reader can check it on */
    const creditSource = (figure as { source_url?: string }).source_url || '';
    /* the English body asks for the English drawing; a figure with no urlEn keeps the one file */
    const figureUrl = preferEn && figure.urlEn ? figure.urlEn : figure.url;
    /* Only a figure with an image behind it draws one. A key with no file used to fall back to a
       relative path that 404s on every page, and the browser printed the alt text where the
       picture should be; the caption and credit still stand on their own. */
    const source = figureInline[figureUrl] ?? '';
    /* a figure whose key came back as a slug instead of a list renders without numbers, never crashes */
    const keyRows = Array.isArray(figure.key) ? figure.key.filter((item) => item && typeof item === 'object' && 'n' in item) : [];
    /* A drawing whose own labels are English only: the Arabic sits under it as a plain
       bilingual list, without numbers, because the picture has no numbers to point at. */
    const labelRows = Array.isArray(figure.labels) ? figure.labels.filter((item) => item && typeof item === 'object' && (item.ar || item.en)) : [];
    return <figure className="dv-unit-figure">
        <div
            className={`dv-zoom${zoomed ? ' is-zoomed' : ''}`}
            style={figure.maxWidth ? { maxWidth: `${figure.maxWidth}px`, margin: '0 auto' } : figure.narrow ? { maxWidth: '68%', margin: '0 auto' } : undefined}
            onClick={() => { if (zoomed) setZoomed(false); }}
        >
            {source ? <img
                className="dv-figure"
                src={source}
                /* The alt text speaks the language of the caption on the page: an English reader
                   was getting an Arabic alt, which screen readers and search both read. */
                alt={englishView && enCaption ? enCaption : captionText}
                loading="lazy"
                decoding="async"
                onClick={() => setZoomed((value) => !value)}
            /> : null}
            {!zoomed && figure.marks?.map((mk) => <span key={mk.n} className="dv-pin" style={{ left: `${mk.x}%`, top: `${mk.y}%` }}>{arDigits(mk.n)}</span>)}
        </div>
        <figcaption className="dv-figure-caption">
            {enCaption && englishView && <span className="dv-figure-caption-en" dir="ltr">{enCaption}</span>}
            {/* English view prints the English caption only; the bilingual key below keeps both languages. */}
            {(!enCaption || !englishView) && <span dir="rtl">{captionText}</span>}
        </figcaption>
        {creditShown && <span className="dv-figure-credit">{creditShown}{creditSource ? <> · <a className="dv-figure-credit-link" href={creditSource} target="_blank" rel="noopener noreferrer">{creditLinkLabel}</a></> : null}</span>}
        {labelRows.length > 0 && <ul className="dv-figure-labels">
            {labelRows.map((item, position) => <li key={position}><span className="dv-figure-label-ar">{item.ar}</span>{item.en ? <span className="dv-figure-label-en" dir="ltr">{item.en}</span> : null}</li>)}
        </ul>}
        {keyRows.length > 0 && <ol className="dv-key">
            {keyRows.map((item) => <li key={item.n} id={`${idPrefix}-k${item.n}`} className={hot === item.n ? 'is-hot' : undefined}>
                <button
                    type="button"
                    className="dv-key-n"
                    onClick={() => setHot((value) => (value === item.n ? null : item.n))}
                >{arDigits(item.n)}</button>
                <span className="dv-key-ar">{item.ar}</span>
                <span className="dv-key-en">{item.en}</span>
            </li>)}
        </ol>}
    </figure>;
}

/** Inline markdown the content pass uses: **bold** only, plus latin numbers and ranges kept
    left-to-right inside an Arabic line (5–10 must not flip to 10–5). No HTML is ever injected. */
function richText(text: string, terms: { ar: string; en: string }[], keyPrefix: string): React.ReactNode {
    const nodes: React.ReactNode[] = [];
    text.split('**').forEach((chunk, chunkIndex) => {
        if (!chunk) return;
        const strong = chunkIndex % 2 === 1;
        chunk.split(/(\d+(?:[.,]\d+)?(?:\s*[–-]\s*\d+(?:[.,]\d+)?)?\s*%?|[A-Za-z]+\d+)/g).forEach((piece, pieceIndex) => {
            if (!piece) return;
            const key = `${keyPrefix}-${chunkIndex}-${pieceIndex}`;
            const body = /^\d/.test(piece) || /^[A-Za-z]+\d+$/.test(piece)
                ? <bdi dir="ltr" style={{ whiteSpace: 'nowrap' }}>{piece}</bdi>
                : withTerms(piece, terms, key);
            nodes.push(strong ? <strong key={key}>{body}</strong> : <React.Fragment key={key}>{body}</React.Fragment>);
        });
    });
    return <>{nodes}</>;
}

/** The content pass writes its mind map as a tree of box-drawing glyphs. Turn each line into a
    depth and a label, so it lays out as an indented list instead of a fixed-width block that
    would scroll sideways on a phone. */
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
function EssayCard({ item, terms, idPrefix }: { item: { q: string; a: string }; terms: { ar: string; en: string }[]; idPrefix: string }) {
    return <details className="dv-essay">
        <summary>
            <span className="dv-essay-q">{richText(item.q, terms, `${idPrefix}-q`)}</span>
            <span className="dv-essay-open">اعرض الإجابة</span>
        </summary>
        <p className="dv-essay-a">{richText(item.a, terms, `${idPrefix}-a`)}</p>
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
            <span className="dv-more-label">اقرا أكتر</span>{richText(block.x, terms, `m${position}`)}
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

type QuizItem = { q: string; options: string[]; answer: number; why: string; section?: number };

/** The chapter's whole MCQ bank on one page: pick an option, the right one and the reason show.
    Every pick is kept in the record, so the marks and the score are still there on the next visit. */
function QuizSet({ items, id }: { items: QuizItem[]; id: string }) {
    const [picked, setPicked] = useState<Record<number, number>>(() => answersOf(id));
    const answered = Object.keys(picked).length;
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
            <span>أجبت صح <strong>{dvNum(right)}</strong> من <strong>{dvNum(items.length)}</strong></span>
            {answered < items.length && <span className="dv-mcq-score-rest"> · فاضل {dvNum(items.length - answered)}</span>}
        </p>}
        {items.map((item, questionIndex) => {
            const chosen = picked[questionIndex];
            return <div className="dv-mcq-item" key={questionIndex}>
                <p className="dv-mcq-q"><span className="dv-mcq-n">{dvNum(questionIndex + 1)}</span>{item.q}</p>
                <div className="dv-mcq-opts">
                    {item.options.map((option, optionIndex) => {
                        const state = chosen === undefined ? '' : optionIndex === item.answer ? ' is-right' : optionIndex === chosen ? ' is-wrong' : '';
                        return <button
                            key={optionIndex}
                            type="button"
                            className={`dv-mcq-opt${state}`}
                            onClick={() => {
                                if (chosen !== undefined) return;
                                recordAnswer(id, questionIndex, optionIndex);
                                setPicked((value) => ({ ...value, [questionIndex]: optionIndex }));
                            }}
                        >{option}</button>;
                    })}
                </div>
                {chosen !== undefined && <p className="dv-mcq-why">{item.why}</p>}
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

/* Which language a chapter opens in. Arabic is the default: the library is written for an
   Egyptian first-year, and opening every chapter in English made him tap back on every one.
   The choice is remembered for the session (this host refuses storage, so the module keeps it
   too) and one tap is enough for every chapter after it. */
const LANG_KEY = 'dv-chapter-lang';
let langPref: 'ar' | 'en' = 'en';
const readLangPref = (): boolean => {
    try {
        const stored = localStorage.getItem(LANG_KEY);
        if (stored === 'ar' || stored === 'en') return stored === 'ar';
    } catch { /* storage refused: the module value still carries the choice */ }
    return langPref === 'ar';
};
const writeLangPref = (arabic: boolean) => {
    langPref = arabic ? 'ar' : 'en';
    try { localStorage.setItem(LANG_KEY, langPref); } catch { /* nothing to do */ }
};

function RichChapterReader({ id, data, subject = 'Histology', backTo = '/histology', shelf }: { id: string; data: RichChapter; subject?: string; backTo?: string; shelf?: ShelfEntry[] }) {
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
    const [arabicChapter, setArabicChapter] = useState(readLangPref);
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
    const practiceLayer = hasEnglish && !arabicChapter;
    /* The practice sheet is the index of the chapter's five blocks (terms, sources, videos, the
       question bank and the essays). It used to be dropped in the Arabic view, which left the
       Arabic reader without the list the English reader had; it now appears in both, and only
       its explanation of the English body is conditional. */
    const pages: Page[] = practiceLayer
        ? everyPage.filter((page) => page.kind !== 'title' && page.kind !== 'sec')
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

    return <Boundary><div className="dv-reader dv-reader-scroll">
        <div className="dv-secbar" data-tick={tick}>
            {hasEnglish && <button
                type="button"
                className="dv-secbar-chip dv-lang-chip"
                aria-pressed={arabicChapter}
                onClick={() => { const next = !arabicChapter; writeLangPref(next); if (next) setArabicChapter(true); else void loadEnglishChapter(subjectKey, id).then(() => setArabicChapter(false)); }}
            >{arabicChapter ? 'اقرأ بالإنجليزي' : 'اقرأ بالعربي'}</button>}
            {arabicChapter && <span className="dv-secbar-h">في الشابتر</span>}
            {arabicChapter && <div className="dv-secbar-list">
                {data.sections.map((section, position) => <button
                    key={position}
                    type="button"
                    className={`dv-secbar-chip${isRead(id, position) ? ' is-read' : ''}`}
                    onClick={() => {
                        const target = document.getElementById(`sec-${position}`);
                        if (target) target.scrollIntoView({ block: 'start' });
                    }}
                >{dvNum(position + 1)}. {section.ar}</button>)}
            </div>}
        </div>
        {pages.map((current, index) => <React.Fragment key={index}>
            {current.kind === 'title' && <article className="dv-sheet dv-sheet-title dv-opener">
                {/* The chapter's own name comes first. It used to sit under a full-width cover
                    figure and a table of contents, so a student opening a chapter on a phone saw
                    an image and a list before he saw what he had opened. */}
                <div className="dv-opener-mark">
                    <span className="dv-mark">DENTAVERSE LIBRARY</span>
                    <img className="dv-opener-logo" src={logo} alt="Dentaverse" width={18} height={18} />
                </div>
                <h1 className="dv-opener-ar">{data.titleAr}</h1>
                <span className="dv-opener-en">{data.titleEn}</span>
                <span className="dv-opener-rule" />
                <span className="dv-opener-count">{plural(data.sections.length, 'قسم', 'قسمين', 'أقسام', 'قسم')} بالعربي، والمصطلحات بالإنجليزي · {dvNum(pages.length)} صفحة</span>
                <span className="dv-opener-meta">{dvNum(chapterWords(data))} كلمة · {figures.length > 0 ? `${plural(figures.length, 'صورة واحدة', 'صورتين', 'صور', 'صورة')} مشروحة` : 'من غير صور'}</span>
                <span className="dv-opener-updated">آخر تحديث {arabicDate(CONTENT_UPDATED)}</span>
                {figures[0] && <img className="dv-opener-hero" src={figureInline[figures[0].url] ?? figures[0].url} alt="" />}
                {/* The print view is a route in this same app, so it is always opened in place.
                    It used to be an absolute link in a new tab whenever the app was not framed,
                    and that tab lands on the content host with no lease and shows nothing but
                    "Content lease required". Staying inside the app keeps the lease with the page. */}
                <Link className="dv-pdf-btn" to={`/print/${backTo.replace(/^\//, '')}/${id}`}>تحميل الشابتر PDF</Link>
                <details className="dv-toc">
                    <summary className="dv-toc-h">في الشابتر · {plural(data.sections.length, 'قسم', 'قسمين', 'أقسام', 'قسم')}</summary>
                    <ul>
                        {data.sections.map((section, position) => <li key={position}>
                            <span className="dv-toc-ar">{section.ar}</span>
                            <span className="dv-toc-dots" />
                            <span className="dv-toc-en">{dvNum(position + 1)}</span>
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
                {practiceLayer && <span className="dv-sheet-kicker">طبقة التدريب · بالعربي</span>}
                <h2 className="dv-sheet-h2">أسئلة اختيار من متعدد</h2>
                <span className="dv-sheet-h2-en">Multiple choice · {questionsLine((data.quiz ?? []).length)}</span>
                <QuizSet items={data.quiz} id={id} />
            </article>}

            {current.kind === 'english' && <article className="dv-sheet dv-sheet-en" id="dv-english">
                <EnglishBody id={id} arabic={data.sections} figures={data.figures as unknown as ReaderFigure[] | undefined} />
            </article>}

            {current.kind === 'practice' && <article className="dv-sheet dv-sheet-practice" id="dv-practice">
                <h2 className="dv-sheet-h2">طبقة التدريب</h2>
                <span className="dv-sheet-h2-en">Practice layer</span>
                {practiceLayer
                    ? <><p className="dv-practice-note">الشابتر فوق بالإنجليزي، واللي جاي هنا بالعربي زي ما هو في الشابتر العربي. ده مش ترجمة ناقصة، ده الشكل اللي الشابتر بيشتغل بيه.</p>
                        <p className="dv-practice-note-en" dir="ltr">The chapter above is in English on purpose. Everything below is in Arabic, exactly as in the Arabic chapter. Nothing below failed to translate.</p></>
                    : <p className="dv-practice-note">طبقة التدريب اللي تحت: المصطلحات والمصادر والفيديوهات وأسئلة الشابتر والمقالي. دوس على أي سطر يوديك لناحيته.</p>}
                {/* The rows jump to their sheet. They are buttons, not links: the app routes on the
                    hash, so an href="#dv-mcq" would replace the chapter address instead of scrolling. */}
                <ul className="dv-practice-list">
                    {PRACTICE_ROWS.map(([label, target]) => <li key={target + label}>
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
                {practiceLayer && <span className="dv-sheet-kicker">طبقة التدريب · بالعربي</span>}
                <h2 className="dv-sheet-h2">أسئلة مقالية</h2>
                <span className="dv-sheet-h2-en">Essay questions · {questionsLine(data.essays?.length ?? 0)}</span>
                <div className="dv-essay-list">
                    {(data.essays ?? []).map((item, position) => <EssayCard key={position} item={item} terms={data.terms} idPrefix={`essay${position}`} />)}
                </div>
            </article>}

            {current.kind === 'terms' && <article className="dv-sheet" id="dv-terms">
                {practiceLayer && <span className="dv-sheet-kicker">طبقة التدريب · بالعربي</span>}
                <h2 className="dv-sheet-h2">مصطلحات الشابتر</h2>
                <span className="dv-sheet-h2-en">Terms</span>
                <ul className="dv-terms">
                    {(data.terms ?? []).map((term, index) => <li key={`${term.en}-${index}`}>
                        <span className="dv-term-ar">{term.ar}</span>
                        <span className="dv-term-en">{term.en}</span>
                        {(term.aliases || []).length > 0 && <span className="dv-term-alias">ويُسمى كمان: {(term.aliases || []).join(' · ')}</span>}
                    </li>)}
                </ul>
            </article>}

            {current.kind === 'end' && <article className="dv-sheet dv-sheet-title" id="dv-end">
                <span className="dv-sheet-kicker">آخر الشابتر</span>
                <h2 className="dv-sheet-h2">خلص {data.titleAr}</h2>
                <span className="dv-sheet-h2-en">{data.titleEn}</span>
                {audioTrack && <ChapterAudio audio={audioTrack} />}
                {featuredVideo && <a className="dv-video-row" href={featuredVideo.url} target="_blank" rel="noopener noreferrer">
                    <span className="dv-video-play" aria-hidden="true" />
                    <span className="dv-video-row-text">
                        <span className="dv-video-row-h">{featuredVideo.grammarOnlyNote ? 'شرح القواعد فقط' : 'شرح الشابتر على يوتيوب'}</span>
                        <span className="dv-video-row-t">{featuredVideo.title}{featuredVideo.channel ? ` · ${featuredVideo.channel}` : ''}</span>
                        {featuredVideo.grammarOnlyNote && <span className="dv-video-row-note">{featuredVideo.grammarOnlyNote}</span>}
                    </span>
                </a>}
                {arabicVideos[id] && <a className="dv-video-row is-ar" href={arabicVideos[id].url} target="_blank" rel="noopener noreferrer">
                    <span className="dv-video-play" aria-hidden="true" />
                    <span className="dv-video-row-text">
                        <span className="dv-video-row-h">شرح عربي{arabicVideos[id].match === 'closest' && <span className="dv-video-tag">أقرب حاجة</span>}</span>
                        <span className="dv-video-row-t"><bdi>{arabicVideos[id].title}</bdi> · <bdi>{arabicVideos[id].channel}</bdi> · <bdi dir="ltr">{arabicVideos[id].duration}</bdi></span>
                        {arabicVideos[id].note && <span className="dv-video-row-note">{arabicVideos[id].note}</span>}
                    </span>
                </a>}
                {restVideos.length > 0 && <details className="dv-video-more">
                    <summary>{restVideos.length === 1 ? 'فيديو تاني للشابتر' : `فيديوهات تانية للشابتر (${dvNum(restVideos.length)})`}</summary>
                    <ul className="dv-video-links">
                        {restVideos.map((video) => <li key={video.url}>
                            <a className="dv-video-link" href={video.url} target="_blank" rel="noopener noreferrer">{video.channel}</a>
                            <span className="dv-video-gap">{video.title}</span>
                            {video.grammarOnlyNote && <span className="dv-video-gap">القواعد فقط: {video.grammarOnlyNote}</span>}
                        </li>)}
                    </ul>
                </details>}
                {(data.sources?.length ?? 0) > 0 && <div className="dv-sources">
                    <h3 className="dv-videos-h">المصادر</h3>
                    <ul className="dv-video-links">
                        {(data.sources ?? []).map((source) => <li key={source.url}>
                            <a className="dv-video-link" href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a>
                        </li>)}
                    </ul>
                </div>}
                <ChapterDone id={id} nextChapter={nextChapter} prevChapter={prevChapter} base={backTo} questions={data.quiz} />
                <div className="dv-actions-row">
                    <Link className="file-button is-compact" data-variant="secondary" to={backTo}>ارجع للفصول</Link>
                    {/* the print control also sits at the end of the chapter, so a reader who
                        reopened mid-way never has to scroll back to the top to find it */}
                    <Link className="file-button is-compact" data-variant="primary" to={`/print/${backTo.replace(/^\//, '')}/${id}`}>طباعة الشابتر / حفظ PDF</Link>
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


function PageMissing() {
    const start = (() => {
        try {
            const host = window as unknown as { instinctFile?: { initialRoute?: string }; dvHost?: { initialRoute?: string } };
            const raw = host.instinctFile?.initialRoute ?? host.dvHost?.initialRoute ?? window.location.pathname;
            return raw.split('?')[0].split('#')[0];
        } catch { return '/'; }
    })();
    const first = start.split('/').filter(Boolean)[0] ?? '';
    const known = ['histology', 'anatomy', 'biology', 'physiology', 'biochemistry', 'chemistry', 'hospital-management', 'human-rights', 'quality-in-dentistry', 'english'];
    return <MissingState
        title="الحتة دي لسه بتتكمل"
        line="الصفحة دي مش منزّلة للمادة دي لسه. اللي نزل منها شغال، والباقي جاي."
        subjectKey={known.includes(first) ? first : undefined} />;
}

function PrintMissing() {
    return <div className="dv-print">
        <header className="dv-print-head">
            <span className="dv-print-mark">DENTAVERSE LIBRARY</span>
            <h1>الشابتر مش موجود في العنوان ده</h1>
            <p>عنوان الطباعة بياخد مفتاح المادة ومعرّف الشابتر زي ما هما في الفهرس، مش اسم المادة كامل.</p>
        </header>
        <section className="dv-print-sec">
            <h2>الوصول الصح</h2>
            <p className="dv-p">افتح الشابتر من صفحة المادة، وبعدها دوس «طباعة الشابتر / حفظ PDF» في آخر صفحة الشابتر. اللينك اللي بيتولد هناك هو اللي بيطبع الشابتر كامل.</p>
            <ul className="dv-print-sources">
                <li><Link to="/">كل المواد</Link></li>
            </ul>
        </section>
    </div>;
}

function PrintChapter({ id }: { id: string }) {
    const sections = chaptersContent[id] ?? [];
    const chapter = chapters.find((item) => item.id === id);
    return <div className="dv-print">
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
            <div className="dv-question">{question.q}</div>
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
                    >{option}</button>;
                })}
            </div>
            {picked !== null && <div className="dv-feedback" data-correct={picked === question.answer} role="status">
                <strong>{picked === question.answer ? 'صح' : 'غلط'}</strong>
                <p>{question.why}</p>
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
    const map = useChapterContent(subjectKey, id);
    if (!map) return <div className="dv-loading">جاري تحميل الشابتر…</div>;
    const data = map[id];
    if (!data) return null;
    return <RichChapterReader id={id} data={data} subject={label} backTo={`/${subjectKey}`} shelf={list} />;
}

function SubjectHome({ subjectKey, list, extras, wip }: { subjectKey: string; list: { id: string; ar: string; en: string }[]; extras?: { to: string; ar: string; note: string }[]; wip?: string }) {
    /* The exam cannot serve twenty questions from a subject that has six: the number on the page is
       the number the paper will actually hold. */
    const examAvailable = examPool(subjectKey).filter((question) => question.kind === 'mcq').length;
    /* The rows carry a «من غير صور» chip computed from the chapter data, and that data is
       lazy-loaded per subject. Without this the list rendered before the subject arrived and
       every chapter in the library was labelled as having no pictures. */
    useSubjectContent(subjectKey);
    const hit = subjectOf(subjectKey);
    const ar = hit ? hit.subject.ar : '';
    const en = hit ? hit.subject.en : '';
    const progress = useChapterProgress();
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
        ? `شابتر ${dvNum(from)} لسه بيتكتب`
        : `شباتر ${dvNum(from)}–${dvNum(to)} لسه بتتكتب`);

    const theory = list.filter((item) => (item as { group?: string }).group !== 'practical');
    const practical = list.filter((item) => (item as { group?: string }).group === 'practical');
    const doneCount = list.filter((item) => progress.isDone(item.id)).length;
    const percent = list.length > 0 ? Math.round((doneCount / list.length) * 100) : 0;
    return <>
        <div className="dv-cover">
            <span className="dv-cover-kicker">{yearLine(subjectKey, loadUser()?.faculty ?? '')}</span>
            <h1 className="dv-cover-ar">{en}</h1>
            <span className="dv-cover-en">{ar}</span>
            <div className="dv-cover-progress">
                <span className="dv-cover-count">خلصت <bdi>{dvNum(doneCount)}</bdi> من <bdi>{dvNum(list.length)}</bdi> شابتر</span>
                <span className="dv-cover-pct"><bdi dir="ltr">{dvNum(percent)}%</bdi></span>
            </div>
            <div className="dv-cover-bar"><span style={{ width: `${percent}%` }} /></div>
            <p className="dv-cover-line">{plural(list.length, 'فصل واحد', 'فصلين', 'فصول', 'فصل')} · شرح بالعربي ومصطلحاته بالإنجليزي · صور بمفاتيح مرقّمة</p>
        </div>
        <ChapterSearch />
        {(extras?.length ?? 0) > 0 && <div className="dv-extra-nav">
            {extras!.map((item) => <Link className="dv-extra-link" to={item.to} key={item.to}>
                <span className="dv-extra-link-ar">{item.ar}</span>
                <span className="dv-extra-link-note">{item.note}</span>
            </Link>)}
        </div>}

        <Group label="التقدم" heading="خلصت كام شابتر؟">
            <div className="dv-progress">
                <div className="dv-progress-text">
                    <span className="dv-progress-count">{dvNum(doneCount)} من {dvNum(list.length)} شابتر</span>
                    <span className="dv-progress-sub">
                        {doneCount === 0
                            ? 'لسه مفيش شابتر متعلّم إنه خلص. في آخر كل شابتر فيه سؤال «هل أنهيت الشابتر؟»'
                            : doneCount === list.length
                                ? 'خلصت اللي نزل من المادة دي. تحفة.'
                                : `فاضل ${dvNum(list.length - doneCount)} شابتر`}
                    </span>
                </div>
                <div className="dv-progress-bar"><span style={{ width: `${percent}%` }} /></div>
            </div>
        </Group>

        <Group label="امتحان" heading="محاكي الامتحان">
            <div className="dv-progress-text">
                <span className="dv-progress-sub">{plural(examAvailable, 'سؤال واحد متاح', 'سؤالين متاحين', 'أسئلة متاحة', 'سؤال متاح')} في بنك المادة. اختار الشباتر وعدد الأسئلة والوقت، ومؤقّت بيعد وتصحيح وتحليل بالشباتر في الآخر.</span>
            </div>
            <div className="dv-done-row">
                <Link className="file-button is-compact" data-variant="primary" to={`/exam/${subjectKey}`}>افتح المحاكي</Link>
            </div>
        </Group>

        {practical.length === 0 && <Group label="الفصول" heading={`فصول ${en}`}>
            {wip && <p className="dv-wip-line">{wip}</p>}
            <div className="dv-list">
                {chapterRows(theory).map((row) => row.kind === 'gap'
                    ? <p className="dv-index-gap" key={`gap-${row.from}`}>{gapLine(row.from, row.to)}</p>
                    : <Item
                        key={row.item.id}
                        name={`${dvNum(chapterNumber(row.item, row.position))}. ${row.item.en}`}
                        detail={row.item.ar}
                        tags={[
                            ...(progress.isDone(row.item.id) ? ['خلصته ✓'] : []),
                            ...(allChapterMaps[subjectKey]?.[row.item.id] && chapterFigures(subjectKey, row.item.id) === 0 ? ['من غير صور'] : []),
                        ]}
                        action={<Link className="file-button is-compact" data-variant="primary" to={`/${subjectKey}/${row.item.id}`}>افتح الشابتر</Link>}
                    />)}
            </div>
            <Caption>كل شابتر فيه الفهرس، الصور بمفتاحها، المصطلحات، الفيديوهات، والمصادر.</Caption>
        </Group>}

        <BooksShelf shelfKey={subjectKey} />

        {practical.length > 0 && theory.length > 0 && <>
            <Group label="Theory" heading="المحاضرات النظرية">
                <div className="dv-list">
                    {theory.map((item, position) => <Item
                        key={item.id}
                        name={`${dvNum(chapterNumber(item, position))}. ${item.en}`}
                        detail={item.ar}
                        tags={progress.isDone(item.id) ? ['خلصته ✓'] : undefined}
                        action={<Link className="file-button is-compact" data-variant="primary" to={`/${subjectKey}/${item.id}`}>افتح الشابتر</Link>}
                    />)}
                </div>
                <Caption>{plural(theory.length, 'محاضرة واحدة', 'محاضرتين', 'محاضرات', 'محاضرة')} نظرية · شرح بالعربي ومصطلحاته بالإنجليزي.</Caption>
            </Group>

            <Group label="Practical" heading="تجارب المعمل">
                <div className="dv-list">
                    {practical.map((item, position) => <Item
                        key={item.id}
                        name={`تجربة ${dvNum(position + 1)} · ${item.en}`}
                        detail={item.ar}
                        tags={progress.isDone(item.id) ? ['خلصته ✓'] : undefined}
                        action={<Link className="file-button is-compact" data-variant="primary" to={`/${subjectKey}/${item.id}`}>افتح التجربة</Link>}
                    />)}
                </div>
                <Caption>{plural(practical.length, 'تجربة واحدة', 'تجربتين', 'تجارب', 'تجربة')} معمل · اللي بتتحاسب عليها قبل اللاب.</Caption>
            </Group>
        </>}

    </>;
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

function Chemistry() {
    /* The subject is still being written, and we do not hold the book's index, so the page claims
       no chapter count: the «تحت الإنشاء» badge and the line above the list carry that honestly,
       and the chapters keep the book's own numbers exactly as they came. */
    return <SubjectHome subjectKey="chemistry" list={chemistryList} wip="المادة دي لسه بتتكمل: الشباتر الباقية جاية، واللي نزل منها جاهز للقراءة." extras={[
        { to: '/chemistry/night', ar: 'ليلة الامتحان', note: 'ورقة لكل شابتر: النقط والأرقام والأخطاء' },
        { to: '/chemistry/bank', ar: 'بنك الأسئلة', note: 'أسئلة كل شابتر، بالإجابة والتعليل' },
        { to: '/chemistry/glossary', ar: 'المسرد', note: 'كل مصطلحات المادة في لستة واحدة' },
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

function LoginScreen({ onDone, compact = false, nameOnly = false }: { onDone: (user: User, keepName: boolean) => void; compact?: boolean; nameOnly?: boolean }) {
    const [name, setName] = useState('');
    /* Off unless a profile already arrived in the link, which means the reader asked for it before. */
    const [keepName, setKeepName] = useState(remembersProfile());
    const [year, setYear] = useState('');
    const [faculty, setFaculty] = useState('');
    const [governorate, setGovernorate] = useState('');
    const [facultyQuery, setFacultyQuery] = useState('');
    const [govQuery, setGovQuery] = useState('');
    const [email, setEmail] = useState('');
    const [problem, setProblem] = useState('');
    /* counted from the chapter data, so the line can never fall behind the library */
    const gateStats = libraryStats();

    /* Saving is best effort: the hosted frame blocks device storage, and reading never depends on it. */
    const enter = (user: User) => {
        /* Privacy hotfix: entering a name no longer moves the progress scope. The name greets
           him and nothing else, so a greeting can never touch his chapters. */
        if (user.name && !nameOnly) saveUser(user);
        onDone(user, keepName);
    };

    const finish = () => {
        const trimmedName = name.trim();
        const trimmedEmail = email.trim();
        if (!trimmedName) { setProblem('اكتب اسمك، أو ادخل من غير بيانات.'); return; }
        if (trimmedEmail && !EMAIL_RE.test(trimmedEmail)) { setProblem('اكتب إيميل صح، مثال: name@gmail.com'); return; }
        enter({ name: trimmedName, email: trimmedEmail, faculty, year, governorate });
    };

    /* Temporary welcome: a name and nothing else. No email, no university, no year, no
       governorate, because there is no verified destination for them yet. */
    if (nameOnly) return <div className="dv-gate is-compact is-nameonly">
        <div className="dv-gate-panel">
            <div className="dv-gate-form">
                <h1 className="dv-gate-q">إنت مين؟</h1>
                <p className="dv-gate-sub">اكتب اسمك عشان نسلّم عليك باسمك وإنت بتذاكر. مش بيتحفظ في مكان، ومش بيتبعت لأي حد، ولو قفلت الصفحة هترجع «زائر».</p>
                <label className="dv-gate-field">
                    <span>الاسم</span>
                    <input
                        className="dv-gate-input"
                        value={name}
                        onChange={(event) => { setName(event.target.value); setProblem(''); }}
                        placeholder="اسمك"
                        autoComplete="off"
                        autoFocus
                    />
                </label>
                {problem && <p className="dv-gate-problem">{problem}</p>}
                <button type="button" className="dv-gate-go" onClick={() => {
                    const trimmed = name.trim();
                    if (!trimmed) { setProblem('اكتب اسمك، أو ادخل من غير بيانات.'); return; }
                    onDone({ name: trimmed, email: '', faculty: '', year: '', governorate: '' }, false);
                }}>ادخل المكتبة</button>
                <button type="button" className="dv-gate-skip-equal" onClick={() => onDone({ name: '', email: '', faculty: '', year: '', governorate: '' }, false)}>ادخل من غير اسم</button>
            </div>
        </div>
    </div>;

    return <div className={`dv-gate${compact ? ' is-compact' : ''}`}>
        <div className="dv-gate-panel">
            {!compact && <div className="dv-gate-head">
                <img className="dv-gate-logo" src={logo} alt="Dentaverse" width={56} height={56} />
                <span className="dv-gate-mark">DENTAVERSE LIBRARY</span>
                
                <span className="dv-owner">{OWNER_NAME}</span>
                <span className="dv-gate-rule" />
                <p className="dv-gate-line">{dvNum(gateStats.subjects)} مواد · {dvNum(gateStats.chapters)} شابتر · شرح بالعربي ومصطلحاته بالإنجليزي وصور بمفاتيح مرقّمة</p>
            </div>}

            {compact && <div className="dv-gate-hero">
                <img className="dv-gate-hero-logo" src={logoHeader} alt="Dentaverse Library" width={64} height={64} />
                <span className="dv-gate-hero-name">Made by Abdullah Elsbaay</span>
            </div>}

            <div className="dv-gate-form">
                <h1 className="dv-gate-q">{compact ? 'عايز تقدّمك يتحفظ باسمك؟' : 'قبل ما تبدأ'}</h1>
                <p className="dv-gate-sub">{nameOnly
                    ? 'اكتب اسمك عشان نسلّم عليك باسمك وإنت بتذاكر. مش بيتحفظ في مكان، ومش بيتبعت لأي حد، ولو قفلت الصفحة هترجع «زائر».'
                    : 'الاسم مطلوب، والباقي اختياري: الإيميل والجامعة والسنة والمحافظة. البيانات مش بتتبعت لأي حد، ومش بتتكتب في اللينك إلا لو علّمت على الخيار اللي تحت بإيدك. وخد بالك: تقدّمك بيتحفظ بكود في صفحة التقدّم — انسخه قبل ما تقفل.'}</p>

                <label className="dv-gate-keep">
                    <input
                        type="checkbox"
                        checked={keepName}
                        onChange={(event) => setKeepName(event.target.checked)}
                    />
                    <span>خلّي اسمي محفوظ على الجهاز ده</span>
                </label>
                <label className="dv-gate-field">
                    <span>الاسم</span>
                    <input
                        className="dv-gate-input"
                        value={name}
                        onChange={(event) => { setName(event.target.value); setProblem(''); }}
                        placeholder="اسمك"
                        autoComplete="name"
                        autoFocus
                    />
                </label>

                <label className="dv-gate-field">
                    <span>الإيميل <i className="dv-gate-optional">اختياري</i></span>
                    <input
                        className="dv-gate-input"
                        dir="ltr"
                        inputMode="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => { setEmail(event.target.value); setProblem(''); }}
                        placeholder="name@example.com"
                    />
                </label>

                <label className="dv-gate-field">
                    <span>السنة</span>
                    <select
                        className={`dv-gate-input dv-gate-select${year ? '' : ' is-empty'}`}
                        value={year}
                        onChange={(event) => { setYear(event.target.value); setProblem(''); }}
                    >
                        <option value="">اختار سنتك</option>
                        {YEARS.map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                </label>

                <label className="dv-gate-field">
                    <span>الجامعة</span>
                    {/* Forty universities in one dropdown is a scroll on a phone, so the list is
                        filtered by what he types. The choice itself is still the same field. */}
                    <input
                        className="dv-gate-input"
                        value={facultyQuery}
                        onChange={(event) => setFacultyQuery(event.target.value)}
                        placeholder="دوّر على جامعتك"
                        autoComplete="off"
                    />
                    <select
                        className={`dv-gate-input dv-gate-select${faculty ? '' : ' is-empty'}`}
                        value={faculty}
                        onChange={(event) => { setFaculty(event.target.value); setProblem(''); }}
                        autoComplete="organization"
                    >
                        <option value="">{facultyQuery.trim() ? `نتايج «${facultyQuery.trim()}»` : 'اختار الجامعة'}</option>
                        {(facultyQuery.trim() ? DENTAL_UNIVERSITIES.filter((item) => item.includes(facultyQuery.trim())) : DENTAL_UNIVERSITIES).map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                </label>

                <label className="dv-gate-field">
                    <span>المحافظة</span>
                    <input
                        className="dv-gate-input"
                        value={govQuery}
                        onChange={(event) => setGovQuery(event.target.value)}
                        placeholder="دوّر على محافظتك"
                        autoComplete="off"
                    />
                    <select
                        className={`dv-gate-input dv-gate-select${governorate ? '' : ' is-empty'}`}
                        value={governorate}
                        onChange={(event) => { setGovernorate(event.target.value); setProblem(''); }}
                        autoComplete="address-level1"
                    >
                        <option value="">{govQuery.trim() ? `نتايج «${govQuery.trim()}»` : 'اختار المحافظة'}</option>
                        {(govQuery.trim() ? EGYPT_GOVERNORATES.filter((item) => item.includes(govQuery.trim())) : EGYPT_GOVERNORATES).map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                </label>

                {problem && <p className="dv-gate-problem">{problem}</p>}

                <div className="dv-gate-foot">
                    <button type="button" className="dv-gate-btn is-solid" onClick={finish}>{compact ? 'احفظ اسمي' : 'ادخل المكتبة'}</button>
                    <button type="button" className="dv-gate-back" onClick={() => enter({ name: '', email: '', faculty: '', year: '', governorate: '' })}>دخول من غير بيانات</button>
                </div>
            </div>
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
    const [facultyQuery, setFacultyQuery] = useState('');
    const [govQuery, setGovQuery] = useState('');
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
                <span className="dv-gate-mark">DENTAVERSE LIBRARY</span>
                
                <span className="dv-owner">{OWNER_NAME}</span>
                <span className="dv-gate-rule" />
                <p className="dv-gate-line">{dvNum(gateStats.subjects)} مواد · {dvNum(gateStats.chapters)} شابتر · شرح بالعربي ومصطلحاته بالإنجليزي وصور بمفاتيح مرقّمة</p>
            </div>

            <div className="dv-gate-form">
                <h1 className="dv-gate-q">قبل ما تبدأ</h1>
                <p className="dv-gate-sub">خمس حقول وكلها مطلوبة. مفيش حاجة من اللي بتكتبه بتتبعت لأي حد، ومفيش أي تتبع.</p>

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
                    <input
                        className="dv-gate-input"
                        value={facultyQuery}
                        onChange={(event) => setFacultyQuery(event.target.value)}
                        placeholder="دوّر على كليتك"
                        autoComplete="off"
                    />
                    <select
                        className={`dv-gate-input dv-gate-select${faculty ? '' : ' is-empty'}`}
                        value={faculty}
                        onChange={(event) => setFaculty(event.target.value)}
                        autoComplete="organization"
                    >
                        <option value="">{facultyQuery.trim() ? `نتايج «${facultyQuery.trim()}»` : 'اختار الكلية'}</option>
                        {(facultyQuery.trim() ? DENTAL_UNIVERSITIES.filter((item) => item.includes(facultyQuery.trim())) : DENTAL_UNIVERSITIES).map((item) => <option key={item} value={item}>{item}</option>)}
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
                    <input
                        className="dv-gate-input"
                        value={govQuery}
                        onChange={(event) => setGovQuery(event.target.value)}
                        placeholder="دوّر على محافظتك"
                        autoComplete="off"
                    />
                    <select
                        className={`dv-gate-input dv-gate-select${governorate ? '' : ' is-empty'}`}
                        value={governorate}
                        onChange={(event) => setGovernorate(event.target.value)}
                        autoComplete="address-level1"
                    >
                        <option value="">{govQuery.trim() ? `نتايج «${govQuery.trim()}»` : 'اختار المحافظة'}</option>
                        {(govQuery.trim() ? EGYPT_GOVERNORATES.filter((item) => item.includes(govQuery.trim())) : EGYPT_GOVERNORATES).map((item) => <option key={item} value={item}>{item}</option>)}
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
                <span className="dv-gate-mark dv-welcome-mark">DENTAVERSE LIBRARY</span>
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
        <p className="dv-sitefoot-meta">الإصدار {arDigits(SITE_VERSION)} · آخر تحديث {arabicDate(CONTENT_UPDATED)}</p>
        <p className="dv-sitefoot-links"><Link to="/about">عن المشروع</Link> · <Link to="/sources">المصادر</Link></p>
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

function SourcesPage() {
    const index = sourcesIndex();
    const groups: { subjectAr: string; subjectEn: string; route: string; chapters: typeof index }[] = [];
    index.forEach((entry) => {
        const found = groups.find((group) => group.subjectAr === entry.subjectAr);
        if (found) found.chapters.push(entry);
        else groups.push({ subjectAr: entry.subjectAr, subjectEn: entry.subjectEn, route: entry.route, chapters: [entry] });
    });
    return <>
        <Header
            title="المصادر"
            fact={`${dvNum(index.reduce((total, entry) => total + entry.sources.length, 0))} مصدر، مرتبة بالمادة والشابتر`}
            intro="كل مصدر استُخدم في أي شابتر، في مكان واحد. المصادر مفتوحة الترخيص ومنشورة رسميًا من ناشرها."
        />
        {groups.map((group) => <Group key={group.subjectAr} label={group.subjectEn} heading={group.subjectAr}>
            <div className="dv-src-list">
                {group.chapters.map((entry) => <div key={entry.chapterId} className="dv-src-chapter">
                    <Link className="dv-src-chapter-h" to={`/${entry.key}/${entry.chapterId}`}>{entry.chapterAr}</Link>
                    <span className="dv-src-chapter-en">{entry.chapterEn}</span>
                    <ul className="dv-src-items">
                        {entry.sources.map((source) => <li key={source.url + source.title}>
                            <a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a>
                        </li>)}
                    </ul>
                </div>)}
            </div>
        </Group>)}
    </>;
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
        <button type="button" className="file-button is-compact" data-variant="primary" onClick={run}>طباعة / حفظ PDF</button>
        {blocked && <p className="dv-print-hint">المتصفح منع نافذة الطباعة. اضغط <bdi dir="ltr">Ctrl+P</bdi> (<bdi dir="ltr">⌘+P</bdi> على الماك)، وعلى الموبايل: مشاركة ← طباعة.</p>}
    </>;
}

function PrintRich({ subjectKey, id }: { subjectKey: string; id: string }) {
    /* The printed copy can be the first thing a reader opens, and it carries every figure of the
       chapter, so it asks for the chapter's own file the same way the reading page does. */
    useEffect(() => { void ensureFiguresFor(subjectKey, id); }, [subjectKey, id]);
    const data = allChapterMaps[subjectKey]?.[id];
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
    return <div className="dv-print">
        <div className="dv-print-bar">
            <Link className="file-button is-compact" data-variant="secondary" to={`/${subjectKey}/${id}`}>رجوع للشابتر</Link>
            <PrintButton />
        </div>
        <header className="dv-print-head">
            <span className="dv-print-mark">DENTAVERSE LIBRARY</span>
            <span className="dv-print-owner">{OWNER_NAME}</span>
            <h1>{data.titleAr}</h1>
            <p>{data.titleEn}</p>
            <span className="dv-print-meta">{subjectOf(subjectKey)?.subject.ar ?? ''} · الإصدار {arDigits(SITE_VERSION)} · آخر تحديث {arabicDate(CONTENT_UPDATED)}</span>
        </header>
        {data.sections.map((section, position) => <section key={position} className="dv-print-sec">
            <h2>{dvNum(position + 1)}. {section.ar}</h2>
            {figuresAt(position).map((figure, figureIndex) => <figure className="dv-print-fig" key={figureIndex}>
                <img className="dv-print-figure" src={figureInline[figure.url] ?? figure.url} alt={figure.caption} />
                <figcaption className="dv-print-cap">{figure.caption}</figcaption>
                <span className="dv-print-credit">{figure.credit}{(figure as { source_url?: string }).source_url ? ' · ' + (figure as { source_url?: string }).source_url : ''}</span>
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
            <h2>أسئلة اختيار من متعدد</h2>
            {/* The student prints the chapter to practise, so the questions print and the answers
                wait at the end: an answer under its own question is a question he cannot test
                himself on. */}
            <ol className="dv-print-quiz">
                {(data.quiz ?? []).map((item, position) => <li key={position}>
                    <p className="dv-print-q">{item.q}</p>
                    <ol className="dv-print-opts">{item.options.map((option, index) => <li key={index}>{option}</li>)}</ol>
                </li>)}
            </ol>
        </section>}
        {(data.essays?.length ?? 0) > 0 && <section className="dv-print-sec">
            <h2>أسئلة مقالية</h2>
            <ol className="dv-print-quiz">
                {(data.essays ?? []).map((essay, position) => <li key={position}>
                    <p className="dv-print-q">{essay.q}</p>
                </li>)}
            </ol>
        </section>}
        {(data.terms?.length ?? 0) > 0 && <section className="dv-print-sec">
            <h2>المصطلحات</h2>
            <ul className="dv-print-terms">{(data.terms ?? []).map((term, index) => <li key={index}><b>{term.ar}</b> — <span dir="ltr">{term.en}</span>{(term.aliases || []).length > 0 && <span className="dv-term-alias"> (ويُسمى كمان: {(term.aliases || []).join(' · ')})</span>}</li>)}</ul>
        </section>}
        {(data.sources?.length ?? 0) > 0 && <section className="dv-print-sec">
            <h2>المصادر</h2>
            <ul className="dv-print-sources">{(data.sources ?? []).map((source, index) => <li key={index}>{source.title} — <span dir="ltr">{source.url}</span></li>)}</ul>
        </section>}
        {((data.quiz?.length ?? 0) > 0 || (data.essays?.length ?? 0) > 0) && <section className="dv-print-sec dv-print-answers">
            <h2>الإجابات</h2>
            {(data.quiz?.length ?? 0) > 0 && <ol className="dv-print-answer-list">
                {(data.quiz ?? []).map((item, position) => <li key={position}>
                    <span className="dv-print-answer-right">{dvNum(position + 1)}. {item.options[item.answer]}</span>
                    {item.why && <span className="dv-print-answer-why">{item.why}</span>}
                </li>)}
            </ol>}
            {(data.essays?.length ?? 0) > 0 && <ol className="dv-print-answer-list">
                {(data.essays ?? []).map((essay, position) => <li key={position}>
                    <span className="dv-print-answer-right">{dvNum(position + 1)}. {essay.q}</span>
                    <span className="dv-print-answer-why">{essay.a}</span>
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
            <Paragraph>الكود ده فيه كل حالات الشباتر والدرجات وأيام المذاكرة. المتصفح هنا بيرفض يخزّن أي حاجة بعد ما تقفل الصفحة، فانسخ الكود واحفظه، ولو قفلت الصفحة أو غيّرت الجهاز الصقه في الخانة اللي تحته وترجع زي ما إنت.</Paragraph>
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
function useChapterReady(subjectKey: string, chapterId: string): 'ready' | 'loading' | 'failed' {
    const [state, setState] = useState<'ready' | 'loading' | 'failed'>(() => (allChapterMaps[subjectKey]?.[chapterId] ? 'ready' : 'loading'));
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        let live = true;
        if (allChapterMaps[subjectKey]?.[chapterId]) { setState('ready'); return () => { live = false; }; }
        setState('loading');
        /* A chapter that will not come is not a chapter that does not exist: offline, on a flaky
           connection, or with the host down, the page says so and offers the retry instead of
           claiming the library never had this chapter. */
        Promise.all([loadChapterText(subjectKey, chapterId), loadEnglishChapter(subjectKey, chapterId)])
            .then(() => { if (live) setState('ready'); })
            .catch(() => { if (live) setState('failed'); });
        return () => { live = false; };
    }, [subjectKey, chapterId, attempt]);
    return state;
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

function WaitsForChapter({ subjectKey, chapterId, children }: { subjectKey: string; chapterId: string; children: React.ReactNode }) {
    const state = useChapterReady(subjectKey, chapterId);
    if (state === 'ready') return <>{children}</>;
    if (state === 'loading') return <ContentLoading />;
    return <section className="dv-day" dir="rtl">
        <span className="dv-day-kicker">مش محمّل على الجهاز</span>
        <h2 className="dv-day-h">الشابتر ده مش موجود على الجهاز</h2>
        <p className="dv-day-t">النت واقف، والشابتر ده ما نزّلتهوش قبل كده. الشباتر اللي فتحتها قبل كده شغالة من غير نت — جرّب ترجع للنت وتفتحه تاني.</p>
        <div className="dv-day-actions">
            <button type="button" className="dv-day-btn" onClick={() => window.location.reload()}>جرّب تاني</button>
            <Link className="dv-day-btn is-ghost" to="/">الرئيسية</Link>
        </div>
    </section>;
}

function WaitsForLibrary({ children }: { children: React.ReactNode }) {
    const ready = useWholeLibrary();
    return <>{ready ? children : <ContentLoading />}</>;
}

/* The kit's Routes draws the route it is handed; handing it the route without the address code
   is what lets every page keep matching while the address carries the record. */
const RoutesAt = Routes as unknown as React.ComponentType<{ children?: React.ReactNode; location?: unknown }>;

export function App() {
    const canStore = storageAvailable();
    /* The address carries the record. The host keeps the app's route in the page's own address
       and hands it back on the next load, so the last segment of the route is a short code of
       what is marked done, and every page is matched against the route without that segment. */
    const location = useLocation();
    const routePath = location?.pathname ?? '/';
    const routeCode = codeInPath(routePath);
    const baseRoute = pathWithoutCode(routePath);
    useEffect(() => { if (routeCode) applyAddressCode(routeCode); }, [routeCode]);
    /* Storage is refused inside the viewer's frame, so after every render the record is
       mirrored back into the address bar, which is what a reload can read. */
    useEffect(() => { keepProgressInUrl(); });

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
                anchor.setAttribute('href', next + url.search + url.hash);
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

    if (!entry) return <FileCard lang="ar" dir="rtl">
        <ProgressBridge />
        <div className="dv-signup-gate" id="dv-signup">
            <LoginScreen compact onDone={(next) => {
                setEntry(next);
                setUser(next);
                setEntryRaw(serialiseEntry(next));
                if (next.name.trim()) writeEntryLocal(next);
                else writeGateSkipped();
            }} />
        </div>
    </FileCard>;

    const viewer: User = user ?? GUEST_USER;

    return <FileCard lang="ar" dir="rtl">
        <ProgressBridge />
        <Brand
            onEditProfile={() => { clearUser(); clearEntryLocal(); setProgressUser(''); setUser(null); setEntry(null); setWelcomed(false); setEntryRaw(''); }}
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
        <TabBar route={baseRoute} />
        <RoutesAt location={{ ...location, pathname: baseRoute }}>
            <Route path="/" element={<Home user={viewer} canStore={canStore} />} />
            {/* The library's front door with the record on the end of its address. */}
            <Route path="/c/*" element={<Home user={viewer} canStore={canStore} />} />
            <Route path="/books/*" element={<Books />} />
            <Route path="/about/*" element={<About />} />
            <Route path="/sources/*" element={<SourcesPage />} />
            <Route path="/exam/*" element={<WaitsForLibrary><Exam /></WaitsForLibrary>} />
            <Route path="/exam/all/*" element={<WaitsForLibrary><Exam preset="all" /></WaitsForLibrary>} />
            {Object.keys(subjectChapterLists).map((key) => <Route key={`exam-${key}`} path={`/exam/${key}/*`} element={<WaitsForSubject subjectKey={key}><Exam preset={key} /></WaitsForSubject>} />)}
            {/* The cards page reads the glossaries, not the chapter text: waiting for the whole
                library here made it download every subject before showing a single card. */}
            <Route path="/cards/*" element={<Cards />} />
            {Object.keys(subjectChapterLists).map((key) => <Route key={`cards-${key}`} path={`/cards/${key}/*`} element={<Cards preset={key} />} />)}
            <Route path="/today/*" element={<WaitsForLibrary><Plan /></WaitsForLibrary>} />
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
            <Route path="/chemistry/night/*" element={<NightSheets source="chemistry" subjectAr="كيمياء" />} />
            <Route path="/physiology/night/*" element={<NightSheets source="physiology" subjectAr="فسيولوجي" />} />
            <Route path="/biology/night/*" element={<NightSheets source="biology" subjectAr="بيولوجي" />} />
            <Route path="/biology/bank/*" element={<QuestionBank source="biology" subjectAr="بيولوجي" />} />
            <Route path="/physiology/bank/*" element={<QuestionBank source="physiology" subjectAr="فسيولوجي" />} />
            <Route path="/biochemistry/night/*" element={<NightSheets source="biochemistry" subjectAr="بيوكمستري" />} />
            <Route path="/biochemistry/bank/*" element={<QuestionBank source="biochemistry" subjectAr="بيوكمستري" />} />
            <Route path="/chemistry/bank/*" element={<QuestionBank source="chemistry" subjectAr="كيمياء" />} />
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
            <Route path="/chemistry/glossary/*" element={<Glossary source="chemistry" subjectAr="كيمياء" />} />
            <Route path="/human-rights/glossary/*" element={<Glossary source="human-rights" subjectAr="حقوق إنسان" />} />
            <Route path="/quality-in-dentistry/glossary/*" element={<Glossary source="quality-in-dentistry" subjectAr="الجودة" />} />
            <Route path="/english/glossary/*" element={<Glossary source="english" subjectAr="إنجليزي" />} />
            <Route path="/biochemistry/*" element={<Biochemistry />} />
            <Route path="/human-rights/*" element={<HumanRights />} />
            <Route path="/quality-in-dentistry/*" element={<Quality />} />
            {/* «quality» is the name people type for «quality-in-dentistry», and the near-miss
                address used to answer «الشابتر مش موجود» about a chapter that exists. */}
            <Route path="/quality/*" element={<Quality />} />
            <Route path="/quality/bank/*" element={<QuestionBank source="quality-in-dentistry" subjectAr="الجودة" />} />
            {(subjectChapterLists['quality-in-dentistry'] ?? []).map((item) => <Route
                key={`quality-alias-${item.id}`}
                path={`/quality/${item.id}/*`}
                element={<WaitsForChapter subjectKey="quality-in-dentistry" chapterId={item.id}><SubjectChapter subjectKey="quality-in-dentistry" id={item.id} list={subjectChapterLists['quality-in-dentistry']} label="Quality in Dentistry" /></WaitsForChapter>}
            />)}
            <Route path="/english/*" element={<English />} />
            <Route path="/chemistry/*" element={<Chemistry />} />
            {/* two duplicate biology chapters were folded into their parents; the old addresses open the parent */}
            <Route path="/biology/biology-ch17/*" element={<WaitsForChapter subjectKey="biology" chapterId="biology-ch15"><SubjectChapter subjectKey="biology" id="biology-ch15" list={biologyList} label="Biology" /></WaitsForChapter>} />
            <Route path="/biology/biology-ch18/*" element={<WaitsForChapter subjectKey="biology" chapterId="biology-ch13"><SubjectChapter subjectKey="biology" id="biology-ch13" list={biologyList} label="Biology" /></WaitsForChapter>} />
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
                element={<WaitsForChapter subjectKey={key} chapterId={item.id}><PrintRich subjectKey={key} id={item.id} /></WaitsForChapter>}
            />))}
            <Route path="/print/biology/biology-ch17/*" element={<WaitsForChapter subjectKey="biology" chapterId="biology-ch15"><PrintRich subjectKey="biology" id="biology-ch15" /></WaitsForChapter>} />
            <Route path="/print/biology/biology-ch18/*" element={<WaitsForChapter subjectKey="biology" chapterId="biology-ch13"><PrintRich subjectKey="biology" id="biology-ch13" /></WaitsForChapter>} />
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
            <Route path="/homework/*" element={<WaitsForLibrary><HomeworkPage /></WaitsForLibrary>} />
        </RoutesAt>
        <SiteFooter />
        <div className="dv-closing-wrap"><Closing>كل حاجة على الجهاز ده بس. مفيش بيانات بتتبعت لأي حد ولا بتتحفظ في مكان تاني.</Closing></div>
    </FileCard>;
}
