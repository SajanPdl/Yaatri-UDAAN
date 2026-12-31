"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { minutes, planJourney, TIMES, type TimeKey } from "@/lib/journey";
import { INTEREST_KEYS, INTERESTS, type Interest, type Listing } from "@/lib/types";
import { Badge } from "./Badge";
import { Rings } from "./Rings";
import { Scene } from "./Title";

export function Beyond({ all, from }: { all: Listing[]; from?: string }) {
  const [startId, setStart] = useState(all.some((l) => l.id === from) ? from! : "phewa-lake");
  const [interests, setInterests] = useState<Interest[]>(["heritage", "crafts"]);
  const [time, setTime] = useState<TimeKey>("half");
  const start = all.find((l) => l.id === startId) ?? all[0];
  const journey = useMemo(() => planJourney(start, all, interests, time), [start, all, interests, time]);
  const toggle = (i: Interest) => setInterests((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));

  return (
    <>
      <section id="plan" className="mx-auto max-w-7xl px-5 pt-10 sm:pt-16">
        <h1 className="text-[clamp(44px,7.3vw,104px)] !leading-none !font-extrabold !tracking-[-0.045em]">What&rsquo;s beyond<span className="sr-only"> {start.title}?</span></h1>
        <div className="mt-3 flex items-center gap-[0.12em] text-[clamp(25px,6vw,84px)]">
          <div className="dusk relative h-[max(1.65em,68px)] min-w-0 flex-1 overflow-hidden rounded-full bg-[#7f9db5]">
            <Scene y={33} zoom={1} />
            <select aria-label="I'm at" className="pick" style={{ fontSize: `${Math.max(0.6, Math.min(1, 20 / start.title.length))}em` }} value={start.id} onChange={(e) => setStart(e.target.value)}>
              {all.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
            </select>
            <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 right-[0.6em] z-[1] w-[0.6em] -translate-y-1/2" fill="none" stroke="#fff" strokeWidth="3"><path d="M4 8l8 8 8-8" /></svg>
          </div>
          <span aria-hidden className="text-[1.35em] leading-none font-extrabold" style={{ fontStretch: "125%" }}>?</span>
        </div>
        <div className="mt-10 grid items-start gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="max-w-[46ch] text-lg">Choose where you are, what you care about and how long you have. You&rsquo;ll get a route through nearby places, and the reason for each stop.</p>
            <fieldset className="mt-9">
              <legend className="mb-3 text-2xl font-bold tracking-tight" style={{ fontStretch: "125%" }}>I&rsquo;d like to find</legend>
              <div className="flex flex-wrap gap-2">
                {INTEREST_KEYS.map((i) => <button key={i} type="button" className="chip" aria-pressed={interests.includes(i)} onClick={() => toggle(i)}>{INTERESTS[i]}</button>)}
              </div>
            </fieldset>
            <fieldset className="mt-8">
              <legend className="mb-3 text-2xl font-bold tracking-tight" style={{ fontStretch: "125%" }}>I have</legend>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(TIMES) as TimeKey[]).map((t) => <button key={t} type="button" className="chip" aria-pressed={time === t} onClick={() => setTime(t)}>{TIMES[t].label}</button>)}
              </div>
            </fieldset>
          </div>
          <Rings start={start} all={all} journey={journey} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12" aria-live="polite">
        {journey.stops.length ? (
          <>
            <h2 className="text-4xl sm:text-5xl">Your {TIMES[time].label.toLowerCase()} from {start.title}</h2>
            <p className="mt-2 text-stone">About {journey.totalHours} hours including travel and the {minutes(journey.returnMin)} trip back. Check roads and opening times before you go.</p>
            <ol className="mt-8">
              {journey.stops.map((s, i) => (
                <li key={s.listing.id} className="grid gap-x-6 gap-y-2 border-t border-line py-8 sm:grid-cols-[5rem_1fr_1.1fr]">
                  <span className="text-6xl leading-none font-extrabold" style={{ fontStretch: "125%" }}>{i + 1}</span>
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
            <h2 className="text-4xl sm:text-5xl">{interests.length ? "Nobody has shared this here yet" : "Choose something to find"}</h2>
            <p className="mt-3 text-lg">{interests.length ? <>Nothing matches within {TIMES[time].label.toLowerCase()} of {start.title}. Add more time or another interest. If you live nearby, <Link className="link" href="/host">share what you know</Link>.</> : "Pick at least one interest above to see a route."}</p>
          </div>
        )}
      </section>
    </>
  );
}
