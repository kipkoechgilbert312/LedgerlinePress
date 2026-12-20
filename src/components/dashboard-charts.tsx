/**
 * Lightweight SVG charts for dashboards (no extra npm dependency).
 */
import type { ReactNode } from "react";

export function LineChart({
  points,
  height = 140,
  color = "#7f1733",
  label,
}: {
  points: { x: string; y: number }[];
  height?: number;
  color?: string;
  label?: string;
}) {
  if (!points.length) {
    return <p className="text-xs text-mute py-6 text-center">No data yet for this period.</p>;
  }
  const w = 320;
  const h = height;
  const pad = 16;
  const max = Math.max(1, ...points.map((p) => p.y));
  const coords = points.map((p, i) => {
    const x = pad + (i * (w - pad * 2)) / Math.max(1, points.length - 1);
    const y = h - pad - (p.y / max) * (h - pad * 2);
    return `${x},${y}`;
  });
  const area = `${pad},${h - pad} ${coords.join(" ")} ${w - pad},${h - pad}`;
  return (
    <div>
      {label ? <p className="mb-1 text-[11px] font-semibold text-mute">{label}</p> : null}
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-full" role="img">
        <defs>
          <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.35" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <polyline fill="url(#chartFill)" stroke="none" points={area} />
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={coords.join(" ")}
        />
        {points.map((p, i) => {
          const x = pad + (i * (w - pad * 2)) / Math.max(1, points.length - 1);
          const y = h - pad - (p.y / max) * (h - pad * 2);
          return <circle key={i} cx={x} cy={y} r="2.5" fill={color} />;
        })}
      </svg>
      <div className="flex justify-between text-[10px] text-mute px-1">
        <span>{points[0]?.x}</span>
        <span>{points[points.length - 1]?.x}</span>
      </div>
    </div>
  );
}

export function BarChart({
  bars,
  height = 120,
  color = "#7f1733",
}: {
  bars: { label: string; value: number }[];
  height?: number;
  color?: string;
}) {
  if (!bars.length) {
    return <p className="text-xs text-mute py-6 text-center">No data yet.</p>;
  }
  const max = Math.max(1, ...bars.map((b) => b.value));
  return (
    <div className="flex items-end gap-1" style={{ height }}>
      {bars.map((b, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-1 min-w-0">
          <span className="text-[9px] tabular-nums text-mute">{b.value}</span>
          <div
            className="w-full max-w-[28px] rounded-t-md"
            style={{
              height: `${Math.max(4, (b.value / max) * (height - 28))}px`,
              background: color,
              opacity: 0.75 + (i % 3) * 0.08,
            }}
            title={`${b.label}: ${b.value}`}
          />
          <span className="w-full truncate text-center text-[9px] text-mute">{b.label}</span>
        </div>
      ))}
    </div>
  );
}

export function DonutChart({
  slices,
  size = 120,
}: {
  slices: { label: string; value: number; color: string }[];
  size?: number;
}) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  let angle = -90;
  const r = 40;
  const c = 50;
  const paths: ReactNode[] = [];
  for (const sl of slices) {
    const portion = (sl.value / total) * 360;
    const a1 = (angle * Math.PI) / 180;
    const a2 = ((angle + portion) * Math.PI) / 180;
    const x1 = c + r * Math.cos(a1);
    const y1 = c + r * Math.sin(a1);
    const x2 = c + r * Math.cos(a2);
    const y2 = c + r * Math.sin(a2);
    const large = portion > 180 ? 1 : 0;
    paths.push(
      <path
        key={sl.label}
        d={`M ${c} ${c} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`}
        fill={sl.color}
      />,
    );
    angle += portion;
  }
  return (
    <div className="flex flex-wrap items-center gap-4">
      <svg viewBox="0 0 100 100" width={size} height={size}>
        {paths}
        <circle cx="50" cy="50" r="22" fill="var(--color-card, #fffdf9)" />
      </svg>
      <ul className="text-xs space-y-1">
        {slices.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
            {s.label}: <strong>{s.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
