import { RadarPoint } from '../utils/stats';

interface RadarChartProps {
  primary: RadarPoint[];
  secondary?: RadarPoint[];
  primaryLabel?: string;
  secondaryLabel?: string;
  size?: number;
}

const RINGS = [40, 60, 80, 100, 115];
const MAX_VAL = 115;

function polarToCartesian(cx: number, cy: number, radius: number, index: number, total: number) {
  const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
  return {
    x: cx + Math.cos(angle) * radius,
    y: cy + Math.sin(angle) * radius,
  };
}

export function RadarChart({
  primary,
  secondary,
  primaryLabel,
  secondaryLabel,
  size = 260,
}: RadarChartProps) {
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.30;
  const total = primary.length;

  const toPolygon = (points: RadarPoint[]) =>
    points
      .map((pt, i) => {
        const clamped = Math.max(20, Math.min(MAX_VAL, pt.value));
        const r = (clamped / MAX_VAL) * maxR;
        const { x, y } = polarToCartesian(cx, cy, r, i, total);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label="六维能力雷达图"
        style={{ maxWidth: '100%', height: 'auto' }}
      >
        {/* Background concentric hexagons */}
        {RINGS.map((ring) => {
          const r = (ring / MAX_VAL) * maxR;
          const pts = primary
            .map((_, i) => {
              const p = polarToCartesian(cx, cy, r, i, total);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={ring}
              points={pts}
              fill={ring === 115 ? 'rgba(10, 28, 70, 0.55)' : 'none'}
              stroke={ring === 100 ? 'rgba(0, 216, 255, 0.4)' : 'rgba(156, 178, 222, 0.2)'}
              strokeWidth={ring === 100 ? 1.2 : 0.8}
              strokeDasharray={ring === 100 ? '3 3' : undefined}
            />
          );
        })}

        {/* Axis spokes */}
        {primary.map((_, i) => {
          const edge = polarToCartesian(cx, cy, maxR, i, total);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={edge.x}
              y2={edge.y}
              stroke="rgba(156, 178, 222, 0.2)"
              strokeWidth={0.8}
            />
          );
        })}

        {/* Secondary polygon (PK player B) */}
        {secondary && (
          <polygon
            points={toPolygon(secondary)}
            fill="rgba(0, 216, 255, 0.22)"
            stroke="#00D8FF"
            strokeWidth={2}
          />
        )}

        {/* Primary polygon */}
        <polygon
          points={toPolygon(primary)}
          fill="rgba(247, 232, 0, 0.24)"
          stroke="#F7E800"
          strokeWidth={2.2}
        />

        {/* Vertex dots */}
        {secondary?.map((pt, i) => {
          const r = (Math.max(20, Math.min(MAX_VAL, pt.value)) / MAX_VAL) * maxR;
          const p = polarToCartesian(cx, cy, r, i, total);
          return <circle key={`s-${i}`} cx={p.x} cy={p.y} r={3} fill="#00D8FF" />;
        })}
        {primary.map((pt, i) => {
          const r = (Math.max(20, Math.min(MAX_VAL, pt.value)) / MAX_VAL) * maxR;
          const p = polarToCartesian(cx, cy, r, i, total);
          return <circle key={`p-${i}`} cx={p.x} cy={p.y} r={3.4} fill="#F7E800" />;
        })}

        {/* Labels & numeric readouts */}
        {primary.map((pt, i) => {
          const lp = polarToCartesian(cx, cy, maxR + 24, i, total);
          const secVal = secondary?.[i]?.value;
          return (
            <g key={`lbl-${pt.label}`}>
              <text
                x={lp.x}
                y={lp.y - 5}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#C9D8F7"
                fontSize={11}
                fontWeight={700}
              >
                {pt.label}
              </text>
              <text
                x={lp.x}
                y={lp.y + 10}
                textAnchor="middle"
                dominantBaseline="central"
                fontFamily="Barlow Condensed, sans-serif"
                fontSize={12.5}
                fontWeight={800}
              >
                <tspan fill="#F7E800">{pt.value}</tspan>
                {secVal !== undefined && (
                  <>
                    <tspan fill="#6C83B3"> / </tspan>
                    <tspan fill="#00D8FF">{secVal}</tspan>
                  </>
                )}
              </text>
            </g>
          );
        })}
      </svg>

      {secondary && (primaryLabel || secondaryLabel) && (
        <div style={{ display: 'flex', gap: 14, fontSize: 12, fontWeight: 700 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#F7E800' }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: '#F7E800' }} />
            {primaryLabel}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#00D8FF' }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: '#00D8FF' }} />
            {secondaryLabel}
          </span>
        </div>
      )}
    </div>
  );
}
