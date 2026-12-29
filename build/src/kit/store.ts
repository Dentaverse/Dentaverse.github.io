/* The store, ours: one value per key on this device.
   The shape matches what the app already expects — [value, setValue, { ready }] — so a component
   written against the platform hook keeps working. The read is synchronous and `ready` flips on the
   next tick, which is the same "the store answers a moment later" behaviour the pages were built for. */
import { useCallback, useEffect, useRef, useState } from 'react';

const PREFIX = 'dv-store.';

const read = (key: string, fallback: string): string => {
    try {
        const raw = window.localStorage.getItem(PREFIX + key);
        return raw === null ? fallback : raw;
    } catch {
        return fallback;
    }
};

const write = (key: string, value: string) => {
    try {
        if (value === '') window.localStorage.removeItem(PREFIX + key);
        else window.localStorage.setItem(PREFIX + key, value);
    } catch { /* a sandboxed frame refuses storage; the page still works, it just forgets */ }
};

export type Saved = { ready: boolean };

export const useLocalState = (key: string, initial: string): [string, (next: string) => void, Saved] => {
    const [value, setValue] = useState<string>(() => read(key, initial));
    const [ready, setReady] = useState(false);
    const first = useRef(true);

    useEffect(() => {
        if (first.current) { first.current = false; setReady(true); return; }
        setValue(read(key, initial));
        setReady(true);
    }, [key, initial]);

    const set = useCallback((next: string) => {
        setValue(next);
        write(key, next);
    }, [key]);

    return [value, set, { ready }];
};
