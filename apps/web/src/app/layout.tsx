import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { AppShell } from "../components/AppShell.tsx";
import "./globals.css";

// next/font downloads the fonts at build time and serves them from our own server, so the
// browser never contacts Google. Each one becomes a CSS variable used in globals.css.
const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-sans",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
});

export const metadata: Metadata = {
  // Pages set their own title: "Problems" becomes "Problems · SkillForge".
  title: { default: "SkillForge", template: "%s · SkillForge" },
  description: "Daily practice for the Top 1% software engineering syllabus.",
};

// Wraps every page. Next.js requires a default export for layouts and pages.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable}`}>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
