import { Beyond } from "@/components/Beyond";
import { Hero } from "@/components/Hero";
import { Story } from "@/components/Story";
import { publicListings } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = await searchParams;
  const all = await publicListings();
  return (
    <>
      {!from && <Hero />}
      <Beyond key={from} all={all} from={typeof from === "string" ? from : undefined} />
      <Story all={all} />
    </>
  );
}
