import Link from "next/link";
import React from "react";
import { AndromedaMark } from "@/components/ui/AndromedaMark";

export function PublicFooter() {
  return (
    <footer className="border-t border-hairline bg-navy text-soft-white">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="theme-dark">
              <AndromedaMark size={28} />
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-steel">
              Unified Human–AI Intelligence Research Architecture. An
              architecture for the next generation of human–AI collaboration,
              persistent context, and human-governed research.
            </p>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-bronze">
              StaticOS · Metaphor · Andromeda Core · Governance
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3 md:col-span-7">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-bronze">
                Architecture
              </div>
              <ul className="mt-3 space-y-2.5 text-steel">
                <li>
                  <Link href="/vision" className="hover:text-soft-white">
                    Vision
                  </Link>
                </li>
                <li>
                  <Link href="/architecture" className="hover:text-soft-white">
                    Architecture Explorer
                  </Link>
                </li>
                <li>
                  <Link href="/human-ai" className="hover:text-soft-white">
                    Human–AI Collaboration
                  </Link>
                </li>
                <li>
                  <Link href="/technology" className="hover:text-soft-white">
                    Technology Stack
                  </Link>
                </li>
                <li>
                  <Link href="/security" className="hover:text-soft-white">
                    Security &amp; Control
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-bronze">
                Research
              </div>
              <ul className="mt-3 space-y-2.5 text-steel">
                <li>
                  <Link href="/research" className="hover:text-soft-white">
                    Research Programme
                  </Link>
                </li>
                <li>
                  <Link href="/approach" className="hover:text-soft-white">
                    Scientific Approach
                  </Link>
                </li>
                <li>
                  <Link href="/experiments" className="hover:text-soft-white">
                    Experiments
                  </Link>
                </li>
                <li>
                  <Link href="/publications" className="hover:text-soft-white">
                    Publications
                  </Link>
                </li>
                <li>
                  <Link href="/roadmap" className="hover:text-soft-white">
                    Roadmap
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-bronze">
                Environments
              </div>
              <ul className="mt-3 space-y-2.5 text-steel">
                <li>
                  <Link href="/workspace/overview" className="hover:text-soft-white">
                    Research Workspace
                  </Link>
                </li>
                <li>
                  <Link href="/workspace/architecture" className="hover:text-soft-white">
                    3D Architecture Map
                  </Link>
                </li>
                <li>
                  <Link href="/platform/governance" className="hover:text-soft-white">
                    Governance Console
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-soft-white">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono text-[11px] text-steel">
          <div>
            © {new Date().getFullYear()} Project Andromeda Research Initiative.
          </div>
          <div>
            Wikimedia Commons editorial imagery credited under CC BY 4.0 / CC BY-SA 4.0.
          </div>
        </div>
      </div>
    </footer>
  );
}
