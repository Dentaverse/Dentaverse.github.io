/* The page furniture, ours. Each component renders the markup the stylesheet already targets:
   file-card, file-group, file-caption, file-callout, file-closing, file-button. */
import React from 'react';

export function FileCard({ children, dir = 'rtl', lang = 'ar', width = 'fluid', className }: {
    children?: React.ReactNode; dir?: string; lang?: string; width?: string; className?: string;
}) {
    return <main className={`file-card${className ? ' ' + className : ''}`} dir={dir} lang={lang} data-width={width}>{children}</main>;
}

export function Header({ children, className }: { children?: React.ReactNode; className?: string }) {
    return <header className={className}>{children}</header>;
}

export function Group({ children, label, heading, className }: {
    children?: React.ReactNode; label?: React.ReactNode; heading?: React.ReactNode; className?: string;
}) {
    const id = React.useId();
    const text = typeof heading === 'string' ? heading : heading ? label : undefined;
    return <section className={`file-group${className ? ' ' + className : ''}`} aria-labelledby={text ? id : undefined}>
        {(label || text) && <hgroup className="file-group-head">
            {label ? <p className="file-group-label">{label}</p> : null}
            {text ? <h2 id={id} className="file-group-heading">{text}</h2> : null}
        </hgroup>}
        {children}
    </section>;
}

export function Paragraph({ children, className }: { children?: React.ReactNode; className?: string }) {
    return <p className={className}>{children}</p>;
}

export function Text({ children, className }: { children?: React.ReactNode; className?: string }) {
    return <div className={className}>{children}</div>;
}

export function Caption({ children, className }: { children?: React.ReactNode; className?: string }) {
    return <p className={`file-caption${className ? ' ' + className : ''}`}>{children}</p>;
}

export function Callout({ children, title, tone, className }: {
    children?: React.ReactNode; title?: React.ReactNode; tone?: string; className?: string;
}) {
    return <aside className={`file-callout${className ? ' ' + className : ''}`} data-tone={tone}>
        {title ? <p className="file-callout-title">{title}</p> : null}
        {children}
    </aside>;
}

export function Closing({ children, className }: { children?: React.ReactNode; className?: string }) {
    return <footer className={`file-closing${className ? ' ' + className : ''}`}>{children}</footer>;
}

export function Bullets({ items, className }: { items?: React.ReactNode[]; className?: string }) {
    return <ul className={className}>{(items ?? []).map((item, index) => <li key={index}>{item}</li>)}</ul>;
}

export function Facts({ items, children, className }: {
    items?: { label: React.ReactNode; value: React.ReactNode }[]; children?: React.ReactNode; className?: string;
}) {
    if (!items) return <div className={className}>{children}</div>;
    return <dl className={className}>{items.map((item, index) => <React.Fragment key={index}>
        <dt>{item.label}</dt><dd>{item.value}</dd>
    </React.Fragment>)}</dl>;
}

export function Rows({ children, className }: { children?: React.ReactNode; className?: string }) {
    return <div className={className}>{children}</div>;
}

export function Row({ children, className }: { children?: React.ReactNode; className?: string }) {
    return <div className={className}>{children}</div>;
}

export function Table({ children, className }: { children?: React.ReactNode; className?: string }) {
    return <table className={className}>{children}</table>;
}

export function TextField({ value, onChange, placeholder, className, ...rest }: {
    value?: string; onChange?: (next: string) => void; placeholder?: string; className?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'>) {
    return <input {...rest} className={className} value={value ?? ''} placeholder={placeholder}
        onChange={(event) => onChange?.(event.target.value)} />;
}

export function ButtonLink({ href, children, variant = 'primary', compact, className, ...rest }: {
    href: string; children?: React.ReactNode; variant?: 'primary' | 'secondary'; compact?: boolean; className?: string;
} & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
    return <a {...rest} href={href} data-variant={variant}
        className={`file-button${compact ? ' is-compact' : ''}${className ? ' ' + className : ''}`}>{children}</a>;
}
