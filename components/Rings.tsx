"use client";
import { bearing, km, type Journey } from "@/lib/journey";
import type { Listing } from "@/lib/types";

const C = 320, MAX = 262;
const radius = (d: number) => Math.min(MAX + 22, Math.sqrt(d / 25) * MAX);

/** A slightly uneven ring, like a contour line on a hill map. */
function contour(r: number, seed: number) {
  const pts = Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    const rr = r * (1 + 0.022 * Math.sin(3 * a + seed) + 0.014 * Math.sin(7 * a + seed * 2));
    return `${(C + rr * Math.sin(a)).toFixed(1)},${(C - rr * Math.cos(a)).toFixed(1)}`;
  });
  return `M${pts.join("L")}Z`;
}

/** Places around the start, drawn at their real direction and scaled distance. North is up. */
export function Rings({ start, all, journey }: { start: Listing; all: Listing[]; journey: Journey }) {
  const at = (l: Listing) => {
    const r = radius(km(start, l)), a = bearing(start, l);
    return { x: +(C + r * Math.sin(a)).toFixed(1), y: +(C - r * Math.cos(a)).toFixed(1) };
  };
  const stops = journey.stops.map((s, i) => ({ ...at(s.listing), l: s.listing, n: i + 1 }));
  const labels = stops.map((s) => ({ ...s, ly: s.y })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < labels.length; i++) if (labels[i].ly - labels[i - 1].ly < 24) labels[i].ly = labels[i - 1].ly + 24;
  const route = stops.length ? `M${C},${C}` + stops.map((s) => `L${s.x},${s.y}`).join("") + "Z" : "";

  return (
    <svg viewBox="0 0 640 640" className="block h-auto w-full" role="img" aria-label={`${stops.length} stops around ${start.title}: ${stops.map((s) => s.l.title).join(", ") || "none"}`}>
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={contour(22 + i * 23, i * 0.35)} fill="none" stroke="#2a2d2a" strokeWidth="1" opacity={0.1} />)}
      {[2, 8, 20].map((d) => (
        <g key={d}>
          <path d={contour(radius(d), d)} fill="none" stroke="#2a2d2a" strokeWidth="1.4" opacity="0.38" />
          <text x={C} y={C + radius(d) + 5} textAnchor="middle" className="text-[26px] sm:text-[15px]" fill="#62665c" stroke="#f5f3e7" strokeWidth="7" paintOrder="stroke">{d} km</text>
        </g>
      ))}
      {all.filter((l) => l.id !== start.id && km(start, l) <= 30 && !stops.some((s) => s.l.id === l.id)).map((l) => {
        const p = at(l);
        return <circle key={l.id} cx={p.x} cy={p.y} r="5" fill="#f5f3e7" stroke="#62665c" strokeWidth="2"><title>{l.title}</title></circle>;
      })}
      {route && <path key={route} d={route} pathLength={1} className="route" fill="none" stroke="#2a2d2a" strokeWidth="2.5" strokeLinejoin="round" />}
      <circle cx={C} cy={C} r="10" fill="#1c4356" />
      {labels.map((s) => {
        const left = s.x > 400;
        return (
          <g key={s.l.id}>
            <circle cx={s.x} cy={s.y} className="[r:25px] sm:[r:14px]" fill="#e0a81e" />
            <text x={s.x} y={s.y} dy="0.34em" textAnchor="middle" className="text-[29px] sm:text-[16px]" fontWeight="700" fill="#2a2d2a">{s.n}</text>
            <text className="max-sm:hidden" x={s.x + (left ? -21 : 21)} y={s.ly + 5.5} textAnchor={left ? "end" : "start"} fontSize="17" fontWeight="600" fill="#2a2d2a" stroke="#f5f3e7" strokeWidth="6" paintOrder="stroke">{s.l.title.length > 27 ? s.l.title.slice(0, 26) + "…" : s.l.title}</text>
          </g>
        );
      })}
    </svg>
  );
}
