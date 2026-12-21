/* Measures the image-question generator against the content it reads.
   Run: node --experimental-strip-types scripts/exam_figcount.mjs
   For every question it re-checks the answer against the figure's own data, independently
   of the generator's own `ground` label. */
import fs from 'node:fs';
import path from 'node:path';
import { figureQuestions } from '../src/examFigures.ts';

const dir = path.join(process.cwd(), 'src/content/json');
const norm = (text) => String(text ?? '')
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();

const stats = new Map();
const bump = (variant, field) => {
    const row = stats.get(variant) ?? { questions: 0, figures: new Set(), attested: 0, ungrounded: [] };
    row[field] += 1;
    stats.set(variant, row);
};
const seenFigure = (variant, url) => stats.get(variant).figures.add(url);

const perSubject = new Map();
let chapters = 0;
let figuresTotal = 0;
let figuresWithQuestions = 0;
let inFigure = 0;
let ownSectionAnswer = 0;
let elsewhere = 0;

for (const file of fs.readdirSync(dir).sort()) {
    if (!file.endsWith('.json')) continue;
    const subject = file.replace(/\.json$/, '');
    const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    for (const [chapterId, chapter] of Object.entries(data)) {
        if (!chapter || typeof chapter !== 'object') continue;
        chapters += 1;
        const questions = figureQuestions(chapterId, chapter, subject);
        const row = perSubject.get(subject) ?? { questions: 0, figures: new Set() };
        questions.forEach((item) => { row.questions += 1; row.figures.add(item.figure?.url); });
        perSubject.set(subject, row);
        const answered = new Set();
        for (const question of questions) {
            const variant = question.variant ?? 'pointer';
            bump(variant, 'questions');
            seenFigure(variant, question.figure?.url ?? '');
            answered.add(question.figure?.url);
            const figure = (chapter.figures ?? []).find((item) => item?.url === question.figure?.url) ?? {};
            const labels = (figure.labels ?? []).filter((entry) => entry && (entry.ar || entry.en));
            const ar = labels.map((entry) => (entry.ar ?? '').trim()).filter(Boolean);
            const en = labels.map((entry) => (entry.en ?? '').trim()).filter(Boolean);
            const answer = question.options[question.answer] ?? '';
            let attested = false;
            if (variant === 'pointer') {
                attested = (figure.key ?? []).some((entry) => norm(entry?.ar) === norm(answer));
            } else if (variant === 'label-name') {
                attested = en.some((item) => norm(item) === norm(answer));
            } else if (variant === 'function') {
                const asked = (question.q.match(/«([^»]+)»/) ?? [])[1] ?? '';
                attested = asked.length > 0 && ar.some((item) => norm(item) === norm(asked)) && norm(answer).includes(norm(asked));
            } else if (variant === 'absent') {
                const others = question.options.filter((_, position) => position !== question.answer);
                attested = !ar.some((item) => norm(item) === norm(answer))
                    && !norm(figure.caption).includes(norm(answer))
                    && others.every((option) => ar.some((item) => norm(item) === norm(option)));
            }
            if (variant === 'label-name' || variant === 'pointer' || variant === 'absent') inFigure += 1;
            if (variant === 'function') {
                const sections = chapter.sections ?? [];
                const where = sections.findIndex((section) => JSON.stringify(section ?? {}).includes(answer.slice(0, 60)));
                if (where === (figure.section ?? -2)) ownSectionAnswer += 1; else elsewhere += 1;
            }
            if (attested) bump(variant, 'attested');
            else stats.get(variant).ungrounded.push(`${chapterId} ${question.figure?.url} :: ${answer}`);
        }
        figuresTotal += (chapter.figures ?? []).length;
        figuresWithQuestions += answered.size;
    }
}

const pad = (text, width) => String(text).padEnd(width);
console.log(`chapters ${chapters} | figures ${figuresTotal} | figures carrying at least one question ${figuresWithQuestions}`);
console.log(pad('variant', 12) + pad('questions', 11) + pad('figures', 9) + pad('answer attested', 17) + 'fraction');
let all = 0;
let allAttested = 0;
for (const [variant, row] of [...stats.entries()].sort((a, b) => b[1].questions - a[1].questions)) {
    all += row.questions;
    allAttested += row.attested;
    console.log(pad(variant, 12) + pad(row.questions, 11) + pad(row.figures.size, 9) + pad(row.attested, 17) + `${(row.attested / row.questions * 100).toFixed(1)}%`);
    row.ungrounded.slice(0, 5).forEach((item) => console.log(`   ungrounded: ${item}`));
}
console.log(pad('TOTAL', 12) + pad(all, 11) + pad(figuresWithQuestions, 9) + pad(allAttested, 17) + `${(allAttested / all * 100).toFixed(1)}%`);
console.log(`answer is in the figure's own labels or key: ${inFigure} of ${all} (${(inFigure / all * 100).toFixed(1)}%)`);
console.log(`function answers from the section beside the figure: ${ownSectionAnswer}, from elsewhere in the same chapter: ${elsewhere}`);
console.log('per subject:');
[...perSubject.entries()].sort().forEach(([subject, row]) => console.log(`   ${pad(subject, 24)}${pad(row.questions, 6)}${row.figures.size} figures`));
