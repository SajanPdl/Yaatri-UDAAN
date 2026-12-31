import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createHash, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { SEED } from "./seed";
import type { Listing, StoredListing, VisitRequest } from "./types";

/* Uses Supabase when its two variables are set, otherwise a file in .data/ on this computer. */

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
let client: SupabaseClient | null = null;
const sb = () => (url && key ? (client ??= createClient(url, key, { auth: { persistSession: false } })) : null);

type Db = { listings: StoredListing[]; requests: VisitRequest[] };
const FILE = path.join(process.cwd(), ".data", "db.json");
let queue: Promise<unknown> = Promise.resolve();

async function load(): Promise<Db> {
  try {
    return JSON.parse(await readFile(FILE, "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    return { listings: [], requests: [] };
  }
}
/** Writes run one at a time so two quick saves can't overwrite each other. */
function change<T>(fn: (db: Db) => T): Promise<T> {
  const run = queue.then(async () => {
    const db = await load();
    const out = fn(db);
    await mkdir(path.dirname(FILE), { recursive: true });
    await writeFile(FILE + ".tmp", JSON.stringify(db));
    await rename(FILE + ".tmp", FILE);
    return out;
  });
  queue = run.catch(() => {});
  return run;
}
function check(error: { message: string } | null) {
  if (error) throw new Error(`Supabase: ${error.message}`);
}

export const hash = (s: string) => createHash("sha256").update(s).digest("hex");

export function toPublic(l: StoredListing): Listing {
  const { hostHash: _h, hostPhone: _p, photo, createdAt: _c, ...rest } = l;
  const blur = l.approximate && l.status !== "demo";
  return { ...rest, hasPhoto: !!photo, lat: blur ? Math.round(l.lat * 100) / 100 : l.lat, lng: blur ? Math.round(l.lng * 100) / 100 : l.lng };
}

async function stored(filter?: { status?: string; hostHash?: string }): Promise<StoredListing[]> {
  const db = sb();
  if (!db) {
    return (await load()).listings.filter((l) => (!filter?.status || l.status === filter.status) && (!filter?.hostHash || l.hostHash === filter.hostHash));
  }
  let q = db.from("listings").select("data").order("created_at", { ascending: false });
  if (filter?.status) q = q.eq("status", filter.status);
  if (filter?.hostHash) q = q.eq("host_hash", filter.hostHash);
  const { data, error } = await q;
  check(error);
  return (data ?? []).map((r) => r.data as StoredListing);
}

export async function publicListings(): Promise<Listing[]> {
  return [...(await stored({ status: "verified" })), ...SEED].map(toPublic);
}
export const pendingListings = () => stored({ status: "pending" });
export const hostListings = (hostHash: string) => stored({ hostHash });

export async function getStored(id: string): Promise<StoredListing | null> {
  const seed = SEED.find((l) => l.id === id);
  if (seed) return seed;
  const db = sb();
  if (!db) return (await load()).listings.find((l) => l.id === id) ?? null;
  const { data, error } = await db.from("listings").select("data").eq("id", id).maybeSingle();
  check(error);
  return (data?.data as StoredListing) ?? null;
}

export async function saveListing(l: StoredListing) {
  const db = sb();
  if (!db) return change((d) => { d.listings = [l, ...d.listings.filter((x) => x.id !== l.id)]; });
  check((await db.from("listings").upsert({ id: l.id, status: l.status, host_hash: l.hostHash ?? null, data: l })).error);
}

export async function hostRequests(hostHash: string): Promise<VisitRequest[]> {
  const db = sb();
  if (!db) return (await load()).requests.filter((r) => r.hostHash === hostHash);
  const { data, error } = await db.from("requests").select("data").eq("host_hash", hostHash).order("created_at", { ascending: false });
  check(error);
  return (data ?? []).map((r) => r.data as VisitRequest);
}
export async function saveRequest(r: VisitRequest) {
  const db = sb();
  if (!db) return change((d) => { d.requests = [r, ...d.requests.filter((x) => x.id !== r.id)]; });
  check((await db.from("requests").upsert({ id: r.id, listing_id: r.listingId, host_hash: r.hostHash, data: r })).error);
}

/** Returns null when the code is right, or the reason it was refused. */
export function verifierProblem(req: Request): string | null {
  const code = process.env.VERIFIER_CODE || (process.env.NODE_ENV === "production" ? "" : "demo");
  if (!code) return "Verification is off. Set VERIFIER_CODE on the server.";
  const given = Buffer.from(hash(req.headers.get("x-verifier-code") ?? ""));
  return timingSafeEqual(given, Buffer.from(hash(code))) ? null : "That code isn't right.";
}
/** The host's private key is made in their browser and only its hash is stored. */
export function hostHashFrom(req: Request): string | null {
  const t = req.headers.get("x-host-key") ?? "";
  return /^[a-f0-9]{64}$/.test(t) ? hash(t) : null;
}
export const bad = (error: string, status = 400) => Response.json({ error }, { status });
export const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
