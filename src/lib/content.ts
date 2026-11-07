/**
 * All site copy as typed data. Figures are PLACEHOLDER marketing values —
 * replace with verified product data before launch.
 */

export const nav = [
  { label: "Story", href: "#story" },
  { label: "Engineering", href: "#engineering" },
  { label: "Performance", href: "#performance" },
  { label: "Play", href: "#play" },
] as const;

export const hero = {
  eyebrow: "The",
  title: "STAG",
  tagline: "Engineered for the decisive touch.",
  meta: ["Match Ball", "Edition 01 — 2027"],
} as const;

export const story = {
  label: "Story",
  heading: "Born on the pitch. Built for the moment.",
  intro:
    "Every great goal starts with a touch nobody else saw coming. STAG was shaped around that instant — the first contact, the turn, the strike.",
  hint: "Move to reveal",
  hintTouch: "Touch to reveal",
  pillars: [
    {
      title: "Touch",
      body: "A micro-textured skin that grips the boot in wet and dry, so the first touch stays yours.",
    },
    {
      title: "Flight",
      body: "Thermal-bonded panels with deep seams hold a true line through the air — no wobble, no surprises.",
    },
    {
      title: "Control",
      body: "A balanced core returns energy evenly from every angle, keeping the ball close at full speed.",
    },
  ],
} as const;

export type SpecKey = "seams" | "skin" | "core" | "balance";

export type Spec = {
  key: SpecKey;
  title: string;
  value: string;
  unit: string;
  body: string;
};

export const engineering = {
  label: "Engineering",
  heading: "Engineered to the millimetre.",
  specs: [
    {
      key: "seams",
      title: "Thermal-bonded panels",
      value: "32",
      unit: "panels",
      body: "Twelve pentagons and twenty hexagons, heat-fused rather than stitched. Seamless joints mean no water uptake and a perfectly spherical shape.",
    },
    {
      key: "skin",
      title: "Micro-textured skin",
      value: "0.3",
      unit: "mm texture",
      body: "A polyurethane outer layer embossed with a fine dimple pattern stabilises flight and adds grip on contact.",
    },
    {
      key: "core",
      title: "Latex-butyl bladder",
      value: "0.9",
      unit: "bar · 72h retention",
      body: "A hybrid bladder holds pressure for days and delivers a soft, consistent rebound from first whistle to last.",
    },
    {
      key: "balance",
      title: "Precision balance",
      value: "430",
      unit: "grams",
      body: "Weight is distributed across all twelve pentagon anchors, so the ball flies true wherever it is struck.",
    },
  ] satisfies readonly Spec[],
} as const;

export type Stat = { value: number; decimals?: number; prefix?: string; suffix: string; label: string };

export const performance = {
  label: "Performance",
  lines: ["Speed", "you can", "feel."],
  body: "Tested at 120 km/h strikes, in rain and in heat. STAG keeps its shape, its line and its promise.",
  stats: [
    { value: 120, suffix: " km/h", label: "Tested strike speed" },
    { value: 18, prefix: "+", suffix: "%", label: "Wet-weather grip" },
    { value: 0.4, decimals: 1, suffix: " s", label: "Rebound recovery" },
  ] satisfies readonly Stat[],
} as const;

export const penalty = {
  label: "Play",
  heading: "Take the shot.",
  body: "Pick a corner. Beat the keeper. Five kicks to prove it.",
  shots: 5,
} as const;

export const finale = {
  line: "The decisive touch.",
  availability: "Available spring 2027",
  primary: "Pre-order now",
  secondary: "Find a store",
  marquee: "STAG — Engineered for the decisive touch — ",
  columns: [
    { title: "Product", links: ["Match ball", "Training ball", "Futsal", "Accessories"] },
    { title: "Company", links: ["About", "Athletes", "Sustainability", "Careers"] },
    { title: "Support", links: ["Shipping", "Returns", "Care guide", "Contact"] },
  ],
  legal: ["Privacy", "Terms", "Cookies"],
  copyright: "© 2026 STAG Athletics",
} as const;
