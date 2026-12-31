/**
 * Shared admin charts and tiles. Plain SVG, no extra library: bar, line and donut charts with
 * labelled values, tooltips, and a text description for screen readers.
 */
import type { ReactNode } from "react";

export type Point = { label: string; value: number };
export type Slice = { label: string; value: number; color?: string };

const PALETTE = ["#7f1733", "#0f766e", "#1d4ed8", "#b45309", "#7c3aed", "#be123c", "#0e7490", "#4d7c0f"];

export function ChartCard({ title, subtitle, children, className = "" }: { title: string; subtitle?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5 ${className}`}>
      <h3 className="text-sm font-bold text-ink">{title}</h3>
      {subtitle ? <p className="mt-0.5 text-xs text-mute">{subtitle}</p> : null}
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function StatTile({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: string; tone?: "alert" | "good" }) {
  const ring = tone === "alert" ? "border-rose-200 bg-rose-50/60" : tone === "good" ? "border-emerald-200 bg-emerald-50/60" : "border-line bg-white";
  return (
    <div className={`rounded-2xl border p-4 shadow-sm ${ring}`}>
      <p className="text-[11px] font-bold uppercase tracking-wide text-mute">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-ink">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-mute">{hint}</p> : null}
    </div>
  );
}

export function ChartEmpty({ text = "No data yet." }: { text?: string }) {
  return <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-mute">{text}</p>;
}

const trim = (s: string, n = 12) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

export function BarChart({
  data,
  format = (n: number) => n.toLocaleString("en-KE"),
  color = "#7f1733",
  height = 220,
  ariaLabel,
}: {
  data: Point[];
  format?: (n: number) => string;
  color?: string;
  height?: number;
  ariaLabel: string;
}) {
  if (!data.length) return <ChartEmpty />;
  const W = 640, H = height, P = { t: 16, r: 12, b: 48, l: 52 };
  const iw = W - P.l - P.r, ih = H - P.t - P.b;
  const max = Math.max(1, ...data.map((d) => d.value));
  const bw = iw / data.length;
  const showValues = data.length <= 14;
  const rotate = data.length > 6;
  return (
    <figure className="m-0">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} className="h-auto w-full">
        {[0, 0.25, 0.5, 0.75, 1].map((f) => {
          const y = P.t + ih - ih * f;
          return (
            <g key={f}>
              <line x1={P.l} x2={W - P.r} y1={y} y2={y} stroke="#e5e7eb" strokeWidth={1} />
              <text x={P.l - 8} y={y + 4} textAnchor="end" className="fill-slate-500" fontSize={10}>{format(max * f)}</text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const h = (d.value / max) * ih;
          const x = P.l + i * bw + bw * 0.18;
          const w = bw * 0.64;
          const y = P.t + ih - h;
          const cx = x + w / 2;
          return (
            <g key={i}>
              <title>{`${d.label}: ${format(d.value)}`}</title>
              <rect x={x} y={y} width={w} height={Math.max(h, 1)} rx={4} fill={color} opacity={0.9} />
              {showValues ? <text x={cx} y={y - 5} textAnchor="middle" fontSize={10} className="fill-slate-700">{format(d.value)}</text> : null}
              <text
                x={cx}
                y={H - P.b + 14}
                textAnchor={rotate ? "end" : "middle"}
                transform={rotate ? `rotate(-30 ${cx} ${H - P.b + 14})` : undefined}
                fontSize={10}
                className="fill-slate-600"
              >
                {trim(d.label)}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

export function LineChart({
  data,
  format = (n: number) => n.toLocaleString("en-KE"),
  color = "#0f766e",
  height = 200,
  ariaLabel,
}: {
  data: Point[];
  format?: (n: number) => string;
  color?: string;
  height?: number;
  ariaLabel: string;
}) {
  if (!data.length || data.every((d) => d.value === 0)) return <ChartEmpty text="Nothing recorded in this period." />;
  const W = 640, H = height, P = { t: 14, r: 12, b: 36, l: 44 };
  const iw = W - P.l - P.r, ih = H - P.t - P.b;
  const max = Math.max(1, ...data.map((d) => d.value));
  const xy = (i: number, v: number) => [P.l + (data.length === 1 ? iw / 2 : (i * iw) / (data.length - 1)), P.t + ih - (v / max) * ih] as const;
  const line = data.map((d, i) => xy(i, d.value).join(",")).join(" ");
  const area = `${P.l},${P.t + ih} ${line} ${P.l + iw},${P.t + ih}`;
  const every = Math.ceil(data.length / 8);
  return (
    <figure className="m-0">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} className="h-auto w-full">
        {[0, 0.5, 1].map((f) => {
          const y = P.t + ih - ih * f;
          return (
            <g key={f}>
              <line x1={P.l} x2={W - P.r} y1={y} y2={y} stroke="#e5e7eb" />
              <text x={P.l - 8} y={y + 4} textAnchor="end" fontSize={10} className="fill-slate-500">{format(max * f)}</text>
            </g>
          );
        })}
        <polygon points={area} fill={color} opacity={0.12} />
        <polyline points={line} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => {
          const [x, y] = xy(i, d.value);
          return (
            <g key={i}>
              <title>{`${d.label}: ${format(d.value)}`}</title>
              <circle cx={x} cy={y} r={3.5} fill={color} />
              {i % every === 0 ? <text x={x} y={H - 12} textAnchor="middle" fontSize={10} className="fill-slate-600">{trim(d.label, 8)}</text> : null}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

export function DonutChart({ slices, format = (n: number) => n.toLocaleString("en-KE"), ariaLabel }: { slices: Slice[]; format?: (n: number) => string; ariaLabel?: string }) {
  const total = slices.reduce((s, x) => s + Math.max(0, x.value), 0);
  if (!total) return <ChartEmpty text="Nothing to show yet." />;
  const r = 52, c = 2 * Math.PI * r;
  let acc = 0;
  const colored = slices.map((s, i) => ({ ...s, color: s.color || PALETTE[i % PALETTE.length] }));
  return (
    <div className="flex flex-wrap items-center gap-5">
      <svg viewBox="0 0 140 140" role="img" aria-label={ariaLabel || "Share of total"} className="h-36 w-36 shrink-0">
        <circle cx={70} cy={70} r={r} fill="none" stroke="#f1f5f9" strokeWidth={18} />
        {colored.map((s, i) => {
          const frac = Math.max(0, s.value) / total;
          const dash = frac * c;
          const el = (
            <circle
              key={i}
              cx={70}
              cy={70}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={18}
              strokeDasharray={`${dash} ${c - dash}`}
              strokeDashoffset={-acc * c}
              transform="rotate(-90 70 70)"
            >
              <title>{`${s.label}: ${format(s.value)}`}</title>
            </circle>
          );
          acc += frac;
          return el;
        })}
        <text x={70} y={68} textAnchor="middle" fontSize={11} className="fill-slate-500">Total</text>
        <text x={70} y={86} textAnchor="middle" fontSize={13} fontWeight={700} className="fill-slate-900">{format(total)}</text>
      </svg>
      <ul className="min-w-0 flex-1 space-y-1.5 text-sm">
        {colored.map((s, i) => (
          <li key={i} className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: s.color }} aria-hidden />
              <span className="truncate text-ink">{s.label}</span>
            </span>
            <span className="shrink-0 tabular-nums text-mute">{format(s.value)} · {Math.round((Math.max(0, s.value) / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
