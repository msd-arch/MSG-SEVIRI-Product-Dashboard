"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "./ThemeProvider";

const LINKS = [
  { href: "/", label: "Browser" },
  { href: "/layers", label: "Layers" },
  { href: "/forecast", label: "Forecast" },
  { href: "/hazards", label: "Hazards" },
  { href: "/pipeline", label: "Pipeline" },
  { href: "/about", label: "About" },
];

export default function Nav() {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();

  return (
    <header className="sticky top-0 z-30 border-b border-soft bg-app/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] items-center gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl leading-none" aria-hidden>🛰️</span>
          <span className="hidden text-sm font-semibold sm:inline">
            MSG/SEVIRI Dashboard
          </span>
        </Link>

        <nav className="flex flex-1 items-center gap-1">
          {LINKS.map((l) => {
            const active =
              l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                  active
                    ? "bg-accent text-[#05244a] font-semibold"
                    : "text-dim hover:text-main hover:bg-elev"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={toggle}
          className="rounded-lg border border-app bg-elev px-3 py-1.5 text-sm text-dim transition-colors hover:text-main"
          aria-label="Toggle theme"
          title="Toggle light / dark"
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>
      </div>
    </header>
  );
}
