'use client';

const EIGHT_TRIGRAMS = ['☰', '☱', '☲', '☳', '☴', '☵', '☶', '☷'] as const;

const DIA_CHI_12 = [
  'TÝ',
  'SỬU',
  'DẦN',
  'MÃO',
  'THÌN',
  'TỴ',
  'NGỌ',
  'MÙI',
  'THÂN',
  'DẬU',
  'TUẤT',
  'HỢI',
] as const;

const RING_24_SON =
  'TÝ · QUÝ · SỬU · CẤN · DẦN · GIÁP · MÃO · ẤT · THÌN · TỐN · TỴ · BÍNH · NGỌ · ĐINH · MÙI · KHÔN · THÂN · CANH · DẬU · TÂN · TUẤT · CÀN · HỢI · NHÂM · ';

/** 8 quái Hậu Thiên từ Bắc (0° = Khảm) theo chiều kim đồng hồ */
const HAU_THIEN_TRIGRAM_BITS: ReadonlyArray<readonly [0 | 1, 0 | 1, 0 | 1]> = [
  [0, 1, 0], // Khảm (Bắc)
  [0, 0, 1], // Cấn (Đông Bắc)
  [1, 0, 0], // Chấn (Đông)
  [0, 1, 1], // Tốn (Đông Nam)
  [1, 0, 1], // Ly (Nam)
  [0, 0, 0], // Khôn (Tây Nam)
  [1, 1, 0], // Đoài (Tây)
  [1, 1, 1], // Càn (Tây Bắc)
];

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
 * Trận bàn La Kinh cổ phong 3 vòng đồng tâm (45s / 65s ngược chiều / 95s):
 * - Vòng ngoài (45s thuận): vạch chia độ, 8 quẻ Bát Quái (☰ ☱ ☲ ☳ ☴ ☵ ☶ ☷) & 12 Địa Chi.
 * - Vòng giữa (65s ngược): 24 Sơn & vạch Bát Quái Hậu Thiên.
 * - Vòng trong (95s thuận): phù văn hình học SVG tự vẽ (bát giác, sao tám cánh & huy hiệu hình học).
 * - Trung tâm Thiên Trì tĩnh định cực.
 */
