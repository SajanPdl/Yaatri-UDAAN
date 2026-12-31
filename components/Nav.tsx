"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [["/", "Plan a journey"], ["/explore", "Explore"], ["/host", "Host"], ["/verify", "Verify"]];

export function Nav() {
  const path = usePathname();
  return (
    <header className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-8 px-5 py-3">
      <Link href="/" className="text-2xl" style={{ fontWeight: 760, fontStretch: "125%" }}>YAATRI <span lang="ne" className="font-normal text-stone" style={{ fontStretch: "100%" }}>यात्री</span></Link>
      <nav className="flex gap-x-5 sm:gap-x-7">
        {LINKS.map(([href, name]) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className="border-b-2 border-transparent py-2 hover:border-line aria-[current=page]:border-mustard aria-[current=page]:font-semibold">{name}</Link>
        ))}
      </nav>
    </header>
  );
}
