import { bad, hostHashFrom, hostListings, hostRequests, saveRequest, toPublic } from "@/lib/store";

export async function GET(req: Request) {
  const h = hostHashFrom(req);
  if (!h) return bad("Reload the page and try again.", 401);
  const [listings, requests] = await Promise.all([hostListings(h), hostRequests(h)]);
  return Response.json({ listings: listings.map(toPublic), requests: requests.map(({ hostHash: _, ...r }) => r) });
}

export async function PATCH(req: Request) {
  const h = hostHashFrom(req);
  if (!h) return bad("Reload the page and try again.", 401);
  const b = await req.json().catch(() => ({}));
  const r = (await hostRequests(h)).find((x) => x.id === b.id);
  if (!r) return bad("Request not found.", 404);
  if (b.status !== "accepted" && b.status !== "declined") return bad("Choose accept or decline.");
  await saveRequest({ ...r, status: b.status });
  return Response.json({ ok: true });
}
