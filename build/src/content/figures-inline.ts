/* The fallback figure map is 2 MB of base64 that only a page showing a figure needs, so it is
   fetched the first time a chapter or a quiz asks for it, never on the home page. */
export const figureInline: Record<string, string> = {};
let inlinePromise: Promise<void> | null = null;

export const ensureFigureInline = (): Promise<void> => {
    if (!inlinePromise) {
        inlinePromise = import('./figures-inline.json').then((mod) => {
            Object.assign(figureInline, (mod as { default: Record<string, string> }).default);
        });
    }
    return inlinePromise;
};
