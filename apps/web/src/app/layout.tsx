import type { Metadata } from "next";
import { Commissioner, Hubot_Sans, Red_Hat_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { AppShell } from "../components/AppShell.tsx";
import "./globals.css";

// next/font downloads the fonts at build time and serves them from our own server, so the
// browser never contacts Google. Each one becomes a CSS variable used in globals.css.
const hubotSans = Hubot_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-hubot-sans",
});
const commissioner = Commissioner({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-commissioner",
});
const redHatMono = Red_Hat_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-red-hat-mono",
});

export const metadata: Metadata = {
  // Pages set their own title: "Problems" becomes "Problems · SkillForge".
  title: { default: "SkillForge", template: "%s · SkillForge" },
  description: "Daily practice for the Top 1% software engineering syllabus.",
};

// Wraps every page. Next.js requires a default export for layouts and pages.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${hubotSans.variable} ${commissioner.variable} ${redHatMono.variable}`}
    >
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
