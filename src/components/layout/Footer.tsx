import { finale } from "@/lib/content";
import { Marquee } from "@/components/ui/Marquee";
import { Newsletter } from "./Newsletter";

export function Footer() {
  return (
    <footer className="relative border-t border-line pt-10">
      <Marquee text={finale.marquee} className="font-display text-[clamp(3rem,9vw,8rem)] uppercase leading-none text-white/[0.06]" />

      <div className="grid gap-14 px-5 pb-10 pt-16 md:grid-cols-12 md:gap-8 md:px-10 md:pt-24">
        <div className="md:col-span-5">
          <Newsletter />
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:col-span-6 md:col-start-7">
          {finale.columns.map((col) => (
            <div key={col.title}>
              <h3 className="text-xs uppercase tracking-[0.25em] text-muted">{col.title}</h3>
              <ul className="mt-5 space-y-1">
                {col.links.map((l) => (
                  <li key={l}>
                    <a href="#" className="inline-block py-1.5 text-sm text-white/80 transition-colors hover:text-accent">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="flex flex-col gap-4 border-t border-line px-5 py-6 text-xs text-muted md:flex-row md:items-center md:justify-between md:px-10">
        <p>
          <span className="font-display text-base tracking-wide text-fg">STAG</span>
          <span className="ml-4">{finale.copyright}</span>
        </p>
        <ul className="flex gap-6">
          {finale.legal.map((l) => (
            <li key={l}>
              <a href="#" className="inline-block py-1.5 transition-colors hover:text-fg">
                {l}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
