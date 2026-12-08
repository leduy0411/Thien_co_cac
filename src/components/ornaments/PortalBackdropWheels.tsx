'use client';

const LA_KINH_24_SON =
  'TÝ · QUÝ · SỬU · CẤN · DẦN · GIÁP · MÃO · ẤT · THÌN · TỐN · TỴ · BÍNH · NGỌ · ĐINH · MÙI · KHÔN · THÂN · CANH · DẬU · TÂN · TUẤT · CÀN · HỢI · NHÂM · ';

const LA_KINH_BAT_QUAI =
  'KHẢM · CẤN · CHẤN · TỐN · LY · KHÔN · ĐOÀI · CÀN · ';

const ASTROLABE_DEGREES =
  '0° · 30° · 60° · 90° · 120° · 150° · 180° · 210° · 240° · 270° · 300° · 330° · ';

const ASTROLABE_HOUSES =
  'I · II · III · IV · V · VI · VII · VIII · IX · X · XI · XII · ';

function polarPoint(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: Number((cx + r * Math.cos(rad)).toFixed(2)),
    y: Number((cy + r * Math.sin(rad)).toFixed(2)),
  };
}

function circlePathD(cx: number, cy: number, r: number): string {
  return `M ${cx - r},${cy} a ${r},${r} 0 1,1 ${r * 2},0 a ${r},${r} 0 1,1 -${r * 2},0`;
}

/**
 * La Kinh nhiều vòng đồng tâm sinh bằng code (vạch chia độ + textPath), xoay rất chậm.
 */
export function LaKinhBackdropWheel({ className = '' }: { className?: string }) {
  const ticks = Array.from({ length: 72 }, (_, idx) => {
    const angle = idx * 5;
    const isMajor = idx % 3 === 0;
    const outer = polarPoint(200, 200, 186, angle);
    const inner = polarPoint(200, 200, isMajor ? 174 : 180, angle);
    return { angle, isMajor, outer, inner };
  });

  const spokes = Array.from({ length: 8 }, (_, idx) => {
    const angle = idx * 45;
    const start = polarPoint(200, 200, 52, angle);
    const end = polarPoint(200, 200, 172, angle);
    return { angle, start, end };
  });

  return (
    <svg
      viewBox="0 0 400 400"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <path id="lakinh-ring-outer" d={circlePathD(200, 200, 152)} />
        <path id="lakinh-ring-inner" d={circlePathD(200, 200, 106)} />
      </defs>

      <g className="animate-wheel-slow">
        <circle cx="200" cy="200" r="188" stroke="#b08d3c" strokeOpacity="0.4" strokeWidth="1.4" />
        <circle cx="200" cy="200" r="172" stroke="#b08d3c" strokeOpacity="0.32" strokeWidth="1" />
        <circle cx="200" cy="200" r="138" stroke="#b08d3c" strokeOpacity="0.3" strokeWidth="1" />

        {ticks.map((t) => (
          <line
            key={t.angle}
            x1={t.inner.x}
            y1={t.inner.y}
            x2={t.outer.x}
            y2={t.outer.y}
            stroke="#b08d3c"
            strokeOpacity={t.isMajor ? 0.65 : 0.3}
            strokeWidth={t.isMajor ? 1.2 : 0.7}
          />
        ))}

        <text
          fill="#b08d3c"
          fillOpacity="0.7"
          fontSize="10.2"
          letterSpacing="2.1"
          className="font-heading"
        >
          <textPath href="#lakinh-ring-outer" startOffset="0%">
            {LA_KINH_24_SON}
          </textPath>
        </text>
      </g>

      <g className="animate-wheel-reverse">
        <circle cx="200" cy="200" r="96" stroke="#b08d3c" strokeOpacity="0.35" strokeWidth="1" />
        {spokes.map((s) => (
          <line
            key={s.angle}
            x1={s.start.x}
            y1={s.start.y}
            x2={s.end.x}
            y2={s.end.y}
            stroke="#b08d3c"
            strokeOpacity="0.18"
            strokeWidth="0.8"
          />
        ))}
        <text
          fill="#e8dcc0"
          fillOpacity="0.58"
          fontSize="11"
          letterSpacing="5.4"
          className="font-heading"
        >
          <textPath href="#lakinh-ring-inner" startOffset="2%">
            {LA_KINH_BAT_QUAI}
          </textPath>
        </text>
      </g>

      {/* Thiên trì trung tâm (ô vuông đất - vòng tròn trời) */}
      <circle cx="200" cy="200" r="52" stroke="#b3261e" strokeOpacity="0.55" strokeWidth="1.3" />
      <rect
        x="176"
        y="176"
        width="48"
        height="48"
        stroke="#b08d3c"
        strokeOpacity="0.5"
        strokeWidth="1.1"
      />
      <circle cx="200" cy="200" r="5" fill="#b3261e" fillOpacity="0.8" />
    </svg>
  );
}

