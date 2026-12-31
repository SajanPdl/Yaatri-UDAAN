import type { Listing } from "@/lib/types";

export function Badge({ l }: { l: Pick<Listing, "status" | "verifiedAt" | "verifiedBy"> }) {
  if (l.status === "verified") {
    return <span className="inline-block rounded-sm bg-sal px-2 pt-1 pb-0 text-[0.88rem] text-paper">Checked by {l.verifiedBy}, {new Date(l.verifiedAt!).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kathmandu" })}</span>;
  }
  const label = { demo: "Demo entry, not checked locally", pending: "Waiting to be checked", rejected: "Not published" }[l.status];
  return <span className="inline-block rounded-sm border border-current px-2 pt-1 pb-0 text-[0.88rem] opacity-80">{label}</span>;
}
