import { Explore } from "@/components/Explore";
import { publicListings } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Explore" };

export default async function Page() {
  return <Explore all={await publicListings()} />;
}
