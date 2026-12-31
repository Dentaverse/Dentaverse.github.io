/* Image questions built from a figure's own data.
   A numbered pointer is only asked where the picture prints a number (its key). Every other
   figure is asked through its own label list: the term, what the chapter says it does, and
   which of four structures the picture does not contain. Nothing is invented, and no question
   says «الرقم» over a picture that has no numbers in it. */

export type ExamQuestion = {
    key: string;
    kind: 'mcq' | 'figure';
    q: string;
    qEn?: string;
    options: string[];
    optionsEn?: string[];
    answer: number;
    why: string;
    whyEn?: string;
    chapter: string;
    subject: string;
    figure?: { url: string; caption: string };
    /* how the question was built, and what the answer is grounded in */
    variant?: 'pointer' | 'label-name' | 'function' | 'absent';
    ground?: 'key' | 'labels' | 'section' | 'absence';
};

export type ExamLabel = { ar?: string; en?: string };
export type ExamKeyEntry = { n: number; ar: string; en?: string };
export type ExamFigure = {
    url: string;
    caption?: string;
    section?: number;
    labels?: ExamLabel[];
    key?: ExamKeyEntry[];
};
export type ExamSection = { ar?: string; blocks?: unknown[] };
export type ExamChapter = {
    figures?: ExamFigure[];
    sections?: ExamSection[];
    terms?: ExamLabel[];
};

export const arDigits = (value: number | string) => String(value);

/** Small deterministic shuffle so a question set stays put while the page is open. */
export const shuffle = <T,>(items: T[], seed: number): T[] => {
    const out = items.slice();
    let state = seed || 1;
    for (let i = out.length - 1; i > 0; i -= 1) {
        state = (state * 1103515245 + 12345) % 2147483648;
        const j = state % (i + 1);
        const swap = out[i];
        out[i] = out[j];
        out[j] = swap;
    }
    return out;
};

export const pickDistractors = (pool: string[], correct: string, count: number): string[] => {
    const seen = new Set([correct]);
    const out: string[] = [];
    for (const item of pool) {
        if (out.length >= count) break;
        if (seen.has(item)) continue;
        seen.add(item);
        out.push(item);
    }
    return out;
};

/* Arabic matching: drop the diacritics and the tatweel and unify the alef forms, so
   «الكُلية» and «الكلية» are one word when a label is looked for in the chapter text. */
const norm = (text: string): string => String(text ?? '')
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();

/* A label is a word, not a fragment: «التاج» must not match inside «التاجي». A letter
   straight after the match means the text says a different word, so the match is refused.
   Letters in front are allowed, because Arabic attaches و and ب and ال to the same word. */
const hasTerm = (haystack: string, term: string): boolean => {
    const h = norm(haystack);
    const t = norm(term);
    if (t.length < 3) return false;
    let from = 0;
    for (;;) {
        const at = h.indexOf(t, from);
        if (at < 0) return false;
        const next = h.charAt(at + t.length);
        if (!/[\u0621-\u064A]/.test(next)) return true;
        from = at + 1;
    }
};

/** Option text as a student reads it: the content pass writes **bold** marks, which belong
   in the chapter body, not inside an exam option. */
