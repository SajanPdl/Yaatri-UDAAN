import Link from "next/link";
import { Title } from "@/components/Title";

export default function NotFound() {
  return <div className="mx-auto max-w-7xl px-5 pt-6 pb-16"><Title a="Not on" b="YAATRI" /><p className="mt-10 text-lg">This place may still be waiting to be checked. <Link className="link" href="/explore">Explore the places that are here</Link>.</p></div>;
}
