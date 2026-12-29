/* The entry record: five fields, asked once on this device.
   The viewer refuses localStorage, sessionStorage, IndexedDB and cookies (all measured: SecurityError
   inside its sandboxed frame), so the record lives in the viewer's own store — the same one the
   chapter progress uses, kept per viewer and File and carried across revisions. Nothing is sent
   anywhere, and nothing is written into the address. */
import type { User } from './user';

export const ENTRY_KEY = 'dentaverse-progress.entry.v1';

const FIELDS = ['name', 'email', 'faculty', 'year', 'governorate'] as const;

/** The stored record, or null when there is no name yet.
    Only the name is required: every other field is optional on the form, so a reader who typed a
    name and left the rest blank is a returning reader and must not be asked again. */
export const parseEntry = (raw: string): User | null => {
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw) as Partial<User>;
        if (!parsed || typeof parsed !== 'object') return null;
        const name = typeof parsed.name === 'string' ? parsed.name.trim() : '';
        if (!name) return null;
        const read = (field: (typeof FIELDS)[number]) => (typeof parsed[field] === 'string' ? String(parsed[field]).trim() : '');
        return {
            name,
            email: read('email'),
            faculty: read('faculty'),
            year: read('year'),
            governorate: read('governorate'),
        };
    } catch {
        return null;
    }
};

export const serialiseEntry = (user: User): string => JSON.stringify({
    name: user.name,
    email: user.email,
    faculty: user.faculty,
    year: user.year,
    governorate: user.governorate,
});

/* A device-local copy, for hosts that serve the library without the viewer's own store (the public
   mirrors). It is the same five fields, on the same device, and it is only a fallback: the viewer
   store stays the first place read. Nothing leaves the device either way. */
const LOCAL_KEY = 'dentaverse-entry.v1';

export const readEntryLocal = (): User | null => {
    try { return parseEntry(window.localStorage.getItem(LOCAL_KEY) ?? ''); } catch { return null; }
};

export const writeEntryLocal = (user: User) => {
    try { window.localStorage.setItem(LOCAL_KEY, serialiseEntry(user)); } catch { /* sandboxed frame */ }
};

/* «دخول من غير بيانات» is a choice, and a choice the device remembers: the form used to come back
   on every page because a guest leaves no name to recognise. This flag is the guest's record. */
const SKIP_KEY = 'dentaverse-gate-skipped.v1';

export const readGateSkipped = (): boolean => {
    try { return window.localStorage.getItem(SKIP_KEY) === '1'; } catch { return false; }
};

export const writeGateSkipped = () => {
    try { window.localStorage.setItem(SKIP_KEY, '1'); } catch { /* sandboxed frame */ }
};

export const clearGateSkipped = () => {
    try { window.localStorage.removeItem(SKIP_KEY); } catch { /* sandboxed frame */ }
};

export const clearEntryLocal = () => {
    try { window.localStorage.removeItem(LOCAL_KEY); } catch { /* sandboxed frame */ }
};
