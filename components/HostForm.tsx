"use client";
import { useRef, useState } from "react";
import { api, hostKey, shrink } from "@/lib/client";
import { EFFORT, INTEREST_KEYS, INTERESTS, type Interest } from "@/lib/types";
import { PlaceMap } from "./PlaceMap";
import { Scene } from "./Title";

const EMPTY = { storyNe: "", title: "", titleNe: "", story: "", etiquette: "", access: "", hostName: "", hostPhone: "", visitHours: "2", priceNpr: "", effort: "easy", lat: "", lng: "", approximate: false, photo: "", interests: [] as Interest[] };
type Form = typeof EMPTY;
/* eslint-disable @typescript-eslint/no-explicit-any */

const L = ({ ne, en }: { ne: string; en: string }) => <span className="label"><span lang="ne">{ne}</span> <span className="font-normal text-stone">{en}</span></span>;

export function HostForm({ onSent }: { onSent: () => void }) {
  const [f, setF] = useState<Form>(EMPTY);
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState<"" | "draft" | "send">("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const rec = useRef<any>(null);
  const set = (p: Partial<Form>) => setF((x) => ({ ...x, ...p }));
  const bind = (k: "storyNe" | "title" | "titleNe" | "story" | "etiquette" | "access" | "hostName" | "hostPhone" | "visitHours" | "priceNpr" | "effort" | "lat" | "lng") => ({ value: f[k], onChange: (e: { target: { value: string } }) => set({ [k]: e.target.value }) });

  function listen() {
    if (listening) return rec.current?.stop();
    const SR = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
    if (!SR) return setMsg("This browser can't listen. Type below, or open YAATRI in Chrome.");
    const r = new SR();
    r.lang = "ne-NP"; r.continuous = true; r.interimResults = false;
    r.onresult = (e: any) => {
      let said = "";
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) said += e.results[i][0].transcript + " ";
      if (said) setF((x) => ({ ...x, storyNe: (x.storyNe + " " + said).trim() }));
    };
    r.onerror = (e: any) => setMsg(e.error === "not-allowed" ? "Allow the microphone in your browser, then try again." : e.error === "no-speech" ? "Nothing was heard. Move closer and try again." : "Listening stopped. Try again, or type below.");
    r.onend = () => setListening(false);
    rec.current = r;
    setMsg(""); r.start(); setListening(true);
  }

  async function draft() {
    rec.current?.stop();
    setBusy("draft"); setMsg("");
    try {
      const d = await api<Partial<Form>>("/api/draft", { method: "POST", headers: hostKey(), body: { words: f.storyNe } });
      set(d);
      setMsg("The English draft is below. Read it and correct anything that's wrong.");
    } catch (e) { setMsg((e as Error).message); }
    setBusy("");
  }

  const pin = f.lat && f.lng && isFinite(+f.lat) && isFinite(+f.lng) ? [{ id: "me", title: "Your place", lat: +f.lat, lng: +f.lng, verified: true }] : [];

  return (
    <form className="grid gap-16" onSubmit={async (e) => {
      e.preventDefault();
      setBusy("send"); setError("");
      try { await api("/api/listings", { method: "POST", headers: hostKey(), body: f }); setF(EMPTY); setMsg(""); onSent(); }
      catch (x) { setError((x as Error).message); }
      setBusy("");
    }}>
      <section className="frame dusk relative bg-lake text-paper">
        <Scene y={45} zoom={1.25} />
        <div className="relative z-[1] p-6 sm:p-10">
        <h2 className="text-4xl sm:text-5xl" lang="ne">पाहुनालाई के देखाउनुहुन्छ?</h2>
        <p className="mt-2 text-lg">What will you show your guests? Speak or type in Nepali.</p>
        <button type="button" onClick={listen} aria-pressed={listening} className={`btn mt-5 !min-h-14 text-lg ${listening ? "!bg-brick" : "!bg-mustard !text-charcoal"}`}>{listening ? <span><span lang="ne">रोक्नुहोस्</span> Stop</span> : <span><span lang="ne">बोल्नुहोस्</span> Speak</span>}</button>
        {listening && <span className="ml-4" role="status">Listening</span>}
        <textarea lang="ne" rows={5} maxLength={2000} aria-label="Your description in Nepali" className="field mt-4 text-lg text-charcoal" placeholder="हाम्रो घरमा…" {...bind("storyNe")} />
        <button type="button" onClick={draft} disabled={!f.storyNe.trim() || !!busy} className="btn btn-quiet mt-3">{busy === "draft" ? "Writing the English" : "Write this in English for me"}</button>
        <p role="status" className="mt-3 min-h-6">{msg}</p>
        </div>
      </section>

      <section className="grid gap-5">
        <div><h2 className="text-4xl">What travellers will read</h2><p className="mt-1 text-stone">You decide what this says. Nothing is published until you send it and a local checks it.</p></div>
        <div className="grid gap-5 sm:grid-cols-2">
          <label><L ne="शीर्षक (अंग्रेजी)" en="English title" /><input required maxLength={90} className="field" {...bind("title")} /></label>
          <label><L ne="शीर्षक (नेपाली)" en="Nepali title, optional" /><input lang="ne" maxLength={90} className="field" {...bind("titleNe")} /></label>
        </div>
        <label><L ne="विवरण (अंग्रेजी)" en="English description" /><textarea required rows={5} maxLength={2000} className="field" {...bind("story")} /></label>
        <label><L ne="पाहुनाले ध्यान दिनुपर्ने कुरा" en="What guests should respect" /><textarea rows={2} maxLength={600} className="field" {...bind("etiquette")} /></label>
        <label><L ne="बाटो र पहुँच" en="Road, steps and walking" /><textarea rows={2} maxLength={600} className="field" {...bind("access")} /></label>
        <fieldset><legend><L ne="अनुभवको प्रकार" en="Type of experience" /></legend><div className="flex flex-wrap gap-2">{INTEREST_KEYS.map((i) => <button type="button" key={i} className="chip" aria-pressed={f.interests.includes(i)} onClick={() => set({ interests: f.interests.includes(i) ? f.interests.filter((x) => x !== i) : [...f.interests, i] })}>{INTERESTS[i]}</button>)}</div></fieldset>
        <div className="grid gap-5 sm:grid-cols-3">
          <label><L ne="समय" en="Hours" /><input type="number" required min={0.5} max={16} step={0.5} className="field" {...bind("visitHours")} /></label>
          <label><L ne="मूल्य" en="NPR per person" /><input type="number" min={0} className="field" {...bind("priceNpr")} /></label>
          <label><L ne="हिँडाइ" en="Effort" /><select className="field" {...bind("effort")}>{Object.entries(EFFORT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        </div>
        <div>
          <label><L ne="फोटो" en="Photo you took, optional" /><input type="file" accept="image/*" className="field" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return set({ photo: "" }); try { set({ photo: await shrink(file) }); setError(""); } catch { set({ photo: "" }); setError("That photo couldn't be read. Try a JPG or PNG."); } }} /></label>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {f.photo && <img src={f.photo} alt="Your chosen photo" className="mt-3 h-40 rounded-3xl" />}
        </div>
      </section>

      <section className="grid gap-5">
        <div><h2 className="text-4xl">Where to find you</h2><p className="mt-1 text-stone">Tap the map, or use your phone&rsquo;s position.</p></div>
        <PlaceMap pins={pin} active="me" onPick={(p) => set({ lat: String(p.lat), lng: String(p.lng) })} className="frame h-[380px]" />
        <div className="grid items-end gap-5 sm:grid-cols-3">
          <label><span className="label">Latitude</span><input required inputMode="decimal" className="field" {...bind("lat")} /></label>
          <label><span className="label">Longitude</span><input required inputMode="decimal" className="field" {...bind("lng")} /></label>
          <button type="button" className="btn btn-quiet" onClick={() => navigator.geolocation?.getCurrentPosition((p) => set({ lat: p.coords.latitude.toFixed(5), lng: p.coords.longitude.toFixed(5) }), () => setError("Your position isn't available. Tap the map instead."))}>Use my position</button>
        </div>
        <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 size-5 accent-lake" checked={f.approximate} onChange={(e) => set({ approximate: e.target.checked })} /><span>Show only the general area. Use this for a private home or a sacred place.</span></label>
      </section>

      <section className="grid gap-5">
        <h2 className="text-4xl">About you</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <label><L ne="तपाईंको नाम" en="Your name, shown to travellers" /><input required maxLength={60} className="field" {...bind("hostName")} /></label>
          <label><L ne="फोन नम्बर" en="Phone, seen only by the checker" /><input required type="tel" maxLength={40} className="field" {...bind("hostPhone")} /></label>
        </div>
        {error && <p role="alert" className="text-brick">{error}</p>}
        <button className="btn justify-self-start text-lg" disabled={!!busy}>{busy === "send" ? "Sending" : "Send for checking"}</button>
      </section>
    </form>
  );
}
