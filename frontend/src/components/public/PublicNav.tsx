"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { AndromedaMark } from "@/components/ui/AndromedaMark";

const CENTER_LINKS = [
  { href: "/about", label: "About" },
  { href: "/research", label: "Research" },
  { href: "/architecture", label: "Architecture" },
  { href: "/publications", label: "Publications" },
  { href: "/experiments", label: "Experiments" },
];

export function PublicNav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors ${
        scrolled
          ? "border-hairline bg-surface/95 backdrop-blur-sm"
          : "border-hairline/70 bg-canvas/95"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-10">
        <Link href="/" className="focus:outline-none">
          <AndromedaMark size={26} />
        </Link>

        <nav
          aria-label="Primary Institutional Navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {CENTER_LINKS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[13px] tracking-wide transition ${
                  active
                    ? "font-semibold text-ink underline decoration-research-blue decoration-2 underline-offset-8"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <Link
            href="/contact"
            className="text-[13px] text-ink-secondary transition hover:text-ink"
          >
            Contact
          </Link>
          <Link
            href="/platform/overview"
            className="border border-ink bg-ink px-4 py-2 text-[12px] font-medium tracking-wide text-canvas transition hover:bg-research-blue hover:border-research-blue hover:text-white"
          >
            Research Platform
          </Link>
        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
          className="border border-hairline bg-surface px-3 py-1.5 font-mono text-xs text-ink md:hidden"
        >
          {mobileOpen ? "CLOSE" : "MENU"}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-hairline bg-surface px-6 py-5 md:hidden">
          <div className="flex flex-col space-y-3">
            {CENTER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="border-b border-hairline/60 pb-2 text-sm text-ink"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/governance"
              onClick={() => setMobileOpen(false)}
              className="border-b border-hairline/60 pb-2 text-sm text-ink"
            >
              Governance
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="border-b border-hairline/60 pb-2 text-sm text-ink"
            >
              Contact
            </Link>
            <Link
              href="/platform/overview"
              onClick={() => setMobileOpen(false)}
              className="mt-2 bg-ink px-4 py-2.5 text-center text-xs font-medium tracking-wide text-canvas"
            >
              Enter Research Platform
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