/**
 * Astrolabe Phương Tây sinh bằng code (vòng chia độ, rete lệch tâm, chữ La Mã trên textPath).
 * Tuyệt đối không dùng ký tự Unicode cung hoàng đạo hay hành tinh.
 */
export function AstrolabeBackdropWheel({ className = '' }: { className?: string }) {
  const ticks = Array.from({ length: 72 }, (_, idx) => {
    const angle = idx * 5;
    const isMajor = idx % 6 === 0;
    const outer = polarPoint(200, 200, 186, angle);
    const inner = polarPoint(200, 200, isMajor ? 172 : 180, angle);
    return { angle, isMajor, outer, inner };
  });

  const houseLines = Array.from({ length: 12 }, (_, idx) => {
    const angle = idx * 30;
    const start = polarPoint(200, 200, 62, angle);
    const end = polarPoint(200, 200, 170, angle);
    return { angle, start, end };
  });

  return (
    <svg
      viewBox="0 0 400 400"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <path id="astrolabe-ring-deg" d={circlePathD(200, 200, 152)} />
        <path id="astrolabe-ring-houses" d={circlePathD(200, 200, 114)} />
      </defs>

      {/* Khuyên treo ngai Astrolabe (Throne) */}
      <circle cx="200" cy="10" r="7" stroke="#b8923a" strokeOpacity="0.55" strokeWidth="1.4" />

      <g className="animate-wheel-slow">
        <circle cx="200" cy="200" r="188" stroke="#b8923a" strokeOpacity="0.44" strokeWidth="1.4" />
        <circle cx="200" cy="200" r="170" stroke="#b8923a" strokeOpacity="0.3" strokeWidth="1" />
        <circle cx="200" cy="200" r="140" stroke="#b8923a" strokeOpacity="0.28" strokeWidth="1" />

        {ticks.map((t) => (
          <line
            key={t.angle}
            x1={t.inner.x}
            y1={t.inner.y}
            x2={t.outer.x}
            y2={t.outer.y}
            stroke="#b8923a"
            strokeOpacity={t.isMajor ? 0.7 : 0.3}
            strokeWidth={t.isMajor ? 1.3 : 0.75}
          />
        ))}

        <text
          fill="#b8923a"
          fillOpacity="0.72"
          fontSize="10.5"
          letterSpacing="3.8"
          className="font-ritual"
        >
          <textPath href="#astrolabe-ring-deg" startOffset="1%">
            {ASTROLABE_DEGREES}
          </textPath>
        </text>
      </g>

      {/* Rete lệch tâm & Alidade xoay ngược */}
      <g className="animate-wheel-reverse">
        <circle cx="200" cy="200" r="102" stroke="#b8923a" strokeOpacity="0.32" strokeWidth="1" />
        {/* Vòng hoàng đạo lệch tâm (Ecliptic rete ring) */}
        <circle
          cx="200"
          cy="176"
          r="94"
          stroke="#3f7f74"
          strokeOpacity="0.58"
          strokeWidth="1.5"
        />
        {houseLines.map((h) => (
          <line
            key={h.angle}
            x1={h.start.x}
            y1={h.start.y}
            x2={h.end.x}
            y2={h.end.y}
            stroke="#b8923a"
            strokeOpacity="0.18"
            strokeWidth="0.8"
          />
        ))}
        <text
          fill="#d9cfb4"
          fillOpacity="0.6"
          fontSize="11"
          letterSpacing="5.6"
          className="font-ritual"
        >
          <textPath href="#astrolabe-ring-houses" startOffset="2%">
            {ASTROLABE_HOUSES}
          </textPath>
        </text>
        {/* Thanh ngắm Alidade */}
        <line
          x1="54"
          y1="200"
          x2="346"
          y2="200"
          stroke="#b8923a"
          strokeOpacity="0.45"
          strokeWidth="1.3"
        />
      </g>

      {/* Đường kinh vĩ tĩnh & chốt tâm */}
      <circle
        cx="200"
        cy="200"
        r="62"
        stroke="#b8923a"
        strokeOpacity="0.4"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <circle cx="200" cy="200" r="6" fill="#8e2a2a" stroke="#b8923a" strokeWidth="1.4" />
    </svg>
  );
}
