import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const space = Space_Grotesk({ variable: "--font-space", subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const jet = JetBrains_Mono({ variable: "--font-jet", subsets: ["latin"], weight: ["400", "500"], display: "swap" });

export const metadata: Metadata = {
  title: "Manne Rithvik · ML & AI Systems Engineer",
  description:
    "Manne Rithvik builds intelligent systems at the intersection of machine learning, systems engineering and applied AI. LLM inference, ML infrastructure and AI agents. IIT Hyderabad.",
  authors: [{ name: "Manne Rithvik" }],
  openGraph: {
    title: "Manne Rithvik · ML & AI Systems Engineer",
    description: "Engineering intelligence beyond the model.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#07090D",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${space.variable} ${inter.variable} ${jet.variable}`}>
      <body>{children}</body>
    </html>
  );
}
