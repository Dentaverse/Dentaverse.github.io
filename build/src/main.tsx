import React from 'react';
import { createRoot } from 'react-dom/client';
import { FileRouter } from './kit';
import { App } from './App';
import './style.css';

/* The page is his project: its own title, its own icon and its own description, set here so
   they hold on any host and never fall back to a platform name. */
const TITLE = 'Dentaverse Library — Dr. Abdullah El-Sebaey';
const DESCRIPTION = 'مكتبة تعليمية لسنة أولى طب أسنان: شباتر مشروحة بالعربي ومصطلحاتها بالإنجليزي، صور بمفاتيح مرقّمة، مصطلحات، أسئلة وامتحانات.';
const FAVICON = 'data:image/png;base64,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';

/* The static page already carries its own title: a chapter name, a subject name, the sources page.
   The shell title is only a fallback for a page that arrived with none, so booting never overwrites
   the title the page came with. */
if (!document.title || document.title === 'Dentaverse Library' || document.title === TITLE) document.title = TITLE;

/* A tag the static page came with is the page's own: the subject pages carry their English
   description and their own social tags, and booting must not replace them with the site-wide
   Arabic one. The site-wide value only fills a tag the page arrived without. */
const meta = (attr: 'name' | 'property', key: string, content: string, keepPage = false) => {
    let tag = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
    if (!tag) { tag = document.createElement('meta'); tag.setAttribute(attr, key); document.head.append(tag); }
    if (!keepPage || !tag.content) tag.content = content;
};
meta('name', 'description', DESCRIPTION, true);
meta('name', 'theme-color', '#000000');
meta('name', 'application-name', 'Dentaverse Library — Dr. Abdullah El-Sebaey', true);
meta('property', 'og:title', TITLE, true);
meta('property', 'og:description', DESCRIPTION, true);
meta('property', 'og:type', 'website', true);
meta('property', 'og:locale', 'ar_EG', true);
meta('property', 'og:site_name', 'Dr. Abdullah El-Sebaey', true);

for (const rel of ['icon', 'apple-touch-icon']) {
    const link = document.createElement('link');
    link.rel = rel;
    link.type = 'image/png';
    link.href = FAVICON;
    document.head.append(link);
}


createRoot(document.getElementById('root')!).render(<FileRouter><App /></FileRouter>);
