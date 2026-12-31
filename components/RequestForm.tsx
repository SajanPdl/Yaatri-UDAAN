"use client";
import { useState } from "react";
import { api } from "@/lib/client";

export function RequestForm({ id, host }: { id: string; host: string }) {
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [error, setError] = useState("");
  if (state === "sent") return <div role="status"><h2 className="text-2xl">Request sent</h2><p className="mt-2">{host} can now see it and will reply using the contact you gave. Nothing is booked or paid yet.</p></div>;
  return (
    <form className="grid gap-4" onSubmit={async (e) => {
      e.preventDefault();
      setState("busy"); setError("");
      try {
        await api("/api/requests", { method: "POST", body: { ...Object.fromEntries(new FormData(e.currentTarget)), listingId: id } });
        setState("sent");
      } catch (x) { setError((x as Error).message); setState("idle"); }
    }}>
      <h2 className="text-3xl">Ask {host} to visit</h2>
      <label><span className="label">Your name</span><input name="name" required maxLength={60} autoComplete="name" className="field" /></label>
      <label><span className="label">Phone, WhatsApp or email</span><input name="contact" required maxLength={100} className="field" /></label>
      <div className="grid grid-cols-2 gap-4">
        <label><span className="label">Date</span><input name="date" type="date" required className="field" /></label>
        <label><span className="label">People</span><input name="people" type="number" min={1} max={50} defaultValue={2} required className="field" /></label>
      </div>
      <label><span className="label">Anything the host should know</span><textarea name="note" rows={3} maxLength={500} className="field" /></label>
      {error && <p role="alert" className="text-brick">{error}</p>}
      <button className="btn" disabled={state === "busy"}>{state === "busy" ? "Sending" : "Send request"}</button>
      <p className="text-stone">Only {host} sees your details. You pay the host directly.</p>
    </form>
  );
}
