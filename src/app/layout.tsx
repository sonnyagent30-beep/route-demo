import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { SiteChrome } from "@/components/Chrome";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sonnyagent30-beep.github.io/route-demo/"),
  title: {
    default: "Route — dispatch board (prototype)",
    template: "%s · Route",
  },
  description:
    "A front-end prototype of a last-mile delivery dispatch tool for a fictional Lagos operator. No database, no real map, no live data — every route and stop is invented.",
  applicationName: "Route",
  robots: { index: false, follow: false },
  // Absolute on purpose: basePath is NOT applied to icon paths.
  icons: [{ rel: "icon", type: "image/svg+xml", url: "/route-demo/favicon.svg" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F1F3F5",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={`${archivo.variable} ${plexMono.variable}`}>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
