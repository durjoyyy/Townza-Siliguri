import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Baloo_2, Baloo_Da_2, Manrope } from "next/font/google";
import "./globals.css";
import "./controls.css";
import "./today.css";
import "./pages.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BottomBar } from "@/components/layout/BottomBar";
import { siteConfig } from "@/config/site";
import { getSelectedCity } from "@/lib/selectedCity";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const display = Baloo_2({
  variable: "--font-display",
  subsets: ["latin", "devanagari"],
});

const bengali = Baloo_Da_2({
  variable: "--font-bengali",
  subsets: ["bengali"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "Townza — Discover your city",
    template: "%s | Townza",
  },
  description: siteConfig.description,
  openGraph: {
    title: "Townza",
    description: siteConfig.description,
    type: "website",
    locale: "en_IN",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffd21e",
  colorScheme: "light",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const city = await getSelectedCity();
  return (
    <html lang="en" className={`${manrope.variable} ${display.variable} ${bengali.variable}`}>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <Header city={city} />
        <main className="site-main" id="main">{children}</main>
        <Footer />
        <BottomBar />
      </body>
    </html>
  );
}
