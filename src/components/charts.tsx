/** Small single-colour SVG/HTML charts: no chart library, readable by screen readers, printable. */
import type { Point } from "@/lib/trends";

function DataTable({ title, unit, points }: { title: string; unit: string; points: Point[] }) {
  return (
    <details className="mt-2 text-sm print:hidden">
      <summary className="min-h-11 cursor-pointer py-2 font-semibold text-spruce-700">Show numbers</summary>
      <table className="w-full max-w-sm text-start">
        <caption className="sr-only">{title}</caption>
        <thead>
          <tr>
            <th scope="col">Day or group</th>
            <th scope="col">{unit}</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p, i) => (
            <tr key={i} className="border-t border-line">
              <th scope="row" className="font-normal">
                {p.label}
              </th>
              <td>{p.value ?? "–"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

/** Daily columns. Hover or long-press a column to read its value. */
export function ColumnChart({ title, unit, points, max }: { title: string; unit: string; points: Point[]; max?: number }) {
  const top = max ?? Math.max(1, ...points.map((p) => p.value ?? 0));
  const w = 360;
  const h = 140;
  const slot = w / points.length;
  const bw = Math.min(24, slot - 2);
  const every = points.length > 10 ? 7 : 1;
  return (
    <figure className="avoid-break max-w-lg">
      <figcaption className="mb-1 font-semibold">{title}</figcaption>
      <svg viewBox={`0 0 ${w} ${h + 20}`} className="w-full" role="img" aria-label={`${title}. Use “Show numbers” for details.`}>
        <text x="0" y="10" fontSize="11" fill="#4a5d63">
          {top}
        </text>
        <line x1="0" y1="14" x2={w} y2="14" stroke="#e6e4dd" />
        <line x1="0" y1={h} x2={w} y2={h} stroke="#4a5d63" />
        {points.map((p, i) => {
          const bh = p.value ? Math.max(3, (p.value / top) * (h - 14)) : 0;
          const x = i * slot + (slot - bw) / 2;
          const r = Math.min(4, bw / 2, bh);
          return (
            <g key={i}>
              {bh ? (
                <path
                  fill="#1e4d3b"
                  d={`M${x} ${h} v${-(bh - r)} q0 ${-r} ${r} ${-r} h${bw - 2 * r} q${r} 0 ${r} ${r} v${bh - r} z`}
                />
              ) : p.value === 0 && max ? (
                <rect x={x} y={h - 2} width={bw} height="2" fill="#1e4d3b" />
              ) : null}
              <rect x={i * slot} y="0" width={slot} height={h} fill="transparent">
                <title>{`${p.label}: ${p.value ?? "nothing recorded"}${p.value === null ? "" : ` ${unit}`}`}</title>
              </rect>
              {(points.length - 1 - i) % every === 0 ? (
                <text
                  x={every > 1 && i === points.length - 1 ? w : i * slot + slot / 2}
                  y={h + 14}
                  textAnchor={every > 1 && i === points.length - 1 ? "end" : "middle"} fontSize="10" fill="#4a5d63">
                  {p.label}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <DataTable title={title} unit={unit} points={points} />
    </figure>
  );
}

/** Ranked horizontal bars with the label and number written out. */
export function BarList({ title, points, empty }: { title: string; points: Point[]; empty: string }) {
  const top = Math.max(1, ...points.map((p) => p.value ?? 0));
  return (
    <figure className="avoid-break">
      <figcaption className="mb-2 font-semibold">{title}</figcaption>
      {points.length === 0 ? (
        <p className="text-ink-soft">{empty}</p>
      ) : (
        <ul className="space-y-2 text-sm">
          {points.map((p) => (
            <li key={p.label}>
              <div className="flex justify-between gap-3">
                <span>{p.label}</span>
                <span className="font-semibold">{p.value}</span>
              </div>
              <div aria-hidden className="h-2 overflow-hidden rounded-full bg-sage-100">
                <div
                  className="h-full rounded-full bg-spruce-700 [print-color-adjust:exact]"
                  style={{ width: `${((p.value ?? 0) / top) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}
