import Link from "next/link";
export default function NotFound() {
  return <div className="mx-auto max-w-4xl px-5 py-12"><h1 className="text-5xl">This place isn&rsquo;t on YAATRI</h1><p className="mt-4 text-lg">It may still be waiting to be checked. <Link className="link" href="/explore">Explore the places that are here</Link>.</p></div>;
}
