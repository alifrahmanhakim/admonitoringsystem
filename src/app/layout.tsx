import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-ibm-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "IMSIS DKPPU · DGCA Airworthiness Directive Adoption",
  description:
    "Real-time tracking and issuance workflow for DGCA Airworthiness Directives (Foreign AD Adoption) under CASR Part 39 and SI 39-01.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${ibmPlexSans.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[var(--paper-canvas)] text-[var(--ink-primary)] font-sans selection:bg-[#174B87]/15 selection:text-[#14181F]">
        {children}
      </body>
    </html>
  );
}
