/* Dentaverse Library — recording which option a student chose, for item analysis.
   Two values leave the device: the question id and the index of the option. No name, no device
   id, no address, no free text, no timestamp of its own. It rides inside the app bundle, so a
   question page fetches nothing extra, and it can never delay an answer or show an error.

   The counting and the review both live in one Apps Script project: a public writer that only
   accepts counts, and a review page only the owner's own account can open. This file only ever
   talks to the writer, and only when ATTEMPTS_URL is set. */
import { ATTEMPTS_URL } from './site';

export const attemptsEnabled = (): boolean => ATTEMPTS_URL !== '';

/** Fire and forget: the answer is already recorded on the device before this is called. */
export const recordAttempt = (questionId: string, optionIndex: number): void => {
    if (!ATTEMPTS_URL || !questionId || optionIndex < 0) return;
    const body = JSON.stringify({ q: questionId, o: optionIndex });
    try {
        if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
            /* text/plain keeps it a simple request: no preflight, nothing to wait for */
            navigator.sendBeacon(ATTEMPTS_URL, new Blob([body], { type: 'text/plain;charset=UTF-8' }));
            return;
        }
    } catch (error) { /* fall through to fetch */ }
    try {
        void fetch(ATTEMPTS_URL, { method: 'POST', mode: 'no-cors', keepalive: true, body });
    } catch (error) { /* an answer is never held up by this */ }
};
