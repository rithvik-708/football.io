import type { Metadata, Viewport } from "next";
import { Anton, Inter } from "next/font/google";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import "./globals.css";

const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "STAG — The Decisive Touch",
  description:
    "STAG match ball. Thermal-bonded, micro-textured and engineered for the moment that decides the game.",
};

export const viewport: Viewport = {
  themeColor: "#080808",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${anton.variable} ${inter.variable} antialiased`}>
      <body className="min-h-svh">
        {/* Intro elements start hidden for the entrance timeline; show them without JS. */}
        <noscript>
          <style>{"[data-intro]{opacity:1!important;visibility:visible!important}"}</style>
        </noscript>
        <SmoothScroll />
        {children}
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
