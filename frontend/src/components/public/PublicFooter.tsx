import Link from "next/link";
import React from "react";
import { AndromedaMark } from "@/components/ui/AndromedaMark";

export function PublicFooter() {
  return (
    <footer className="border-t border-hairline bg-surface">
      <div className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <AndromedaMark size={28} />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-secondary">
              Unified Human &amp; Artificial Intelligence Architecture.
              Investigating independent human cognition, artificial reasoning,
              and human-governed scientific collaboration.
            </p>
            <p className="mt-4 font-mono text-[11px] uppercase tracking-widest text-ink-muted">
              Two Intelligences. One Unified Future.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3 md:col-span-7">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                Institution
              </div>
              <ul className="mt-3 space-y-2.5 text-ink-secondary">
                <li>
                  <Link href="/about" className="hover:text-ink">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/architecture" className="hover:text-ink">
                    Architecture
                  </Link>
                </li>
                <li>
                  <Link href="/governance" className="hover:text-ink">
                    Governance
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-ink">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <div className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                Research
              </div>
              <ul className="mt-3 space-y-2.5 text-ink-secondary">
                <li>
                  <Link href="/research" className="hover:text-ink">
                    Research Programme
                  </Link>
                </li>
                <li>
                  <Link href="/research/agi" className="hover:text-ink">
                    AGI Track
                  </Link>
                </li>
                <li>
                  <Link href="/research/asi" className="hover:text-ink">
                    ASI Theoretical Track
                  </Link>
                </li>
                <li>
                  <Link href="/experiments" className="hover:text-ink">
                    Experiments
                  </Link>
                </li>
                <li>
                  <Link href="/publications" className="hover:text-ink">
                    Publications
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <div className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                Workstation
              </div>
              <ul className="mt-3 space-y-2.5 text-ink-secondary">
                <li>
                  <Link href="/platform/overview" className="hover:text-ink">
                    Research Platform
                  </Link>
                </li>
                <li>
                  <Link href="/platform/staticos" className="hover:text-ink">
                    StaticOS
                  </Link>
                </li>
                <li>
                  <Link href="/platform/metaphor" className="hover:text-ink">
                    Metaphor
                  </Link>
                </li>
                <li>
                  <Link href="/platform/core" className="hover:text-ink">
                    Andromeda Core
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6 text-xs text-ink-muted">
          <div>
            © {new Date().getFullYear()} Project Andromeda Research Initiative. All
            rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <Link href="/governance#privacy" className="hover:text-ink">
              Cognitive Privacy
            </Link>
            <Link href="/governance#terms" className="hover:text-ink">
              Governance Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
