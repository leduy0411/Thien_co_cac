'use client';

const ASTROLABE_ROMAN_HOUSES =
  'I · II · III · IV · V · VI · VII · VIII · IX · X · XI · XII · ';

const ASTROLABE_LATIN_SIGNS =
  'ARIES · TAURUS · GEMINI · CANCER · LEO · VIRGO · LIBRA · SCORPIO · SAGITTARIUS · CAPRICORNUS · AQUARIUS · PISCES · ';

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: Number((cx + r * Math.cos(rad)).toFixed(2)),
    y: Number((cy + r * Math.sin(rad)).toFixed(2)),
  };
}

function circlePath(cx: number, cy: number, r: number): string {
  return `M ${cx - r},${cy} a ${r},${r} 0 1,1 ${r * 2},0 a ${r},${r} 0 1,1 -${r * 2},0`;
}

/**
 * Astrolabe Phương Tây sinh 100% bằng code (vòng chia độ, rete lệch tâm, alidade, textPath).
 */
export function AstrolabeSvg({ className = '' }: { className?: string }) {
  const ticks = Array.from({ length: 72 }, (_, idx) => {
    const angle = idx * 5;
    const isMajor = idx % 6 === 0;
    const outer = polar(210, 210, 196, angle);
    const inner = polar(210, 210, isMajor ? 182 : 189, angle);
    return { angle, isMajor, outer, inner };
  });

  const meridians = Array.from({ length: 12 }, (_, idx) => {
    const angle = idx * 30;
    const outer = polar(210, 210, 180, angle);
    const inner = polar(210, 210, 56, angle);
    return { angle, outer, inner };
  });

  return (
    <svg
      viewBox="0 0 420 420"
      fill="none"
      role="img"
      aria-label="Astrolabe Phương Tây nhiều vòng chia độ"
      className={className}
    >
      <defs>
        <path id="west-astrolabe-signs" d={circlePath(210, 210, 160)} />
        <path id="west-astrolabe-houses" d={circlePath(210, 210, 118)} />
      </defs>

      {/* Khuyên ngai Astrolabe */}
      <circle cx="210" cy="10" r="7" stroke="#b8923a" strokeWidth="1.4" strokeOpacity="0.7" />

      <g className="animate-wheel-slow" style={{ transformOrigin: '210px 210px' }}>
        <circle cx="210" cy="210" r="198" stroke="#b8923a" strokeWidth="1.6" strokeOpacity="0.72" />
        <circle cx="210" cy="210" r="180" stroke="#b8923a" strokeWidth="1.1" strokeOpacity="0.45" />
        <circle cx="210" cy="210" r="144" stroke="#b8923a" strokeWidth="1.1" strokeOpacity="0.4" />

        {ticks.map((t) => (
          <line
            key={t.angle}
            x1={t.inner.x}
            y1={t.inner.y}
            x2={t.outer.x}
            y2={t.outer.y}
            stroke="#b8923a"
            strokeOpacity={t.isMajor ? 0.85 : 0.35}
            strokeWidth={t.isMajor ? 1.4 : 0.75}
          />
        ))}

        {meridians.map((m) => (
          <line
            key={m.angle}
            x1={m.inner.x}
            y1={m.inner.y}
            x2={m.outer.x}
            y2={m.outer.y}
            stroke="#b8923a"
            strokeOpacity="0.2"
            strokeWidth="0.8"
          />
        ))}

        <text fill="#d9cfb4" fontSize="9.2" letterSpacing="2.05" className="font-ritual">
          <textPath href="#west-astrolabe-signs" startOffset="0.5%">
            {ASTROLABE_LATIN_SIGNS}
          </textPath>
        </text>
      </g>

      {/* Rete lệch tâm & Alidade xoay ngược */}
      <g className="animate-wheel-reverse" style={{ transformOrigin: '210px 210px' }}>
        <circle cx="210" cy="210" r="106" stroke="#b8923a" strokeWidth="1" strokeOpacity="0.4" />
        <circle cx="210" cy="184" r="96" stroke="#3f7f74" strokeWidth="1.7" strokeOpacity="0.78" />
        <line
          x1="44"
          y1="210"
          x2="376"
          y2="210"
          stroke="#b8923a"
          strokeWidth="1.4"
          strokeOpacity="0.55"
        />
        <text fill="#b8923a" fontSize="11" letterSpacing="5.6" className="font-ritual">
          <textPath href="#west-astrolabe-houses" startOffset="2%">
            {ASTROLABE_ROMAN_HOUSES}
          </textPath>
        </text>
      </g>

      <circle
        cx="210"
        cy="210"
        r="56"
        fill="#0f1a2e"
        stroke="#b8923a"
        strokeWidth="1.3"
        strokeOpacity="0.7"
      />
      <circle cx="210" cy="210" r="6" fill="#8e2a2a" stroke="#b8923a" strokeWidth="1.5" />
    </svg>
  );
}
