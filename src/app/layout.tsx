import type { Metadata } from "next";
import "./globals.css";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "AI Confluence 2026 · IIT Guwahati | Event & Registration Portal",
  description:
    "IIT Guwahati Artificial Intelligence Confluence 2026 (26–27 December 2026). Official directory of tracks, workshops, hackathons, talks, and event registrations organized by MFSDSAI & OES, IIT Guwahati.",
  icons: {
    icon: "/images/iitg-crest.png",
    shortcut: "/images/iitg-crest.png",
    apple: "/images/iitg-crest.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Manrope:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#060a14] text-[#e9eefc] antialiased font-sans overflow-x-hidden">
        <SessionProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </SessionProvider>
      </body>
    </html>
  );
}
