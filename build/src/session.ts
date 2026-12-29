/* The profile as a session in the URL, only when the reader asks for it. The preview frame refuses
   localStorage, sessionStorage and cookies (measured: both throw SecurityError, cookies are
   dropped), so the address bar is the one thing that survives a reload. That is also why it is
   opt-in: a link carries the name only if the reader ticked the box, so a link he shares with a
   classmate carries nothing. Nothing else stores the profile: no cookie, no second copy. */
import type { User } from './user';

const PARAM = 'u';

const encode = (user: User): string => {
    const json = JSON.stringify(user);
    /* Arabic names need UTF-8 safe base64. */
    return window.btoa(String.fromCharCode(...new TextEncoder().encode(json)));
};

const decode = (raw: string): User | null => {
    try {
        const bytes = Uint8Array.from(window.atob(raw), (c) => c.charCodeAt(0));
        const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Partial<User>;
        if (!parsed || typeof parsed !== 'object') return null;
        const user: User = {
            name: String(parsed.name ?? '').trim(),
            email: String(parsed.email ?? '').trim(),
            faculty: String(parsed.faculty ?? '').trim(),
            year: String(parsed.year ?? '').trim(),
            governorate: String(parsed.governorate ?? '').trim(),
        };
        /* A malformed or half-written profile falls back to the login screen, never a broken page. */
        return user.name ? user : null;
    } catch {
        return null;
    }
};

export const readProfile = (): User | null => {
    try {
        const raw = new URLSearchParams(window.location.search).get(PARAM);
        return raw ? decode(raw) : null;
    } catch {
        return null;
    }
};

/* Whether this session asked to keep the name. It starts true only when a profile arrived in the
   link, which is the same as saying the reader ticked the box last time. */
let remembered = false;
try {
    remembered = Boolean(new URLSearchParams(window.location.search).get(PARAM));
} catch {
    remembered = false;
}

export const remembersProfile = (): boolean => remembered;

/** Writes the profile into the address bar only when asked, keeping every other parameter (the preview lease). */
export const writeProfile = (user: User, remember: boolean) => {
    remembered = remember;
    try {
        const url = new URL(window.location.href);
        if (remember) url.searchParams.set(PARAM, encode(user));
        else url.searchParams.delete(PARAM);
        window.history.replaceState(window.history.state, '', url.toString());
    } catch {
        /* nothing to do: the session simply does not persist this time */
    }
};

/** Re-attaches the profile after the router rewrites the path, but only for a reader who asked to keep it. */
export const keepProfile = (user: User) => {
    try {
        const url = new URL(window.location.href);
        if (!remembered) {
            if (!url.searchParams.get(PARAM)) return;
            url.searchParams.delete(PARAM);
            window.history.replaceState(window.history.state, '', url.toString());
            return;
        }
        if (url.searchParams.get(PARAM)) return;
        url.searchParams.set(PARAM, encode(user));
        window.history.replaceState(window.history.state, '', url.toString());
    } catch {
        /* ignore */
    }
};
