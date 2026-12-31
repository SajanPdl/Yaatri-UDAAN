"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { EFFORT, INTEREST_KEYS, INTERESTS, type Interest, type Listing } from "@/lib/types";
import { Badge } from "./Badge";
import { PlaceMap } from "./PlaceMap";
import { Title } from "./Title";

export function Explore({ all }: { all: Listing[] }) {
  const [q, setQ] = useState("");
  const [interest, setInterest] = useState<Interest | "">("");
  const [effort, setEffort] = useState("");
  const [active, setActive] = useState<string>();
  const shown = useMemo(() => all.filter((l) =>
    (!interest || l.interests.includes(interest)) && (!effort || l.effort === effort) &&
    `${l.title} ${l.titleNe ?? ""} ${l.story}`.toLowerCase().includes(q.trim().toLowerCase())), [all, q, interest, effort]);
  const pins = useMemo(() => shown.map((l) => ({ id: l.id, title: l.title, lat: l.lat, lng: l.lng, verified: l.status === "verified" })), [shown]);
  const select = (id: string) => { setActive(id); document.getElementById(`p-${id}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }); };

  return (
    <div className="mx-auto max-w-7xl px-5 pt-6 pb-12">
      <Title a="Explore" b="Pokhara" />
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        <div><label className="label" htmlFor="q">Search</label><input id="q" type="search" className="field" placeholder="Village, temple or फेवा" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div><label className="label" htmlFor="i">Interest</label><select id="i" className="field" value={interest} onChange={(e) => setInterest(e.target.value as Interest)}><option value="">All interests</option>{INTEREST_KEYS.map((i) => <option key={i} value={i}>{INTERESTS[i]}</option>)}</select></div>
        <div><label className="label" htmlFor="e">Effort</label><select id="e" className="field" value={effort} onChange={(e) => setEffort(e.target.value)}><option value="">Any effort</option>{Object.entries(EFFORT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <PlaceMap pins={pins} active={active} onSelect={select} className="frame h-[340px] lg:h-[640px]" />
        <div className="lg:max-h-[640px] lg:overflow-y-auto">
          <p className="pb-3 text-stone" aria-live="polite">{shown.length} {shown.length === 1 ? "place" : "places"}</p>
          <ul>
            {shown.map((l) => (
              <li key={l.id} id={`p-${l.id}`} onMouseEnter={() => setActive(l.id)} className={`border-t border-line px-4 py-5 ${active === l.id ? "bg-paper" : ""}`}>
                <h2 className="text-2xl"><Link className="link" href={`/place/${l.id}`} onFocus={() => setActive(l.id)}>{l.title}</Link>{l.titleNe && <span lang="ne" className="ml-2 font-normal text-stone">{l.titleNe}</span>}</h2>
                <p className="mt-1 mb-2">{l.interests.map((i) => INTERESTS[i]).join(", ")}</p>
                <Badge l={l} />
              </li>
            ))}
          </ul>
          {!shown.length && <p className="border-t border-line py-5">No places match. Clear the search or choose another interest.</p>}
        </div>
      </div>
    </div>
  );
}
