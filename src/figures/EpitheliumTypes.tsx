import React from 'react';

const ink = '#0b4a6f';
const soft = '#3a6b86';
const fill = '#eaf6fd';
const accent = '#1a9fe8';
const line = '#cfe6f4';

function Panel({ x, y, ar, en, children }: { x: number; y: number; ar: string; en: string; children: React.ReactNode }) {
    return <g transform={`translate(${x},${y})`}>
        <rect x="0" y="0" width="164" height="128" rx="10" fill="#fffdf9" stroke={line} />
        {children}
        <line x1="8" y1="92" x2="156" y2="92" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
        <text x="82" y="108" textAnchor="middle" fontSize="11" fontWeight="700" fill={ink}>{ar}</text>
        <text x="82" y="121" textAnchor="middle" fontSize="8.5" fill={soft} direction="ltr">{en}</text>
    </g>;
}

export default function EpitheliumTypes() {
    return <svg className="dv-diagram" viewBox="0 0 348 300" role="img" aria-label="أنواع النسيج الطلائي: بسيط حرشفي، بسيط مكعب، بسيط عمودي، مطبق حرشفي">
        <rect x="0" y="0" width="348" height="300" rx="12" fill={fill} />
        <text x="174" y="17" textAnchor="middle" fontSize="10" fill={soft}>الخط الأزرق = الغشاء القاعدي · <tspan direction="ltr">blue line = basement membrane</tspan></text>

        <Panel x={10} y={26} ar="بسيط حرشفي" en="simple squamous">
            {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={30 + i * 34} cy={80} rx={16} ry={7} fill="#fff" stroke={ink} strokeWidth="1.6" />)}
            {[0, 1, 2, 3].map((i) => <circle key={`n${i}`} cx={30 + i * 34} cy={80} r={3.2} fill={ink} />)}
        </Panel>

        <Panel x={184} y={26} ar="بسيط مكعب" en="simple cuboidal">
            {[0, 1, 2, 3].map((i) => <rect key={i} x={18 + i * 34} y={58} width={26} height={30} rx={4} fill="#fff" stroke={ink} strokeWidth="1.6" />)}
            {[0, 1, 2, 3].map((i) => <circle key={`n${i}`} cx={31 + i * 34} cy={73} r={4} fill={ink} />)}
        </Panel>

        <Panel x={10} y={160} ar="بسيط عمودي" en="simple columnar">
            {[0, 1, 2, 3].map((i) => <rect key={i} x={22 + i * 34} y={34} width={22} height={54} rx={4} fill="#fff" stroke={ink} strokeWidth="1.6" />)}
            {[0, 1, 2, 3].map((i) => <circle key={`n${i}`} cx={33 + i * 34} cy={62} r={4} fill={ink} />)}
        </Panel>

        <Panel x={184} y={160} ar="مطبق حرشفي" en="stratified squamous">
            {[0, 1, 2].map((row) => [0, 1, 2, 3].map((i) => <ellipse key={`${row}-${i}`} cx={30 + i * 34} cy={78 - row * 13} rx={16 - row * 1.5} ry={5.5} fill="#fff" stroke={ink} strokeWidth="1.5" />))}
            {[0, 1, 2, 3].map((i) => <circle key={`n${i}`} cx={30 + i * 34} cy={78} r={2.8} fill={ink} />)}
        </Panel>

    </svg>;
}
