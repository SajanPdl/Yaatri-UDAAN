"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { minutes, planJourney, TIMES, type TimeKey } from "@/lib/journey";
import { INTEREST_KEYS, INTERESTS, type Interest, type Listing } from "@/lib/types";
import { Badge } from "./Badge";
import { Rings } from "./Rings";

export function Beyond({ all, from }: { all: Listing[]; from?: string }) {
  const [startId, setStart] = useState(all.some((l) => l.id === from) ? from! : "phewa-lake");
  const [interests, setInterests] = useState<Interest[]>(["heritage", "crafts"]);
  const [time, setTime] = useState<TimeKey>("half");
  const start = all.find((l) => l.id === startId) ?? all[0];
  const journey = useMemo(() => planJourney(start, all, interests, time), [start, all, interests, time]);
  const toggle = (i: Interest) => setInterests((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));

  return (
    <>
      <section id="plan" className="bg-sal text-paper">
        <div className="mx-auto grid max-w-7xl items-center gap-x-12 px-5 pt-10 pb-6 lg:grid-cols-[1fr_1.05fr] lg:py-6">
          <div>
            <h1 className="text-[2.6rem] sm:text-6xl">What&rsquo;s beyond {start.title}?</h1>
            <p className="mt-4 max-w-[46ch] text-lg text-[#d5e2d7]">Pick what you care about and how long you have. You&rsquo;ll get a route through nearby places, and the reason for each stop.</p>
            <div className="mt-7 max-w-sm">
              <label className="label" htmlFor="start">I&rsquo;m at</label>
              <select id="start" className="field text-charcoal" value={start.id} onChange={(e) => setStart(e.target.value)}>
                {all.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
              </select>
            </div>
            <fieldset className="mt-5">
              <legend className="label">I&rsquo;d like to find</legend>
              <div className="flex flex-wrap gap-2">
                {INTEREST_KEYS.map((i) => <button key={i} type="button" className="chip chip-dark" aria-pressed={interests.includes(i)} onClick={() => toggle(i)}>{INTERESTS[i]}</button>)}
              </div>
            </fieldset>
            <fieldset className="mt-5">
              <legend className="label">I have</legend>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(TIMES) as TimeKey[]).map((t) => <button key={t} type="button" className="chip chip-dark" aria-pressed={time === t} onClick={() => setTime(t)}>{TIMES[t].label}</button>)}
              </div>
            </fieldset>
          </div>
          <Rings start={start} all={all} journey={journey} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12" aria-live="polite">
        {journey.stops.length ? (
          <>
            <h2 className="text-3xl">Your {TIMES[time].label.toLowerCase()} from {start.title}</h2>
            <p className="mt-2 text-stone">About {journey.totalHours} hours including travel and the {minutes(journey.returnMin)} trip back. Check roads and opening times before you go.</p>
            <ol className="mt-8">
              {journey.stops.map((s, i) => (
                <li key={s.listing.id} className="grid gap-x-6 gap-y-2 border-t border-line py-6 sm:grid-cols-[3rem_1fr_1.2fr]">
                  <span className="text-3xl font-bold text-sal">{i + 1}</span>
                  <div>
                    <h3 className="text-2xl"><Link className="link" href={`/place/${s.listing.id}`}>{s.listing.title}</Link></h3>
                    <p className="mt-1 mb-2 text-stone">{minutes(s.travelMin)} to get there, then {s.listing.visitHours} h to visit</p>
                    <Badge l={s.listing} />
                  </div>
                  <p className="max-w-[60ch] text-lg">{s.reason}</p>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <div className="max-w-[60ch]">
            <h2 className="text-3xl">{interests.length ? "Nobody has shared this here yet" : "Choose something to find"}</h2>
            <p className="mt-3 text-lg">{interests.length ? <>Nothing matches within {TIMES[time].label.toLowerCase()} of {start.title}. Add more time or another interest. If you live nearby, <Link className="link" href="/host">share what you know</Link>.</> : "Pick at least one interest above to see a route."}</p>
          </div>
        )}
      </section>
    </>
  );
}
