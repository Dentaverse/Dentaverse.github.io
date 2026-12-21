import React from 'react';

export default function ToothMark({ size = 26 }: { size?: number }) {
    return <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <defs>
            <linearGradient id="toothGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#34dcff" />
                <stop offset="100%" stopColor="#1a86e8" />
            </linearGradient>
        </defs>
        <path d="M16 4c-2.4 0-3.6 1-5.2 1S7.6 4 6.4 6.2c-1.4 2.6-.6 5.6.2 8 .8 2.5 1 4.2 1.4 7.4.3 2.4.6 6.4 2.4 6.4 1.6 0 1.4-3.6 2-6.2.3-1.4.9-2.4 1.6-2.4s1.3 1 1.6 2.4c.6 2.6.4 6.2 2 6.2 1.8 0 2.1-4 2.4-6.4.4-3.2.6-4.9 1.4-7.4.8-2.4 1.6-5.4.2-8C22 4 19.8 5 18.4 5S18.4 4 16 4z"
            fill="none" stroke="url(#toothGrad)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx="26" cy="6" r="1.6" fill="#34dcff" />
    </svg>;
}
