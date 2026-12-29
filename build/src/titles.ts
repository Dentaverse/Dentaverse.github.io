/* The tab title follows the router, not the page load. Every route in the library already has its
   own title, written once in content/routes.json and used by the build to write each page; this
   reads the same file so an in-app navigation lands on exactly the title a full load would set. */
import routeTitles from './content/route-titles.json';

const AUTHOR = 'Dr. Abdullah El-Sebaey';
const LIBRARY = 'Dentaverse Library';

/* The build strips the old suffix before adding the author's name; a title that kept it would
   read "… — Dentaverse Library — Dr. Abdullah El-Sebaey". */
const strip = (title: string): string => String(title)
    .replace(/\s*—\s*Dentaverse Library\s*$/, '')
    .replace(/\s*—\s*Dr\. Abdullah El-Sebaey\s*$/, '')
    .trim();

const titles = new Map<string, string>();
for (const [path, title] of routeTitles as [string, string][]) {
    if (path === '/') continue;
    titles.set(path.replace(/\/+$/, '') || '/', strip(title));
}

/** The title a full load of this address would set, author included. */
export const titleForPath = (pathname: string): string => {
    const clean = (pathname || '/').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
    /* The front door carries the library's own name, as its own page does. */
    if (clean === '/' || clean === '/c') return `${LIBRARY} — ${AUTHOR}`;
    let found = titles.get(clean);
    if (!found) {
        /* A route with something on the end (a progress code, a sub-address) keeps the title of
           the page it belongs to. */
        let best = '';
        for (const key of titles.keys()) {
            if (key !== '/' && (clean === key || clean.startsWith(key + '/')) && key.length > best.length) best = key;
        }
        if (best) found = titles.get(best);
    }
    return `${found || LIBRARY} — ${AUTHOR}`;
};
