import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "YAATRI: Beyond the Destination", template: "%s | YAATRI" },
  description: "Find the places, people and traditions around Nepal's famous sights, told by the people who live there.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <Nav />
        <main className="flex-1">{children}</main>
        <footer className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-8 gap-y-1 px-5 py-8 text-stone">
          <p>YAATRI. Beyond the Destination.</p>
          <i className="h-px flex-1 bg-[#a9a99c] max-sm:hidden" />
          <p>Pilot area: Pokhara. Travel times are estimates.</p>
        </footer>
      </body>
    </html>
  );
}
