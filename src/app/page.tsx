import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { ProductStory } from "@/components/sections/ProductStory";
import { Engineering } from "@/components/sections/Engineering";
import { Performance } from "@/components/sections/Performance";
import { PenaltyGame } from "@/components/sections/PenaltyGame";
import { Finale } from "@/components/sections/Finale";

export default function Home() {
  return (
    <>
      <a
        href="#story"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-accent focus:px-5 focus:py-3 focus:text-ink"
      >
        Skip to content
      </a>
      <Nav />
      <main>
        <Hero />
        <ProductStory />
        <Engineering />
        <Performance />
        <PenaltyGame />
        <Finale />
      </main>
      <Footer />
    </>
  );
}
