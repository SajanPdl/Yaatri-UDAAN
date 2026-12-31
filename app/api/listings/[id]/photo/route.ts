import { getStored } from "@/lib/store";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const l = await getStored((await params).id);
  if (!l?.photo || l.status !== "verified") return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(l.photo.split(",")[1], "base64"), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff" },
  });
}
