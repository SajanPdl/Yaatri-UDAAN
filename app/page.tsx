import { Beyond } from "@/components/Beyond";
import { Hero } from "@/components/Hero";
import { publicListings } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = await searchParams;
  return (
    <>
      {!from && <Hero />}
      <Beyond key={from} all={await publicListings()} from={typeof from === "string" ? from : undefined} />
    </>
  );
}