export function LaKinhSvg({ className = '' }: { className?: string }) {
  const ticks = Array.from({ length: 72 }, (_, idx) => {
    const angle = idx * 5;
    const isMajor = idx % 9 === 0;
    const isMid = idx % 3 === 0;
    const outer = polar(220, 220, 212, angle);
    const inner = polar(220, 220, isMajor ? 196 : isMid ? 202 : 206, angle);
    return { angle, isMajor, isMid, outer, inner };
  });

  const chiDividers = Array.from({ length: 12 }, (_, idx) => {
    const angle = idx * 30 - 15;
    const outer = polar(220, 220, 174, angle);
    const inner = polar(220, 220, 138, angle);
    return { angle, outer, inner };
  });

  // Đỉnh bát giác cho phù văn hình học vòng trong (95s)
  const octagonPoints = Array.from({ length: 8 }, (_, i) => {
    const p = polar(220, 220, 74, i * 45 + 22.5);
    return `${p.x},${p.y}`;
  }).join(' ');

  const innerStarPoints = Array.from({ length: 8 }, (_, i) => {
    const p = polar(220, 220, 62, i * 45);
    return `${p.x},${p.y}`;
  }).join(' ');

  return (
    <div
      role="img"
      aria-label="Trận bàn La Kinh ba vòng đồng tâm khắc Bát Quái, 12 Địa Chi và phù văn hình học"
      className={`relative select-none ${className}`}
    >
      {/* Vòng 1 (Ngoài cùng): xoay thuận 45s — khắc 8 quẻ Bát Quái & 12 Địa Chi */}
      <svg
        viewBox="0 0 440 440"
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full animate-wheel-slow"
      >
        <circle cx="220" cy="220" r="214" stroke="#6fd3c1" strokeWidth="1.8" strokeOpacity="0.88" />
        <circle cx="220" cy="220" r="196" stroke="#2e7d73" strokeWidth="1.1" strokeOpacity="0.68" />
        <circle cx="220" cy="220" r="174" stroke="#6fd3c1" strokeWidth="1.5" strokeOpacity="0.8" />
        <circle cx="220" cy="220" r="138" stroke="#2e7d73" strokeWidth="1.35" strokeOpacity="0.74" />

        {ticks.map((t) => (
          <line
            key={t.angle}
            x1={t.inner.x}
            y1={t.inner.y}
            x2={t.outer.x}
            y2={t.outer.y}
            stroke="#6fd3c1"
            strokeOpacity={t.isMajor ? 0.92 : t.isMid ? 0.65 : 0.42}
            strokeWidth={t.isMajor ? 1.6 : 0.9}
          />
        ))}

        {/* 8 quẻ Bát Quái (☰ ☱ ☲ ☳ ☴ ☵ ☶ ☷) trên vành ngoài */}
        {EIGHT_TRIGRAMS.map((glyph, idx) => {
          const angle = idx * 45;
          return (
            <g
              key={glyph}
              transform={`translate(220 220) rotate(${angle}) translate(0 -185)`}
            >
              <text
                x="0"
                y="0"
                textAnchor="middle"
                dominantBaseline="central"
                fill="#6fd3c1"
                fontSize="14.5"
                fontWeight="600"
              >
                {glyph}
              </text>
            </g>
          );
        })}

        {chiDividers.map((d) => (
          <line
            key={d.angle}
            x1={d.inner.x}
            y1={d.inner.y}
            x2={d.outer.x}
            y2={d.outer.y}
            stroke="#2e7d73"
            strokeOpacity="0.58"
            strokeWidth="1.1"
          />
        ))}

        {DIA_CHI_12.map((chi, idx) => {
          const angle = idx * 30;
          return (
            <g
              key={chi}
              transform={`translate(220 220) rotate(${angle}) translate(0 -155)`}
            >
              <text
                x="0"
                y="0"
                textAnchor="middle"
                dominantBaseline="central"
                fill="#e8eef2"
                fontSize="12.5"
                fontWeight="700"
                letterSpacing="1.1"
                className="font-body"
              >
                {chi}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Vòng 2 (Giữa): xoay ngược chiều 65s — 24 Sơn & vạch Bát Quái Hậu Thiên */}
      <svg
        viewBox="0 0 440 440"
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full animate-wheel-mid"
      >
        <defs>
          <path id="tinhban-son-path" d={circlePath(220, 220, 124)} />
        </defs>

        <circle cx="220" cy="220" r="116" stroke="#2e7d73" strokeWidth="1.25" strokeOpacity="0.68" />
        <circle cx="220" cy="220" r="84" stroke="#6fd3c1" strokeWidth="1.1" strokeOpacity="0.55" />

        <text
          fill="#6fd3c1"
          fontSize="8.8"
          letterSpacing="1.5"
          className="font-body font-semibold"
        >
          <textPath href="#tinhban-son-path" startOffset="0.5%">
            {RING_24_SON}
          </textPath>
        </text>

        {HAU_THIEN_TRIGRAM_BITS.map((bits, idx) => {
          const angle = idx * 45;
          return (
            <g
              key={angle}
              transform={`translate(220 220) rotate(${angle}) translate(0 -100)`}
            >
              {bits.map((bit, bIdx) => {
                const y = (1 - bIdx) * 5;
                return bit === 1 ? (
                  <line
                    key={bIdx}
                    x1="-9"
                    y1={y}
                    x2="9"
                    y2={y}
                    stroke="#6fd3c1"
                    strokeOpacity="0.88"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                ) : (
                  <g key={bIdx}>
                    <line
                      x1="-9"
                      y1={y}
                      x2="-2"
                      y2={y}
                      stroke="#6fd3c1"
                      strokeOpacity="0.88"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <line
                      x1="2"
                      y1={y}
                      x2="9"
                      y2={y}
                      stroke="#6fd3c1"
                      strokeOpacity="0.88"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>

      {/* Vòng 3 (Trong cùng): xoay thuận rất chậm 95s — phù văn hình học tự vẽ bằng SVG */}
      <svg
        viewBox="0 0 440 440"
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full animate-wheel-inner"
      >
        <polygon
          points={octagonPoints}
          stroke="#6fd3c1"
          strokeOpacity="0.72"
          strokeWidth="1.15"
        />
        <polygon
          points={innerStarPoints}
          stroke="#6fd3c1"
          strokeOpacity="0.55"
          strokeWidth="0.95"
          strokeDasharray="4 3"
        />

        {/* 8 phù văn hình học (hồi văn & ấn ký tối giản) xoay đều quanh vòng trong */}
        {Array.from({ length: 8 }, (_, idx) => {
          const angle = idx * 45;
          return (
            <g
              key={angle}
              transform={`translate(220 220) rotate(${angle}) translate(0 -66)`}
            >
              <path
                d="M-5 -4H5V4H-3V0H3"
                stroke="#6fd3c1"
                strokeOpacity="0.85"
                strokeWidth="1.15"
                strokeLinecap="square"
              />
              <circle cx="0" cy="-9" r="1.4" fill="#6fd3c1" fillOpacity="0.8" />
            </g>
          );
        })}
      </svg>

      {/* Thiên Trì trung tâm tĩnh (Trời tròn Đất vuông & Kim chỉ Nam Chu Sa) */}
      <svg
        viewBox="0 0 440 440"
        fill="none"
        aria-hidden="true"
        className="relative w-full h-full"
      >
        <circle cx="220" cy="220" r="46" fill="#0a0f1a" stroke="#c0392b" strokeWidth="1.7" />
        <rect
          x="197"
          y="197"
          width="46"
          height="46"
          stroke="#2e7d73"
          strokeOpacity="0.78"
          strokeWidth="1.1"
        />
        <line x1="220" y1="179" x2="220" y2="261" stroke="#c0392b" strokeWidth="1.8" />
        <polygon points="220,174 215.5,184 224.5,184" fill="#c0392b" />
        <circle cx="220" cy="220" r="4.5" fill="#6fd3c1" />
      </svg>
    </div>
  );
}
