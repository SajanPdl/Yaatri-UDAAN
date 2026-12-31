import Link from "next/link";
import { INTERESTS, type Listing } from "@/lib/types";
import { Badge } from "./Badge";
import { Scene } from "./Title";

const MANNERS = ["phewa-lake", "old-bazaar", "tashi-palkhel", "dhampus"];

const STEPS = [
  ["A host shares a place", "Someone who lives there describes it in Nepali, by speaking or typing. They correct and approve the English that travellers read."],
  ["A local group checks it", "They call the host, confirm the place is real, and make sure the community agrees to visitors. Only then is it published."],
  ["You ask to visit", "Send the host a date and how many of you are coming. They accept or decline, and reply to you themselves."],
];

const QUESTIONS = [
  ["Is my visit booked when I send a request?", "No. The host sees your request and decides. Once they accept, they contact you to confirm the details."],
  ["How do I pay?", "You pay the host directly. YAATRI doesn't take payments. If a price is listed, it is in Nepali rupees per person."],
  ["Who sees my phone number or email?", "Only the host you send the request to."],
  ["What does \u201cDemo entry\u201d mean?", "It's an example we wrote to show how YAATRI works. The place is real, but its position is approximate and nobody local has checked the text yet."],
  ["I'm a host. Can I keep my exact location private?", "Yes. Choose \u201cShow only the general area\u201d and travellers see a rough position. Your phone number is only shown to the people checking your listing."],
  ["Can I rely on the travel times?", "Treat them as estimates. Hill roads change with the weather, so ask your host or a local driver before you set out."],
];

/** Everything on the home page below the planner. */
export function Story({ all }: { all: Listing[] }) {
  const manners = MANNERS.flatMap((id) => all.find((l) => l.id === id) ?? []);
  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pt-20 sm:pt-32" aria-labelledby="places">
        <h2 id="places" className="big">Places to begin</h2>
        <ul className="mt-10 sm:mt-14">
          {all.slice(0, 12).map((l, i) => (
            <li key={l.id} className="border-t border-line last:border-b">
              <Link href={`/place/${l.id}`} className="place">
                <span className="place-name">{l.title}</span>
                <span aria-hidden className="window place-window"><Scene x={(i * 37) % 100} zoom={2.2} /></span>
                <span className="place-facts"><span>{l.interests.map((k) => INTERESTS[k]).join(", ")}</span><Badge l={l} /></span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/explore" className="btn mt-10">See them on the map</Link>
      </section>

      {manners.length > 0 && (
        <section className="guest mt-24 sm:mt-40" aria-labelledby="guest">
          <span aria-hidden className="dusk absolute inset-0"><span className="scene scene-fill" /></span>
          <div className="relative z-[1] mx-auto flex max-w-7xl flex-col justify-between gap-24 px-5 py-20 sm:min-h-[115svh] sm:py-32">
            <h2 id="guest" className="big">Be a good guest</h2>
            <dl className="grid gap-x-14 gap-y-9 sm:grid-cols-2">
              {manners.map((l) => <div key={l.id}><dt className="text-2xl font-bold" style={{ fontStretch: "125%", letterSpacing: "-0.03em" }}>{l.title}</dt><dd className="mt-2 max-w-[46ch] text-lg">{l.etiquette}</dd></div>)}
            </dl>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 pt-24 sm:pt-40" aria-labelledby="how">
        <h2 id="how" className="big max-w-[12ch]">How a visit happens</h2>
        <ol className="mt-14 grid gap-x-12 gap-y-14 sm:mt-20 md:grid-cols-3">
          {STEPS.map(([title, body], i) => (
            <li key={title}>
              <span className="block text-[8.5rem] leading-[0.8] font-extrabold tracking-[-0.05em]" style={{ fontStretch: "125%" }}>{i + 1}</span>
              <h3 className="mt-7 text-3xl">{title}</h3>
              <p className="mt-3 max-w-[42ch] text-lg">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-28 sm:pt-44" aria-labelledby="hosts">
        <h2 id="hosts" lang="ne" className="big !leading-[1.15] !tracking-[-0.02em]">पाहुनालाई के देखाउनुहुन्छ?</h2>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-6">
          <p className="max-w-[48ch] text-lg">What will you show your guests? A kitchen, a loom, a field, a festival. If you live near Pokhara, tell travellers about it in your own words.</p>
          <i className="h-px flex-1 bg-[#a9a99c] max-sm:hidden" />
          <Link href="/host" className="btn">Share your place</Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-x-16 gap-y-10 px-5 pt-28 sm:pt-44 lg:grid-cols-[1fr_1.5fr]" aria-labelledby="questions">
        <h2 id="questions" className="text-5xl sm:text-6xl">Before you ask</h2>
        <div>
          {QUESTIONS.map(([q, a]) => (
            <details key={q} className="ask border-t border-line last:border-b">
              <summary><h3 className="text-xl sm:text-2xl">{q}</h3><svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M4 8l8 8 8-8" /></svg></summary>
              <p className="max-w-[58ch] pb-7 text-lg">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-28 pb-16 sm:pt-44 sm:pb-24" aria-labelledby="end">
        <h2 id="end" className="title ending"><span>Go </span><span aria-hidden className="window"><Scene y={40} zoom={1.7} /></span><span>beyond</span></h2>
        <a href="#plan" className="btn mt-12 text-lg">Plan a journey</a>
      </section>
    </>
  );
}
