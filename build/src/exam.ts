/* Exam mode: one pool per subject built from the chapter data that is already on the site.
   Two kinds of question: the chapter MCQs the content pass wrote, and the image questions
   src/examFigures.ts builds from each figure's own key or label list. Nothing invented. */

import { allChapterMaps } from './content/lazy';
import { figureQuestions, shuffle, type ExamQuestion } from './examFigures';

export type { ExamQuestion };

export const examPool = (subjectKey: string): ExamQuestion[] => {
    const chapters = allChapterMaps[subjectKey] ?? {};
    const pool: ExamQuestion[] = [];

    Object.entries(chapters).forEach(([chapterId, chapter]) => {
        (chapter.quiz ?? []).forEach((item, index) => {
            if (!item?.q || !Array.isArray(item.options) || item.options.length < 2) return;
            pool.push({
                key: `${chapterId}-mcq-${index}`,
                kind: 'mcq',
                q: item.q,
                qEn: item.qEn,
                options: item.options,
                optionsEn: item.optionsEn,
                answer: item.answer,
                why: item.why,
                whyEn: item.whyEn,
                chapter: chapterId,
                subject: subjectKey,
            });
        });

        pool.push(...figureQuestions(chapterId, chapter, subjectKey));
    });

    return pool;
};

/** A paper from one subject, or from every subject at once: half of it reads the chapter's
   pictures, the rest are the chapter MCQs. */
export const buildMixedExam = (subjectKeys: string[], count: number, seed: number): ExamQuestion[] => {
    const pool: ExamQuestion[] = [];
    subjectKeys.forEach((key) => { pool.push(...examPool(key)); });
    const figures = shuffle(pool.filter((item) => item.kind === 'figure'), seed);
    const mcqs = shuffle(pool.filter((item) => item.kind === 'mcq'), seed + 7);
    /* Half the paper is figure reading, the other half is the chapter MCQs. */
    const figureTarget = Math.min(figures.length, Math.ceil(count / 2));
    const chosen = [...figures.slice(0, figureTarget), ...mcqs.slice(0, count - figureTarget)];
    if (chosen.length < count) chosen.push(...figures.slice(figureTarget, figureTarget + (count - chosen.length)));
    return shuffle(chosen, seed + 13).slice(0, count);
};

export const buildExam = (subjectKey: string, count: number, seed: number): ExamQuestion[] =>
    buildMixedExam([subjectKey], count, seed);

/** A paper of chapter MCQs only: from one subject, or from every subject at once.
   Question keys are chapter-scoped, so a paper never repeats a question. */
export const buildMcqExam = (subjectKeys: string[], count: number, seed: number): ExamQuestion[] => {
    const pool: ExamQuestion[] = [];
    subjectKeys.forEach((key) => {
        examPool(key).forEach((item) => {
            if (item.kind === 'mcq') pool.push(item);
        });
    });
    return shuffle(pool, seed).slice(0, Math.min(count, pool.length));
};

/** The chapters' own questions, narrowed to what the student picked. A paper never repeats a
   question: the key is chapter-scoped and the pool is deduplicated before the shuffle. */
export const chapterPool = (
    subjectKeys: string[],
    chapters?: Record<string, string[]> | null,
    withFigures = false,
): ExamQuestion[] => {
    const seen = new Set<string>();
    const pool: ExamQuestion[] = [];
    subjectKeys.forEach((key) => {
        const wanted = chapters?.[key];
        examPool(key).forEach((item) => {
            if (!withFigures && item.kind !== 'mcq') return;
            if (wanted && wanted.length > 0 && !wanted.includes(item.chapter)) return;
            if (seen.has(item.key)) return;
            seen.add(item.key);
            pool.push(item);
        });
    });
    return pool;
};

/** A paper from the chosen chapters: the bank's MCQs on their own, or half the paper on the
    chapter's own pictures when the student asks for them. */
export const buildPaper = (options: {
    subjects: string[];
    chapters?: Record<string, string[]> | null;
    count: number;
    seed: number;
    withFigures?: boolean;
    englishOnly?: boolean;
}): ExamQuestion[] => {
    const { subjects, chapters, count, seed, withFigures = false, englishOnly = false } = options;
    const pool = chapterPool(subjects, chapters, withFigures)
        .filter((item) => !englishOnly || Boolean(item.qEn && item.optionsEn && item.optionsEn.length >= item.options.length && item.optionsEn.every(Boolean) && item.whyEn));
    if (!withFigures) return shuffle(pool, seed).slice(0, Math.min(count, pool.length));
    const figures = shuffle(pool.filter((item) => item.kind === 'figure'), seed + 7);
    const mcqs = shuffle(pool.filter((item) => item.kind === 'mcq'), seed + 11);
    const figureTarget = Math.min(figures.length, Math.ceil(count / 2));
    const chosen = [...figures.slice(0, figureTarget), ...mcqs.slice(0, count - figureTarget)];
    if (chosen.length < count) chosen.push(...mcqs.slice(count - figureTarget, count - figureTarget + (count - chosen.length)));
    if (chosen.length < count) chosen.push(...figures.slice(figureTarget, figureTarget + (count - chosen.length)));
    return shuffle(chosen, seed + 13).slice(0, Math.min(count, chosen.length));
};
