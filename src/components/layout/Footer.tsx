import { profile } from "@/lib/content";

export function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--line)",
        paddingBlock: "28px calc(28px + env(safe-area-inset-bottom, 0px))",
        fontFamily: "var(--font-mono)",
        fontSize: "0.75rem",
        color: "var(--faint)",
      }}
    >
      <div className="wrap" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "12px 24px" }}>
        <span>© 2026 {profile.name}</span>
        <span>Next.js · Canvas 2D · GSAP · repositories served live from the GitHub API</span>
        <a href="#hero" className="text-link">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
