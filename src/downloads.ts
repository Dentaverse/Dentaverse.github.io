/** Where each chapter's full PDF lives. Private files in the owner's Drive, not shared. */
/* Removed on the owner's instruction: these point at private files in his own Drive, and a
   visitor who taps one gets a Google sign-in instead of a chapter. Kept empty so no Drive
   button renders anywhere. */
export const chapterPdf: Record<string, string> = {};
const chapterPdfLegacy: Record<string, string> = {
    microscopy: 'https://drive.google.com/uc?export=download&id=1S-KeZQZThkMvzF5Pj53m8o26odk5-U0_',
    cell: 'https://drive.google.com/uc?export=download&id=1owKbg24vQfDe896plu4tubdP4sUlWUvW',
    epithelium: 'https://drive.google.com/uc?export=download&id=1LAxJ0M5vQ6HBVGilynUZjWFN5hF4JnCc',
    connective: 'https://drive.google.com/uc?export=download&id=1zMOFzGLawpHXjZheKwYF6AbQMUUWGaRT',
    cartilage: 'https://drive.google.com/uc?export=download&id=1HAYAKhvyn94NW1rcBYmw9nb3FOQqe-8O',
    bone: 'https://drive.google.com/uc?export=download&id=1T8lYZM3o91E0iILY8KbIrLcH1HqzAF7s',
    blood: 'https://drive.google.com/uc?export=download&id=1G2Y59pNSq883381mTKIOo2gn7HPeJ9V6',
    muscular: 'https://drive.google.com/uc?export=download&id=1Wow5YYOx96HJngdfi9hc9sJnhJShnB2b',
    nervous: 'https://drive.google.com/uc?export=download&id=1913tpOIGP4nOM3piMhZWeBYKMe_vGgvs',
    circulatory: 'https://drive.google.com/uc?export=download&id=1oy8aKCoPAynGIOE_9qBgDSBa7tPsYs0n',
    skin: 'https://drive.google.com/uc?export=download&id=1ZRqQusNBaDNM6QYvdlSHBkgAGD7R-e1y',
    lymphatic: 'https://drive.google.com/uc?export=download&id=1u95-V-liLHXtIeXDokZXuIHkTVzP1L0P',
};

/** Download or read links for each book, only where the publisher really serves them. */
export type BookFormat = { label: string; href: string; note: string };

export const bookFormats: Record<string, BookFormat[]> = {
    'Open Histology – Body Systems': [
        { label: 'تحميل EPUB', href: 'https://openpress.universityofgalway.ie/openhistology3/open/download?type=epub', note: 'من موقع الجامعة' },
    ],
    'Histology and Embryology for Dental Hygiene': [
        { label: 'تحميل PDF', href: 'https://openoregon.pressbooks.pub/histologyandembryology/open/download?type=pdf', note: 'من موقع Open Oregon' },
        { label: 'تحميل EPUB', href: 'https://openoregon.pressbooks.pub/histologyandembryology/open/download?type=epub', note: 'من موقع Open Oregon' },
    ],
};

/** Books with no downloadable edition: read on the publisher's site only. */
export const readOnlyBooks = new Set(['Digital Histology']);
