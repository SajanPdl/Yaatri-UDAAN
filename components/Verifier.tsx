"use client";
import { useState } from "react";
import { api } from "@/lib/client";
import { Title } from "./Title";
import { EFFORT, INTERESTS, type StoredListing } from "@/lib/types";

export function Verifier() {
  const [code, setCode] = useState("");
  const [by, setBy] = useState("");
  const [list, setList] = useState<StoredListing[] | null>(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const headers = { "x-verifier-code": code };
  const load = async () => { try { setList((await api<{ pending: StoredListing[] }>("/api/verify", { headers })).pending); setError(""); } catch (e) { setError((e as Error).message); } };
  const act = async (l: StoredListing, action: "verify" | "reject") => {
    try {
      await api("/api/verify", { method: "POST", headers, body: { id: l.id, action, by } });
      setDone(action === "verify" ? `${l.title} is now visible to travellers.` : `${l.title} was not published.`);
      load();
    } catch (e) { setError((e as Error).message); }
  };

  if (!list) return (
    <div className="mx-auto max-w-7xl px-5 pt-6 pb-20">
      <Title a="Check" b="listings" x={85} zoom={1.35} />
    <form className="mt-10 max-w-md" onSubmit={(e) => { e.preventDefault(); load(); }}>
      <p className="mb-7 text-lg">For local groups who confirm that hosts and places are real.</p>
      <label><span className="label">Verifier code</span><input required type="password" autoComplete="off" className="field" value={code} onChange={(e) => setCode(e.target.value)} /></label>
      {error && <p role="alert" className="mt-3 text-brick">{error}</p>}
      <button className="btn mt-5">Open the list</button>
    </form>
    </div>
  );
  return (
    <div className="mx-auto max-w-7xl px-5 pt-6 pb-16">
      <Title a={String(list.length)} b="waiting" x={85} zoom={1.35} />
      <div className="mt-8"><button className="btn btn-quiet" onClick={load}>Refresh</button></div>
      <label className="mt-6 block max-w-md"><span className="label">Your name or group, shown on the badge</span><input className="field" maxLength={80} value={by} onChange={(e) => setBy(e.target.value)} /></label>
      {done && <p role="status" className="mt-5 border-l-4 border-mustard pl-4 text-lg">{done}</p>}
      {error && <p role="alert" className="mt-4 text-brick">{error}</p>}
      {!list.length && <p className="mt-8 border-t border-line py-5 text-lg">Everything has been checked. New listings from hosts will appear here.</p>}
      {list.map((l) => (
        <article key={l.id} className="mt-8 border-t border-line pt-6">
          <h2 className="text-4xl">{l.title}</h2>
          <p className="mt-1">{l.interests.map((i) => INTERESTS[i]).join(", ")}. {EFFORT[l.effort]}. {l.visitHours} h. {l.priceNpr === null ? "No price given" : `NPR ${l.priceNpr}`}.</p>
          <p className="mt-1">Host: <strong>{l.hostName}</strong>, <a className="link" href={`tel:${l.hostPhone}`}>{l.hostPhone}</a>. <a className="link" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${l.lat}&mlon=${l.lng}#map=15/${l.lat}/${l.lng}`}>See the position</a></p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {l.photo && <img src={l.photo} alt={`Photo sent for ${l.title}`} className="mt-4 max-h-72 rounded-3xl" />}
          <div className="mt-4 grid gap-6 sm:grid-cols-2"><p className="whitespace-pre-line">{l.story}</p><p lang="ne" className="whitespace-pre-line text-stone">{l.storyNe}</p></div>
          {l.etiquette && <p className="mt-3"><strong>Respect:</strong> {l.etiquette}</p>}
          {l.access && <p className="mt-1"><strong>Access:</strong> {l.access}</p>}
          <p className="mt-5 text-stone">Before verifying, call the host, confirm the place, and make sure the community agrees to visitors.</p>
          <div className="mt-3 flex gap-3"><button className="btn" onClick={() => act(l, "verify")}>Verify and publish</button><button className="btn btn-quiet" onClick={() => act(l, "reject")}>Reject</button></div>
        </article>
      ))}
    </div>
  );
}
