import type { Metadata } from "next";
import { Host_Grotesk, Inter } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { themeInitScript } from "@/components/ThemeToggle";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";
import SnowfallLoader from "../components/snow/SnowfallLoader";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const hostGrotesk = Host_Grotesk({ subsets: ["latin"], variable: "--font-host-grotesk", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `Career Roadmaps | ${SITE_NAME}`, template: `%s | ${SITE_NAME}` },
  description: "Explore technology career paths, required skills, salary, future scope and milestones.",
  openGraph: { siteName: SITE_NAME, type: "website", locale: "en_IN" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the theme script sets data-theme on <html> before React hydrates.
    <html lang="en-IN" className={`${inter.variable} ${hostGrotesk.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        {/* Christmas snow; shows only from December to 10 January. */}
        <SnowfallLoader />
      </body>
    </html>
  );
}
