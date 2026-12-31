import { bad, getStored, pendingListings, saveListing, text, verifierProblem } from "@/lib/store";

export async function GET(req: Request) {
  const problem = verifierProblem(req);
  if (problem) return bad(problem, 401);
  return Response.json({ pending: (await pendingListings()).map(({ hostHash: _, ...l }) => l) });
}

export async function POST(req: Request) {
  const problem = verifierProblem(req);
  if (problem) return bad(problem, 401);
  const b = await req.json().catch(() => ({}));
  const l = await getStored(text(b.id, 60));
  if (!l || l.status !== "pending") return bad("That listing is no longer waiting.", 404);
  const by = text(b.by, 80);
  if (b.action === "verify") {
    if (!by) return bad("Add your name or group, so travellers know who checked this.");
    await saveListing({ ...l, status: "verified", verifiedAt: new Date().toISOString(), verifiedBy: by });
  } else if (b.action === "reject") await saveListing({ ...l, status: "rejected" });
  else return bad("Choose verify or reject.");
  return Response.json({ ok: true });
}
