import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/Badge";
import { RequestForm } from "@/components/RequestForm";
import { getStored, toPublic } from "@/lib/store";
import { EFFORT, INTERESTS } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const s = await getStored((await params).id);
  if (!s || (s.status !== "demo" && s.status !== "verified")) notFound();
  const l = toPublic(s);
  const facts: [string, string][] = [
    ["Effort", EFFORT[l.effort]],
    ["Getting around", l.access || "The host hasn't said. Ask before you go."],
    ["Allow", `${l.visitHours} hours`],
    ["Price", l.priceNpr === null ? "Not listed" : l.priceNpr === 0 ? "Free" : `NPR ${l.priceNpr.toLocaleString("en-IN")} per person`],
  ];
  return (
    <article className="mx-auto grid max-w-7xl gap-x-16 gap-y-10 px-5 pt-6 pb-16 lg:grid-cols-[1.5fr_1fr]">
      <title>{`${l.title} | YAATRI`}</title>
      <div>
        <h1 className="text-5xl sm:text-6xl">{l.title}</h1>
        {l.titleNe && <p lang="ne" className="mt-2 text-3xl text-stone">{l.titleNe}</p>}
        <p className="mt-4 mb-3">{l.interests.map((i) => INTERESTS[i]).join(", ")}</p>
        <Badge l={l} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {l.hasPhoto && <img src={`/api/listings/${l.id}/photo`} alt={l.title} className="mt-7 max-h-[520px] w-full rounded object-cover" />}
        <p className="mt-8 max-w-[62ch] text-xl leading-relaxed whitespace-pre-line">{l.story}</p>
        {l.storyNe && <details className="mt-5 max-w-[62ch]"><summary className="link">Read the host&rsquo;s own words</summary><p lang="ne" className="mt-3 text-lg whitespace-pre-line">{l.storyNe}</p></details>}
        {l.etiquette && <div className="mt-9 max-w-[62ch] border-l-4 border-mustard pl-5"><h2 className="text-2xl">Being a good guest</h2><p className="mt-2 text-lg">{l.etiquette}</p></div>}
        <Link href={`/?from=${l.id}`} className="btn mt-10">See what&rsquo;s beyond here</Link>
      </div>
      <aside>
        <h2 className="text-2xl">Before you go</h2>
        <dl className="mt-3">
          {facts.map(([k, v]) => <div key={k} className="border-t border-line py-3"><dt className="font-semibold">{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <a className="link" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${l.lat}&mlon=${l.lng}#map=14/${l.lat}/${l.lng}`}>Open on a map</a>{l.approximate && <span className="text-stone"> (approximate position)</span>}
        <div className="mt-9 rounded bg-paper p-6">
          {l.status === "verified" ? <RequestForm id={l.id} host={l.hostName!} /> : <><h2 className="text-2xl">No host here yet</h2><p className="mt-2">Do you live or work near {l.title}? <Link className="link" href="/host">Add your experience</Link> and travellers can ask to visit.</p></>}
        </div>
      </aside>
    </article>
  );
}
