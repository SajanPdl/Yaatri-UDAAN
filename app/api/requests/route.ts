import { bad, getStored, saveRequest, text } from "@/lib/store";

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const l = await getStored(text(b.listingId, 60));
  if (!l || l.status !== "verified" || !l.hostHash) return bad("This place can't take requests yet.", 404);
  const name = text(b.name, 60), contact = text(b.contact, 100), date = text(b.date, 10), people = Number(b.people);
  if (!name || !contact) return bad("Add your name and a way for the host to reach you.");
  const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < yesterday) return bad("Choose a date from today onwards.");
  if (!Number.isInteger(people) || people < 1 || people > 50) return bad("Group size should be 1 to 50.");
  await saveRequest({ id: crypto.randomUUID(), listingId: l.id, listingTitle: l.title, hostHash: l.hostHash, name, contact, date, people, note: text(b.note, 500), status: "new", createdAt: new Date().toISOString() });
  return Response.json({ ok: true }, { status: 201 });
}
