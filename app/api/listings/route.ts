import { bad, hostHashFrom, saveListing, text } from "@/lib/store";
import { EFFORT, INTEREST_KEYS, type Effort, type Interest } from "@/lib/types";

export async function POST(req: Request) {
  const hostHash = hostHashFrom(req);
  if (!hostHash) return bad("Reload the page and try again.", 401);
  const b = await req.json().catch(() => null);
  if (!b) return bad("The listing couldn't be read.");

  const title = text(b.title, 90), story = text(b.story, 2000), hostName = text(b.hostName, 60), hostPhone = text(b.hostPhone, 40);
  if (!title || !story) return bad("Add an English title and story.");
  if (!hostName || !hostPhone) return bad("Add your name and phone number.");
  const interests = (Array.isArray(b.interests) ? b.interests : []).filter((i: Interest) => INTEREST_KEYS.includes(i)) as Interest[];
  if (!interests.length) return bad("Choose at least one type of experience.");
  const lat = Number(b.lat), lng = Number(b.lng);
  if (!(lat >= 26 && lat <= 31 && lng >= 80 && lng <= 89)) return bad("Choose a location inside Nepal.");
  const visitHours = Number(b.visitHours);
  if (!(visitHours >= 0.5 && visitHours <= 16)) return bad("Visit length should be between half an hour and 16 hours.");
  const priceNpr = b.priceNpr === "" || b.priceNpr == null ? null : Number(b.priceNpr);
  if (priceNpr !== null && !(priceNpr >= 0 && priceNpr <= 500000)) return bad("Check the price.");
  const photo = typeof b.photo === "string" && b.photo ? b.photo : undefined;
  if (photo && (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo) || photo.length > 900_000)) return bad("That photo is too large. Try another one.");

  const id = crypto.randomUUID();
  await saveListing({
    id, status: "pending", title, story, hostName, hostPhone, interests, lat, lng, visitHours, priceNpr, photo, hostHash,
    titleNe: text(b.titleNe, 90) || undefined, storyNe: text(b.storyNe, 2000) || undefined,
    etiquette: text(b.etiquette, 600), access: text(b.access, 600), approximate: b.approximate === true,
    effort: (b.effort in EFFORT ? b.effort : "easy") as Effort, createdAt: new Date().toISOString(),
  });
  return Response.json({ id }, { status: 201 });
}
