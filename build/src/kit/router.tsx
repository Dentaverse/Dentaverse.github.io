/* The router, ours: the plain history API, no platform package.
   It reads location.pathname when the page loads, pushes on navigation and listens to popstate, so a
   chapter URL opens that chapter, back and forward work, and every page keeps a shareable address. */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type Location = { pathname: string; search: string; hash: string; state: unknown };

type RouterValue = {
    location: Location;
    navigate: (to: string, options?: { replace?: boolean }) => void;
};

const readLocation = (): Location => ({
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
    hash: window.location.hash || '',
    state: window.history.state,
});

const RouterContext = createContext<RouterValue | null>(null);

export function FileRouter({ children }: { children?: React.ReactNode }) {
    const [location, setLocation] = useState<Location>(readLocation);

    useEffect(() => {
        const onPop = () => setLocation(readLocation());
        window.addEventListener('popstate', onPop);
        return () => window.removeEventListener('popstate', onPop);
    }, []);

    const navigate = useCallback((to: string, options?: { replace?: boolean }) => {
        if (!to || to === window.location.pathname + window.location.search + window.location.hash) return;
        const next = new URL(to, window.location.origin);
        if (options?.replace) window.history.replaceState(window.history.state, '', next);
        else window.history.pushState({}, '', next);
        setLocation(readLocation());
    }, []);

    const value = useMemo(() => ({ location, navigate }), [location, navigate]);
    return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

const useRouter = (): RouterValue => {
    const value = useContext(RouterContext);
    if (value) return value;
    /* A component rendered outside FileRouter (a stray preview) still gets a working router. */
    return {
        location: readLocation(),
        navigate: (to: string) => { window.history.pushState({}, '', to); window.dispatchEvent(new PopStateEvent('popstate')); },
    };
};

export const useLocation = (): Location => useRouter().location;
export const useNavigate = () => useRouter().navigate;

const isModified = (event: React.MouseEvent) => event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;

export function Link({ to, children, onClick, ...rest }: { to: string; children?: React.ReactNode; onClick?: (event: React.MouseEvent) => void } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
    const navigate = useRouter().navigate;
    return <a
        {...rest}
        href={to}
        onClick={(event) => {
            onClick?.(event);
            if (event.defaultPrevented || isModified(event) || (rest.target && rest.target !== '_self')) return;
            event.preventDefault();
            navigate(to);
        }}
    >{children}</a>;
}

export function NavLink({ to, children, className, ...rest }: { to: string; children?: React.ReactNode; className?: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
    const { location } = useRouter();
    const active = location.pathname === to || (to !== '/' && location.pathname.startsWith(to.replace(/\/$/, '') + '/'));
    return <Link {...rest} to={to} className={className} aria-current={active ? 'page' : undefined}>{children}</Link>;
}

/** `/a/b/*` matches `/a/b` and anything under it; a pattern with no `*` matches exactly. */
const matches = (pattern: string, pathname: string): boolean => {
    if (pattern === '*') return true;
    const prefix = pattern.endsWith('/*') ? pattern.slice(0, -2) : null;
    if (prefix === null) return pathname === pattern || pathname === pattern.replace(/\/$/, '');
    if (prefix === '') return true;
    return pathname === prefix || pathname.startsWith(prefix + '/');
};

/** More literal segments wins; an exact match beats a prefix of the same depth; `*` loses to both. */
const weight = (pattern: string, pathname: string) => {
    if (pattern === '*') return -1;
    const segments = pattern.split('/').filter(Boolean).length;
    const exact = pattern.replace(/\/\*$/, '') === pathname || pattern === pathname;
    return segments * 10 + (exact ? 5 : 0);
};

export function Routes({ children, location }: { children?: React.ReactNode; location?: Location }) {
    const router = useRouter();
    const here = location ?? router.location;
    const pathname = here.pathname || '/';
    const routes = React.Children.toArray(children) as React.ReactElement<{ path?: string; element?: React.ReactNode }>[];
    let best: { node: React.ReactNode; score: number } | null = null;
    for (const route of routes) {
        const pattern = route?.props?.path;
        if (typeof pattern !== 'string' || !matches(pattern, pathname)) continue;
        const score = weight(pattern, pathname);
        if (!best || score > best.score) best = { node: route.props.element ?? null, score };
    }
    return <>{best ? best.node : null}</>;
}

export function Route({ element }: { path?: string; element?: React.ReactNode }) {
    return <>{element}</>;
}
