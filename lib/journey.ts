import { INTERESTS, type Interest, type Listing } from "./types";

export const TIMES = { half: { label: "Half day", hours: 5 }, day: { label: "1 day", hours: 9 }, two: { label: "2 days", hours: 18 } } as const;
export type TimeKey = keyof typeof TIMES;
export type Point = { lat: number; lng: number };
export type Stop = { listing: Listing; travelMin: number; reason: string };
export type Journey = { stops: Stop[]; returnMin: number; totalHours: number };

export function km(a: Point, b: Point) {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 +
    Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export function bearing(a: Point, b: Point) {
  const r = Math.PI / 180;
  const y = Math.sin((b.lng - a.lng) * r) * Math.cos(b.lat * r);
  const x = Math.cos(a.lat * r) * Math.sin(b.lat * r) - Math.sin(a.lat * r) * Math.cos(b.lat * r) * Math.cos((b.lng - a.lng) * r);
  return Math.atan2(y, x);
}

/** Rough estimate: hill roads are about 1.6x the straight line, at about 20 km/h. Rounded to 5 min. */
export function travelMin(a: Point, b: Point) {
  return Math.max(5, Math.round(((km(a, b) * 1.6) / 20) * 60 / 5) * 5);
}

export function minutes(m: number) {
  if (m < 60) return `${m} min`;
  const rest = m % 60;
  return `${Math.floor(m / 60)} h${rest ? ` ${rest} min` : ""}`;
}

/**
 * Plain code picks the stops, so a journey can only contain places that exist.
 * Each round takes the best place that still leaves time to get back to the start.
 */
export function planJourney(start: Listing, all: Listing[], interests: Interest[], time: TimeKey): Journey {
  const budget = TIMES[time].hours * 60;
  const pool = all.filter((l) => l.id !== start.id && l.interests.some((i) => interests.includes(i)));
  const stops: Stop[] = [];
  const covered = new Set<Interest>();
  let here: Listing = start;
  let used = 0;

  while (stops.length < 5) {
    let best: { l: Listing; travel: number; score: number } | null = null;
    for (const l of pool) {
      if (stops.some((s) => s.listing.id === l.id)) continue;
      const travel = travelMin(here, l);
      if (used + travel + l.visitHours * 60 + travelMin(l, start) > budget) continue;
      const matches = l.interests.filter((i) => interests.includes(i));
      const fresh = matches.filter((i) => !covered.has(i)).length;
      const score = matches.length * 10 + fresh * 25 + (l.status === "verified" ? 20 : 0) - travel * 0.5;
      if (!best || score > best.score) best = { l, travel, score };
    }
    if (!best) break;
    const { l, travel } = best;
    const matches = l.interests.filter((i) => interests.includes(i));
    matches.forEach((i) => covered.add(i));
    const what = matches.map((i) => INTERESTS[i].toLowerCase()).join(" and ");
    const who = l.hostName ? ` You'll be hosted by ${l.hostName}.` : "";
    stops.push({ listing: l, travelMin: travel, reason: `You chose ${what}, and it's about ${minutes(travel)} from ${here.title}.${who}` });
    used += travel + l.visitHours * 60;
    here = l;
  }
  const returnMin = stops.length ? travelMin(here, start) : 0;
  return { stops, returnMin, totalHours: Math.round(((used + returnMin) / 60) * 2) / 2 };
}
