"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, hostKey } from "@/lib/client";
import type { Listing, VisitRequest } from "@/lib/types";
import { Badge } from "./Badge";
import { HostForm } from "./HostForm";
import { Title } from "./Title";

type Data = { listings: Listing[]; requests: Omit<VisitRequest, "hostHash">[] };

export function HostHome() {
  const [d, setD] = useState<Data | null>(null);
  const [adding, setAdding] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const load = useCallback(() => api<Data>("/api/host", { headers: hostKey() }).then((x) => { setD(x); setError(""); }).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); const t = setInterval(load, 8000); return () => clearInterval(t); }, [load]);
  const answer = async (id: string, status: string) => { try { await api("/api/host", { method: "PATCH", headers: hostKey(), body: { id, status } }); } catch (e) { setError((e as Error).message); } load(); };

  if (!d) return <p className="mx-auto max-w-4xl px-5 py-10" role={error ? "alert" : "status"}>{error || "Loading your listings"}</p>;
  if (adding || !d.listings.length) return (
    <div className="mx-auto max-w-7xl px-5 pt-6 pb-16">
      <div className="mb-10"><Title a="Share" b="your place" x={15} zoom={1.35} /></div>
      {adding && <button className="link mb-6" onClick={() => setAdding(false)}>Back to my listings</button>}
      <HostForm onSent={() => { setSent(true); setAdding(false); load(); window.scrollTo(0, 0); }} />
    </div>
  );
  return (
    <div className="mx-auto max-w-7xl px-5 pt-6 pb-16">
      <Title a="Your" b="visitors" x={15} zoom={1.35} />
      <div className="mt-8"><button className="btn" onClick={() => { setSent(false); setAdding(true); }}>Add another experience</button></div>
      {sent && <p role="status" className="mt-6 border-l-4 border-mustard pl-4 text-lg">Sent for checking. Travellers will see it once a local verifier approves it.</p>}
      {error && <p role="alert" className="mt-4 text-brick">{error}</p>}
      <section className="mt-8">
        {d.requests.length ? d.requests.map((r) => (
          <div key={r.id} className="grid gap-4 border-t border-line py-5 sm:grid-cols-[1fr_auto]">
            <div>
              <h2 className="text-2xl">{r.name}, {r.people} {r.people === 1 ? "person" : "people"}</h2>
              <p>{r.listingTitle} on {new Date(r.date + "T00:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" })}</p>
              <p>Contact: <strong>{r.contact}</strong></p>
              {r.note && <p className="mt-2 max-w-[60ch]">{r.note}</p>}
            </div>
            {r.status === "new" ? <div className="flex items-start gap-3"><button className="btn" onClick={() => answer(r.id, "accepted")}>Accept</button><button className="btn btn-quiet" onClick={() => answer(r.id, "declined")}>Decline</button></div>
              : <p className="font-semibold">{r.status === "accepted" ? "Accepted. Contact them to confirm." : "Declined. Let them know."}</p>}
          </div>
        )) : <p className="border-t border-line py-5 text-lg">No requests yet. They&rsquo;ll appear here as soon as a traveller asks to visit.</p>}
      </section>
      <h2 className="mt-14 text-4xl">Your listings</h2>
      <ul className="mt-4">{d.listings.map((l) => <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-4"><span className="text-xl font-semibold">{l.status === "verified" ? <Link className="link" href={`/place/${l.id}`}>{l.title}</Link> : l.title}</span><Badge l={l} /></li>)}</ul>
      <p className="mt-6 text-stone">Your listings are tied to this browser. Clearing its data will remove your access to them.</p>
    </div>
  );
}