const plain = (text: string): string => String(text ?? '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();

const SENTENCE_SPLIT = /(?<=[.؟!])\s+|\n+/;

/** Every string a block carries, except the block-type marker itself. */
const blockText = (block: unknown): string[] => {
    if (typeof block === 'string') return [block];
    if (!block || typeof block !== 'object') return [];
    const out: string[] = [];
    Object.entries(block as Record<string, unknown>).forEach(([name, value]) => {
        if (name === 't') return;
        if (typeof value === 'string') out.push(value);
        else if (Array.isArray(value)) value.forEach((item) => { if (typeof item === 'string') out.push(item); });
    });
    return out;
};

const sentencesOf = (section?: ExamSection): string[] => {
    const out: string[] = [];
    (section?.blocks ?? []).forEach((block) => {
        blockText(block).forEach((text) => {
            text.split(SENTENCE_SPLIT).forEach((piece) => {
                const clean = piece.replace(/\s+/g, ' ').trim();
                if (clean.length >= 40) out.push(clean);
            });
        });
    });
    return out;
};

/** A sentence of the chapter, kept with the section it came from. */
type ChapterSentence = { text: string; section: number };

/** Every figure question one chapter can honestly support. */
export const figureQuestions = (chapterId: string, chapter: ExamChapter, subjectKey: string): ExamQuestion[] => {
    const out: ExamQuestion[] = [];
    const figures = chapter.figures ?? [];
    const sections = chapter.sections ?? [];
    const terms = (chapter.terms ?? []).map((term) => (term?.ar ?? '').trim()).filter(Boolean);

    /* The chapter's own sentences and the structures it names, gathered once. The function
       questions answer out of these and nothing else. */
    /* Sections that give advice or set practice questions are not the prose beside a figure,
       and a sentence that is itself a question is never used as an answer. */
    const adviceHeading = /أسئلة|امتحان|قبل ما تقفل|ربط بطب|أخطاء شائعة|تفاصيل بتفرق|خد بالك|نصيحة/;
    const chapterSentences: ChapterSentence[] = [];
    sections.forEach((section, sectionIndex) => {
        if (adviceHeading.test(section?.ar ?? '')) return;
        sentencesOf(section).forEach((text) => {
            if (text.includes('؟')) return;
            chapterSentences.push({ text, section: sectionIndex });
        });
    });
    const usedAnswers = new Set<string>();
    const structureTerms: string[] = Array.from(new Set([
        ...terms,
        ...figures.flatMap((figure) => (figure.labels ?? []).map((entry) => (entry.ar ?? '').trim())),
    ].filter(Boolean)));

    figures.forEach((figure, figureIndex) => {
        if (!figure?.url) return;
        const caption = figure.caption ?? '';
        const shown = { url: figure.url, caption };
        const labels = (figure.labels ?? []).filter((entry) => entry && (entry.ar || entry.en));
        const arLabels = labels.map((entry) => (entry.ar ?? '').trim()).filter(Boolean);
        const enLabels = labels.map((entry) => (entry.en ?? '').trim()).filter(Boolean);
        const ownSection = typeof figure.section === 'number' ? figure.section : -1;

        /* 1. A pointer question, only where the picture prints a number. */
        const key = (figure.key ?? []).filter((entry) => entry?.ar);
        if (key.length >= 3) {
            key.forEach((entry, entryIndex) => {
                const others = key.filter((_, position) => position !== entryIndex).map((other) => other.ar);
                const options = shuffle([entry.ar, ...pickDistractors(others, entry.ar, 3)], entry.n + figureIndex + 1);
                const answer = options.indexOf(entry.ar);
                if (answer < 0) return;
                const enOf = (ar: string) => key.find((item) => item.ar === ar)?.en ?? '';
                const optionsEn = options.map(enOf);
                out.push({
                    key: `${chapterId}-fig${figureIndex}-n${entry.n}`,
                    kind: 'figure',
                    q: `إيه اللي بيشير له الرقم ${arDigits(entry.n)} في الصورة؟`,
                    qEn: `What does number ${entry.n} point to in the picture?`,
                    options,
                    optionsEn: optionsEn.every(Boolean) ? optionsEn : undefined,
                    answer,
                    why: `${arDigits(entry.n)} = ${entry.ar}${entry.en ? ` (${entry.en})` : ''}`,
                    whyEn: entry.en ? `${entry.n} = ${entry.en}` : undefined,
                    chapter: chapterId,
                    subject: subjectKey,
                    figure: shown,
                    variant: 'pointer',
                    ground: 'key',
                });
            });
        }

        /* 2. The term: the Arabic name is the prompt, the English label is the answer,
              and every distractor is another label of the same picture. */
        let termQuestions = 0;
        labels.forEach((entry, labelIndex) => {
            if (termQuestions >= 2) return;
            const ar = (entry.ar ?? '').trim();
            const en = (entry.en ?? '').trim();
            if (!ar || !en) return;
            const options = shuffle([en, ...pickDistractors(enLabels.filter((item) => item !== en), en, 3)], figureIndex + labelIndex + 1);
            const answer = options.indexOf(en);
            if (options.length < 3 || answer < 0) return;
            termQuestions += 1;
            out.push({
                key: `${chapterId}-fig${figureIndex}-l${labelIndex}`,
                kind: 'figure',
                q: `الصورة دي في الشابتر معاها لستة أسماء. إيه الاسم الإنجليزي لـ«${ar}»؟`,
                options,
                answer,
                why: `«${ar}» = ${en}`,
                chapter: chapterId,
                subject: subjectKey,
                figure: shown,
                variant: 'label-name',
                ground: 'labels',
            });
        });

        /* 3. What the label does, answered by the sentence the chapter writes about it: the
              sentence next to the figure first, then the nearest one in the same chapter.
              Only a sentence that reads as a description of the structure is used: not a
              list line, not a heading, not a bolded title. The wrong options are the
              chapter's own sentences about its other structures. */
        let functionQuestions = 0;
        if (functionQuestions === 0) {
            const readable = (text: string): boolean => {
                const clean = plain(text);
                if (clean.length < 80 || clean.length > 190) return false;
                if (clean.split(' ').length < 12) return false;
                if (clean.includes(':') && clean.indexOf(':') < 45) return false;
                return true;
            };
            labels.forEach((entry, labelIndex) => {
                if (functionQuestions > 0) return;
                const ar = (entry.ar ?? '').trim();
                if (!ar) return;
                const candidates = chapterSentences
                    /* the chapter's opening «ليه الكلام ده مهم؟» is not the text beside the figure */
                    .filter((sentence) => sentence.section > 0)
                    .filter((sentence) => hasTerm(sentence.text, ar) && readable(sentence.text))
                    .filter((sentence) => {
                        const text = norm(plain(sentence.text));
                        const at = text.indexOf(norm(ar));
                        return at >= 0 && at <= text.length * 0.5;
                    })
                    .sort((a, b) => (Math.abs(a.section - ownSection) - Math.abs(b.section - ownSection))
                        || (arLabels.filter((other) => other !== ar && hasTerm(a.text, other)).length
                            - arLabels.filter((other) => other !== ar && hasTerm(b.text, other)).length));
                if (candidates.length === 0) return;
                const answerSentence = plain(candidates[0].text);
                if (usedAnswers.has(answerSentence)) return;
                const others = chapterSentences
                    .filter((sentence) => sentence.section > 0)
                    .filter((sentence) => plain(sentence.text) !== answerSentence
                        && !hasTerm(sentence.text, ar)
                        && readable(sentence.text)
                        && structureTerms.some((term) => term !== ar && hasTerm(sentence.text, term)))
                    .sort((a, b) => Math.abs(a.section - ownSection) - Math.abs(b.section - ownSection))
                    .map((sentence) => plain(sentence.text));
                const options = shuffle([answerSentence, ...pickDistractors(others, answerSentence, 3)], figureIndex + labelIndex + 7);
                const answer = options.indexOf(answerSentence);
                if (options.length < 3 || answer < 0) return;
                functionQuestions += 1;
                usedAnswers.add(answerSentence);
                /* The review screen shows this line, so it names the section the answer came
                   from: a student who got it wrong can open the chapter and find the paragraph. */
                const heading = (sections[candidates[0].section]?.ar ?? '').trim();
                const beside = candidates[0].section === ownSection;
                const where = heading
                    ? `الإجابة من نص «${heading}»${beside ? ' اللي جنب الصورة' : ''} في الشابتر.`
                    : `الإجابة من نص الشابتر${beside ? ' اللي جنب الصورة' : ''}.`;
                out.push({
                    key: `${chapterId}-fig${figureIndex}-f${labelIndex}`,
                    kind: 'figure',
                    q: `الشابتر بيقول إيه عن «${ar}» اللي في الصورة دي؟`,
                    options,
                    answer,
                    why: where,
                    chapter: chapterId,
                    subject: subjectKey,
                    figure: shown,
                    variant: 'function',
                    ground: 'section',
                });
            });
        }

        /* 4. Which of four is not in the picture: one real structure from the same chapter
              that this figure does not carry, against three labels it does carry. */
        if (arLabels.length >= 3) {
            const pool: string[] = [];
            figures.forEach((other, position) => {
                if (position === figureIndex) return;
                (other.labels ?? []).forEach((entry) => { if (entry?.ar) pool.push(entry.ar.trim()); });
            });
            const chapterText = chapterSentences.map((sentence) => sentence.text).join(' ');
            /* A structure the picture or the text beside it already names cannot be the answer:
               «السيتوبلازم» is not on the label list but it is plainly in the photograph, so the
               question would be arguable. The candidate has to share no word with the caption
               and appear nowhere in the section the figure sits in. */
            const ownText = chapterSentences.filter((sentence) => sentence.section === ownSection).map((sentence) => sentence.text).join(' ');
            const words = (text: string): string[] => norm(text).split(' ').filter((word) => word.length >= 4);
            /* Two phrasings of one name are not two names. «البلازما (الفراغات الفاتحة بين الخلايا)»
               and the picture's «مسافات فاتحة = بلازما» are the same thing, and offering one as the
               absent name marks a student wrong for knowing the subject. Any word they share, once
               the Arabic article is stripped, disqualifies the candidate. */
            const bare = (value: string): string[] => norm(value)
                .replace(/[()（）]/g, ' ')
                .split(' ')
                .map((word) => word.replace(/^ال/, ''))
                .filter((word) => word.length >= 4);
            const labelWords = new Set(arLabels.flatMap((label) => bare(label)));
            const candidates = Array.from(new Set(pool)).filter((term) => term.length >= 3
                && !arLabels.some((present) => hasTerm(present, term) || hasTerm(term, present))
                && !bare(term).some((word) => labelWords.has(word))
                && !hasTerm(caption, term)
                && !hasTerm(ownText, term)
                && !words(term).some((word) => norm(caption).includes(word)));
            if (candidates.length > 0) {
                const absent = candidates[figureIndex % candidates.length];
                const options = shuffle([absent, ...pickDistractors(arLabels, absent, 3)], figureIndex + 3);
                const answer = options.indexOf(absent);
                if (options.length >= 3 && answer >= 0) {
                    out.push({
                        key: `${chapterId}-fig${figureIndex}-x`,
                        kind: 'figure',
                        q: 'الصورة دي في الشابتر معاها لستة أسماء. أي اسم من دول مش مكتوب في مفتاح الصورة؟',
                        options,
                        answer,
                        why: `«${absent}» من الشابتر بس مش من أسماء الصورة. الأسماء اللي معاها: ${arLabels.slice(0, 4).join('، ')}.`,
                        chapter: chapterId,
                        subject: subjectKey,
                        figure: shown,
                        variant: 'absent',
                        ground: 'absence',
                    });
                }
            }
        }
    });

    return out;
};
