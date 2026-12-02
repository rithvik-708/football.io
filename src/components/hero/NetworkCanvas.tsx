"use client";

import { useEffect, useRef } from "react";
import styles from "./Hero.module.css";

type Node = { x: number; y: number; vx: number; vy: number; gx: number; gy: number; r: number; hub: boolean };
type Packet = { a: number; b: number; t: number; speed: number };

const ACCENT = "101,240,181";
const BLUE = "99,179,255";

/**
 * Canvas 2D "computational network": drifting nodes linked by proximity,
 * data packets travelling along links, a faint grid and two slow light
 * fields. Nodes lean away from the cursor; as the hero scrolls away they
 * settle onto a lattice. Pauses off-screen and in background tabs; reduced
 * motion draws a single still frame.
 */
export function NetworkCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return; // CSS grid fallback stays visible underneath

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let nodes: Node[] = [];
    let packets: Packet[] = [];
    let linkDist = 150;
    let raf = 0;
    let running = false;
    let visible = true;
    let t0 = performance.now();
    const mouse = { x: -9999, y: -9999, active: false };

    const setup = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      const mobile = w < 768;
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(120, Math.max(36, (w * h) / (mobile ? 11000 : 13500))));
      linkDist = mobile ? 110 : 150;
      // Lattice targets for the scroll morph.
      const cols = Math.max(4, Math.round(Math.sqrt((count * w) / h)));
      const rows = Math.ceil(count / cols);
      nodes = Array.from({ length: count }, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          gx: ((c + 0.5) / cols) * w,
          gy: ((r + 0.5) / rows) * h,
          r: Math.random() < 0.12 ? 2.2 : 1.2 + Math.random() * 0.6,
          hub: Math.random() < 0.12,
        };
      });
      packets = [];
    };

    const morphAmount = () => {
      const hero = canvas.parentElement;
      if (!hero) return 0;
      const p = Math.min(1, Math.max(0, window.scrollY / (hero.offsetHeight * 0.85)));
      return p * p * (3 - 2 * p); // smoothstep
    };

    const draw = (now: number) => {
      const time = (now - t0) / 1000;
      const m = reduced ? 0 : morphAmount();
      ctx.clearRect(0, 0, w, h);

      // Light fields
      const fields: [number, number, number, string][] = [
        [w * (0.72 + Math.sin(time * 0.07) * 0.08), h * (0.32 + Math.cos(time * 0.05) * 0.1), Math.max(w, h) * 0.45, ACCENT],
        [w * (0.2 + Math.cos(time * 0.06) * 0.08), h * (0.8 + Math.sin(time * 0.04) * 0.08), Math.max(w, h) * 0.4, BLUE],
      ];
      for (const [x, y, r, col] of fields) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${col},0.07)`);
        g.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      // Grid with a touch of pointer parallax; it strengthens as nodes lock to the lattice.
      const px = mouse.active ? (mouse.x / w - 0.5) * -10 : 0;
      const py = mouse.active ? (mouse.y / h - 0.5) * -10 : 0;
      const step = 56;
      ctx.strokeStyle = `rgba(255,255,255,${0.035 + m * 0.05})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = ((px % step) + step) % step; x < w; x += step) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
      }
      for (let y = ((py % step) + step) % step; y < h; y += step) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
      }
      ctx.stroke();

      // Physics
      for (const n of nodes) {
        if (!reduced) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < -20) n.x = w + 20;
          if (n.x > w + 20) n.x = -20;
          if (n.y < -20) n.y = h + 20;
          if (n.y > h + 20) n.y = -20;
          if (mouse.active) {
            const dx = n.x - mouse.x;
            const dy = n.y - mouse.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 140 * 140 && d2 > 1) {
              const f = (1 - Math.sqrt(d2) / 140) * 0.9;
              n.x += (dx / Math.sqrt(d2)) * f;
              n.y += (dy / Math.sqrt(d2)) * f;
            }
          }
        }
      }
      const pos = (n: Node) => [n.x + (n.gx - n.x) * m, n.y + (n.gy - n.y) * m] as const;
      const P = nodes.map(pos);

      // Links
      const ld2 = linkDist * linkDist;
      const neighbours: number[][] = nodes.map(() => []);
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = P[i][0] - P[j][0];
          const dy = P[i][1] - P[j][1];
          const d2 = dx * dx + dy * dy;
          if (d2 < ld2) {
            neighbours[i].push(j);
            neighbours[j].push(i);
            const a = (1 - d2 / ld2) * 0.22;
            ctx.strokeStyle = `rgba(${nodes[i].hub || nodes[j].hub ? ACCENT : "180,200,220"},${a})`;
            ctx.beginPath();
            ctx.moveTo(P[i][0], P[i][1]);
            ctx.lineTo(P[j][0], P[j][1]);
            ctx.stroke();
          }
        }
      }

      // Cursor links
      if (mouse.active && !reduced) {
        for (let i = 0; i < nodes.length; i++) {
          const dx = P[i][0] - mouse.x;
          const dy = P[i][1] - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 190 * 190) {
            ctx.strokeStyle = `rgba(${ACCENT},${(1 - d2 / (190 * 190)) * 0.45})`;
            ctx.beginPath();
            ctx.moveTo(mouse.x, mouse.y);
            ctx.lineTo(P[i][0], P[i][1]);
            ctx.stroke();
          }
        }
      }

      // Packets travel along existing links
      if (!reduced) {
        if (packets.length < Math.min(26, nodes.length / 3) && Math.random() < 0.18) {
          const a = (Math.random() * nodes.length) | 0;
          const nb = neighbours[a];
          if (nb.length) packets.push({ a, b: nb[(Math.random() * nb.length) | 0], t: 0, speed: 0.008 + Math.random() * 0.012 });
        }
        packets = packets.filter((p) => {
          p.t += p.speed;
          if (p.t >= 1) {
            const nb = neighbours[p.b];
            if (!nb.length || Math.random() < 0.35) return false;
            p.a = p.b;
            p.b = nb[(Math.random() * nb.length) | 0];
            p.t = 0;
          }
          if (!neighbours[p.a].includes(p.b)) return false;
          const x = P[p.a][0] + (P[p.b][0] - P[p.a][0]) * p.t;
          const y = P[p.a][1] + (P[p.b][1] - P[p.a][1]) * p.t;
          ctx.fillStyle = `rgba(${BLUE},0.95)`;
          ctx.beginPath();
          ctx.arc(x, y, 1.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${BLUE},0.18)`;
          ctx.beginPath();
          ctx.arc(x, y, 5, 0, Math.PI * 2);
          ctx.fill();
          return true;
        });
      }

      // Nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        ctx.fillStyle = n.hub ? `rgba(${ACCENT},0.9)` : "rgba(220,230,240,0.55)";
        ctx.beginPath();
        ctx.arc(P[i][0], P[i][1], n.r, 0, Math.PI * 2);
        ctx.fill();
        if (n.hub) {
          ctx.strokeStyle = `rgba(${ACCENT},0.25)`;
          ctx.beginPath();
          ctx.arc(P[i][0], P[i][1], n.r + 4 + Math.sin(time * 2 + i) * 1.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    };

    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduced || !visible || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    setup();
    t0 = performance.now();
    if (reduced) draw(t0);
    else start();

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);

    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);

    let resizeTimer = 0;
    let lastW = window.innerWidth;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        // Ignore height-only changes from mobile URL bars.
        if (Math.abs(window.innerWidth - lastW) < 2 && Math.abs(canvas.getBoundingClientRect().height - h) < 120) return;
        lastW = window.innerWidth;
        setup();
        if (reduced) draw(performance.now());
      }, 160);
    };
    window.addEventListener("resize", onResize);

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.active = mouse.y >= 0 && mouse.y <= r.height;
    };
    const onLeave = () => {
      mouse.active = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.clearTimeout(resizeTimer);
    };
  }, []);

  return <canvas ref={ref} className={styles.canvas} aria-hidden />;
}
