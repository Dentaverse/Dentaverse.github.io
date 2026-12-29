/* The clinical cases: five per subject, compiled at build time from cue-cases.md.

   Each case is one teaching case tied to the chapter it came from: a short body, then three
   questions with their answers, kept behind «الإجابة» the way the question bank keeps its own so a
   student can work the case before reading the answer.

   The file arrives with the page, not with the app. */

export type CaseItem = {
    subject: string;
    title: string;
    chapter: string;
    body: string[];
    qa: { q: string; a: string }[];
};

/* The cases file names the subject «quality»; the library calls that subject quality-in-dentistry. */
export const caseSubjectKey = (subject: string): string => (subject === 'quality' ? 'quality-in-dentistry' : subject);

let items: CaseItem[] | null = null;
let job: Promise<void> | null = null;

export const loadCases = (): Promise<void> => {
    if (job) return job;
    job = import('./content/cue-cases.json')
        .then((mod) => {
            const inner = (mod as { default?: unknown }).default ?? mod;
            items = (Array.isArray(inner) ? inner : []) as CaseItem[];
        })
        .catch(() => { items = []; });
    return job;
};

export const casesLoaded = (): boolean => items !== null;

export const allCases = (): CaseItem[] => items ?? [];

export const casesFor = (subjectKey: string): CaseItem[] =>
    allCases().filter((item) => caseSubjectKey(item.subject) === subjectKey);
