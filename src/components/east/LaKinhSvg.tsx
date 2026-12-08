'use client';

const RING_24_SON =
  'TÝ · QUÝ · SỬU · CẤN · DẦN · GIÁP · MÃO · ẤT · THÌN · TỐN · TỴ · BÍNH · NGỌ · ĐINH · MÙI · KHÔN · THÂN · CANH · DẬU · TÂN · TUẤT · CÀN · HỢI · NHÂM · ';

const RING_HAU_THIEN_BAT_QUAI =
  'KHẢM · CẤN · CHẤN · TỐN · LY · KHÔN · ĐOÀI · CÀN · ';

const RING_DEGREES =
  '0° · 45° · 90° · 135° · 180° · 225° · 270° · 315° · ';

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
 * La Kinh nhiều vòng đồng tâm sinh 100% bằng code (vạch chia độ, 24 Sơn, 8 quái SVG, textPath).
 */
export function LaKinhSvg({ className = '' }: { className?: string }) {
  const ticks = Array.from({ length: 72 }, (_, idx) => {
    const angle = idx * 5;
    const isMajor = idx % 3 === 0;
    const outer = polar(210, 210, 198, angle);
    const inner = polar(210, 210, isMajor ? 184 : 191, angle);
    return { angle, isMajor, outer, inner };
  });

  const mountainDividers = Array.from({ length: 24 }, (_, idx) => {
    const angle = idx * 15 - 7.5;
    const outer = polar(210, 210, 182, angle);
    const inner = polar(210, 210, 142, angle);
    return { angle, outer, inner };
  });

  return (
    <svg
      viewBox="0 0 420 420"
      fill="none"
      role="img"
      aria-label="La Kinh Đông Phương nhiều vòng đồng tâm"
      className={className}
    >
      <defs>
        <path id="lakinh-full-deg" d={circlePath(210, 210, 170)} />
        <path id="lakinh-full-son" d={circlePath(210, 210, 150)} />
        <path id="lakinh-full-quai" d={circlePath(210, 210, 114)} />
      </defs>

      {/* Vòng ngoài & 24 Sơn xoay thuận rất chậm */}
      <g className="animate-wheel-slow" style={{ transformOrigin: '210px 210px' }}>
        <circle cx="210" cy="210" r="200" stroke="#b08d3c" strokeWidth="1.6" strokeOpacity="0.7" />
        <circle cx="210" cy="210" r="182" stroke="#b08d3c" strokeWidth="1.1" strokeOpacity="0.45" />
        <circle cx="210" cy="210" r="142" stroke="#b08d3c" strokeWidth="1.1" strokeOpacity="0.45" />

        {ticks.map((t) => (
          <line
            key={t.angle}
            x1={t.inner.x}
            y1={t.inner.y}
            x2={t.outer.x}
            y2={t.outer.y}
            stroke="#b08d3c"
            strokeOpacity={t.isMajor ? 0.8 : 0.35}
            strokeWidth={t.isMajor ? 1.3 : 0.75}
          />
        ))}

        {mountainDividers.map((d) => (
          <line
            key={d.angle}
            x1={d.inner.x}
            y1={d.inner.y}
            x2={d.outer.x}
            y2={d.outer.y}
            stroke="#b08d3c"
            strokeOpacity="0.28"
            strokeWidth="0.8"
          />
        ))}

        <text
          fill="#bfb093"
          fontSize="9"
          letterSpacing="5.6"
          className="font-ritual"
        >
          <textPath href="#lakinh-full-deg" startOffset="1%">
            {RING_DEGREES}
          </textPath>
        </text>

        <text
          fill="#e8dcc0"
          fontSize="11"
          letterSpacing="2.35"
          className="font-heading font-semibold"
        >
          <textPath href="#lakinh-full-son" startOffset="0.5%">
            {RING_24_SON}
          </textPath>
        </text>
      </g>

      {/* Vòng Bát Quái Hậu Thiên xoay ngược rất chậm */}
      <g className="animate-wheel-reverse" style={{ transformOrigin: '210px 210px' }}>
        <circle cx="210" cy="210" r="104" stroke="#b08d3c" strokeWidth="1" strokeOpacity="0.48" />
        <circle cx="210" cy="210" r="70" stroke="#b08d3c" strokeWidth="1" strokeOpacity="0.48" />

        <text
          fill="#b08d3c"
          fontSize="11.5"
          letterSpacing="6.2"
          className="font-heading font-semibold"
        >
          <textPath href="#lakinh-full-quai" startOffset="2%">
            {RING_HAU_THIEN_BAT_QUAI}
          </textPath>
        </text>

        {/* Vẽ 8 quái bằng các vạch liền/đứt SVG (tuyệt đối không dùng ký tự Unicode) */}
        {HAU_THIEN_TRIGRAM_BITS.map((bits, idx) => {
          const angle = idx * 45;
          return (
            <g
              key={angle}
              transform={`translate(210 210) rotate(${angle}) translate(0 -87)`}
            >
              {bits.map((bit, bIdx) => {
                const y = (1 - bIdx) * 5.5;
                return bit === 1 ? (
                  <line
                    key={bIdx}
                    x1="-9"
                    y1={y}
                    x2="9"
                    y2={y}
                    stroke="#e8dcc0"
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
                      stroke="#e8dcc0"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <line
                      x1="2"
                      y1={y}
                      x2="9"
                      y2={y}
                      stroke="#e8dcc0"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}
            </g>
          );
        })}
      </g>

      {/* Thiên Trì trung tâm: Trời tròn Đất vuông & Kim chỉ Nam Chu Sa */}
      <circle cx="210" cy="210" r="52" fill="#14110f" stroke="#b3261e" strokeWidth="1.5" />
      <rect
        x="184"
        y="184"
        width="52"
        height="52"
        stroke="#b08d3c"
        strokeOpacity="0.65"
        strokeWidth="1.1"
      />
      <line x1="210" y1="166" x2="210" y2="254" stroke="#b3261e" strokeWidth="1.8" />
      <polygon points="210,162 205,174 215,174" fill="#b3261e" />
      <circle cx="210" cy="210" r="5" fill="#b08d3c" />
    </svg>
  );
}
