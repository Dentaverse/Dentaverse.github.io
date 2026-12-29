export type User = {
    name: string;
    email: string;
    faculty: string;
    year: string;
    governorate: string;
    /* Optional, and the only field the reader may leave empty: it is asked for, never required. */
    mobile?: string;
};

const KEY = 'dentaverse-user.v1';
let cached: User | null = null;
let loaded = false;

export const loadUser = (): User | null => {
    if (loaded) return cached;
    loaded = true;
    try {
        const raw = window.localStorage.getItem(KEY);
        if (raw) cached = JSON.parse(raw) as User;
    } catch {
        cached = null;
    }
    return cached;
};

export const saveUser = (user: User) => {
    cached = user;
    loaded = true;
    try { window.localStorage.setItem(KEY, JSON.stringify(user)); } catch { /* sandboxed frame */ }
};

export const currentUser = (): User | null => cached;

/** The preview frame is sandboxed: storage can be blocked entirely. Callers use this to stay honest. */
export const storageAvailable = (): boolean => {
    try {
        window.localStorage.setItem('__dv_probe', '1');
        window.localStorage.removeItem('__dv_probe');
        return true;
    } catch {
        return false;
    }
};

/** Forgets the profile on this device, so the welcome form shows again. */
export const clearUser = () => {
    cached = null;
    loaded = true;
    try { window.localStorage.removeItem(KEY); } catch { /* sandboxed frame */ }
};
