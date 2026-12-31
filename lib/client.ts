"use client";

export async function api<T = unknown>(url: string, o: { method?: string; body?: unknown; headers?: Record<string, string> } = {}): Promise<T> {
  let r: Response;
  try {
    r = await fetch(url, { method: o.method, headers: { "Content-Type": "application/json", ...o.headers }, body: o.body ? JSON.stringify(o.body) : undefined });
  } catch {
    throw new Error("No connection. Check your internet and try again.");
  }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error ?? "Something went wrong on our side. Try again.");
  return d;
}

/** A private key kept in this browser. It is how a host sees their own listings without a password. */
export function hostKey() {
  let k = localStorage.getItem("yaatri-host");
  if (!k) {
    k = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
    localStorage.setItem("yaatri-host", k);
  }
  return { "x-host-key": k };
}

/** Shrinks a photo in the browser. Re-encoding also drops hidden data such as GPS position. */
export async function shrink(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  for (const size of [1280, 960, 640]) {
    const k = Math.min(1, size / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    const out = c.toDataURL("image/jpeg", 0.78);
    if (out.length < 900_000) return out;
  }
  throw new Error("That photo is too large. Try another one.");
}
