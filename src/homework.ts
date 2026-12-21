/* The weekly homework: three chapters and fifteen questions from the library's own bank.
   The week starts on Saturday and the whole set is fixed by the week's key, so a reload
   inside the week shows the same homework instead of reshuffling under the student. */
import { allChapterMaps } from './content/lazy';
import { subjectChapterLists, subjectOf } from './catalog';

export type BankQuestion = {
    subjectKey: string;
    chapterId: string;
    chapterEn: string;
    chapterAr: string;
    q: string;
    options: string[];
    answer: number;
    why: string;
};

export type HomeworkChapter = { subjectKey: string; subjectEn: string; id: string; en: string; ar: string };

type Bank = { questions: BankQuestion[]; chapters: HomeworkChapter[] };

let cached: Bank | null = null;

/** Every question in the library, each one still tied to the chapter it came from. */
export const questionBank = (): Bank => {
    if (cached) return cached;
    const questions: BankQuestion[] = [];
    const chapters: HomeworkChapter[] = [];
    Object.entries(subjectChapterLists).forEach(([subjectKey, list]) => {
        const subjectEn = subjectOf(subjectKey)?.subject.en ?? subjectKey;
        const map = allChapterMaps[subjectKey] ?? {};
        list.forEach((entry) => {
            const chapter = map[entry.id];
            const quiz = chapter?.quiz ?? [];
            if (quiz.length < 5) return;
            chapters.push({ subjectKey, subjectEn, id: entry.id, en: entry.en, ar: entry.ar });
            quiz.forEach((item) => questions.push({
                subjectKey,
                chapterId: entry.id,
                chapterEn: entry.en,
                chapterAr: entry.ar,
                q: item.q,
                options: item.options,
                answer: item.answer,
                why: item.why,
            }));
        });
    });
    cached = { questions, chapters };
    return cached;
};

/** Saturday 00:00 of the week that holds this date. */
export const weekStart = (now = new Date()): Date => {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const offset = (start.getDay() + 1) % 7; /* Saturday is 6: one day back becomes a full week back */
    start.setDate(start.getDate() - offset);
    return start;
};

export const weekKey = (now = new Date()): string => {
    const start = weekStart(now);
    return `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}`;
};

export const weekEnd = (now = new Date()): Date => {
    const start = weekStart(now);
    return new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7);
};

const hash = (text: string): number => {
    let value = 2166136261;
    for (let index = 0; index < text.length; index += 1) {
        value ^= text.charCodeAt(index);
        value = Math.imul(value, 16777619);
    }
    return value >>> 0;
};

const seeded = (seed: number) => () => {
    let state = seed || 1;
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const shuffle = <T,>(items: T[], random: () => number): T[] => {
    const copy = [...items];
    for (let index = copy.length - 1; index > 0; index -= 1) {
        const pick = Math.floor(random() * (index + 1));
        [copy[index], copy[pick]] = [copy[pick], copy[index]];
    }
    return copy;
};

export type Homework = {
    week: string;
    chapters: HomeworkChapter[];
    questions: BankQuestion[];
    endsAt: Date;
};

/** Three chapters, five questions each, the same for the whole week. */
export const homeworkFor = (now = new Date()): Homework => {
    const key = weekKey(now);
    const random = seeded(hash(`dentaverse-homework-${key}`));
    const { questions, chapters } = questionBank();
    const picked = shuffle(chapters, random).slice(0, 3);
    const set: BankQuestion[] = [];
    picked.forEach((chapter) => {
        const own = questions.filter((question) => question.chapterId === chapter.id && question.subjectKey === chapter.subjectKey);
        shuffle(own, random).slice(0, 5).forEach((question) => set.push(question));
    });
    return { week: key, chapters: picked, questions: set, endsAt: weekEnd(now) };
};
