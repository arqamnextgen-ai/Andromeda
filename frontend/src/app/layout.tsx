import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const sourceSerif4 = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PROJECT ANDROMEDA — Unified Human & Artificial Intelligence Architecture",
  description:
    "Two Intelligences. One Unified Future. Investigating independent human cognition (StaticOS), artificial intelligence (Metaphor), controlled collaboration (Andromeda Core), and human-governed safety (Andromeda Governance).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${ibmPlexSans.variable} ${sourceSerif4.variable} ${ibmPlexMono.variable} theme-light`}
    >
      <body className="min-h-screen bg-canvas text-ink antialiased selection:bg-research-blue/20">
        {children}
      </body>
    </html>
  );
}
