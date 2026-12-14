"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { SEASONS, seasonOf, tashkentDate, type Season } from "@/lib/season";

/** Set by the footer switch ("Fasl animatsiyasi") -- the shopper's own choice, kept in this browser. */
export const EFFECTS_KEY = "nz_season_fx";
export const EFFECTS_EVENT = "nz-season-fx";

/** Staff tills, checkout and the Mini App's order flow: nothing drifts over a form someone is filling in. */
const QUIET = [/^\/checkout/, /^\/profile\/store/, /^\/verify-otp/, /^\/login/];

export function effectsEnabled(): boolean {
  try {
    return localStorage.getItem(EFFECTS_KEY) !== "off";
  } catch {
    return true;
  }
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(EFFECTS_EVENT, onChange);
  window.addEventListener("storage", onChange); // switched in another tab
  return () => {
    window.removeEventListener(EFFECTS_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** The footer switch's state, shared by the switch and the effect (server render: on). */
export function useEffectsEnabled(): boolean {
  return useSyncExternalStore(subscribe, effectsEnabled, () => true);
}

type Particle = { x: number; y: number; size: number; vy: number; vx: number; phase: number; sway: number; rot: number; spin: number; sprite: number; alpha: number };

const PALETTES: Record<Season, string[]> = {
  winter: [],
  spring: ["#f9c6d3", "#f6a9bf", "#fbd9e3", "#f3b4c9", "#ffe3ec"],
  summer: ["#4caf50", "#66bb6a", "#2e7d32", "#81c784", "#43a047"],
  autumn: ["#f2b632", "#e8902a", "#d9a420", "#c96f1c", "#f4c84a"],
};

/** One pre-rendered bitmap per look: drawing a bitmap per frame is far cheaper than paths with shadows. */
function makeSprites(season: Season, dark: boolean, dpr: number): HTMLCanvasElement[] {
  const sprites: HTMLCanvasElement[] = [];
  const canvas = (size: number) => {
    const c = document.createElement("canvas");
    c.width = c.height = Math.ceil(size * dpr);
    const ctx = c.getContext("2d")!;
    ctx.scale(dpr, dpr);
    return [c, ctx] as const;
  };
  if (season === "winter") {
    // snowflake crystals (six arms with side branches), four sizes; not plain dots
    for (const [r, style] of [[6, 0], [7.5, 1], [9.5, 0], [12, 1]] as const) {
      const s = r * 2 + 6;
      const [c, ctx] = canvas(s);
      ctx.translate(s / 2, s / 2);
      const arms = () => {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i;
          const cos = Math.cos(a);
          const sin = Math.sin(a);
          const at = (d: number, side: number, len: number) => {
            // a side branch leaving the arm at distance d, angled 50 degrees outwards
            const bx = cos * d;
            const by = sin * d;
            const b = a + side * 0.87;
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + Math.cos(b) * len, by + Math.sin(b) * len);
          };
          ctx.moveTo(0, 0);
          ctx.lineTo(cos * r, sin * r);
          if (style === 0) {
            at(r * 0.55, 1, r * 0.38);
            at(r * 0.55, -1, r * 0.38);
          } else {
            at(r * 0.4, 1, r * 0.3);
            at(r * 0.4, -1, r * 0.3);
            at(r * 0.72, 1, r * 0.22);
            at(r * 0.72, -1, r * 0.22);
          }
        }
        ctx.stroke();
      };
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (!dark) {
        // on a light page a white flake vanishes: a soft blue outline under the white keeps it crisp, never grey
        // on a light page: an ice-blue crystal with a white core -- a plain white flake disappears on the pale background
        ctx.strokeStyle = "rgba(37,99,235,0.42)";
        ctx.lineWidth = r > 8 ? 3.6 : 3.1;
        arms();
        ctx.strokeStyle = "#bfdbfe";
        ctx.lineWidth = r > 8 ? 2.3 : 2;
        arms();
      } else {
        ctx.shadowColor = "rgba(147,197,253,0.95)";
        ctx.shadowBlur = 5;
      }
      ctx.strokeStyle = dark ? "rgba(255,255,255,0.95)" : "#ffffff";
      ctx.lineWidth = r > 8 ? 1.6 : 1.3;
      arms();
      sprites.push(c);
    }
    return sprites;
  }
  for (const color of PALETTES[season]) {
    const s = 24;
    const [c, ctx] = canvas(s);
    ctx.translate(s / 2, s / 2);
    if (season === "spring") {
      // a blossom petal: rounded with a notch at the tip
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.bezierCurveTo(7, -7, 7, 5, 0, 8);
      ctx.bezierCurveTo(-7, 5, -7, -7, 0, -8);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.beginPath();
      ctx.ellipse(-1.5, -2, 1.6, 3.6, -0.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // a leaf with its midrib
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(8, -2, 0, 10);
      ctx.quadraticCurveTo(-8, -2, 0, -10);
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.18)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(0, 11);
      ctx.stroke();
    }
    sprites.push(c);
  }
  return sprites;
}

function pickSeason(): Season | null {
  try {
    const forced = new URLSearchParams(window.location.search).get("season");
    if (forced === "off") return null;
    if (forced && (SEASONS as readonly string[]).includes(forced)) return forced as Season;
  } catch {
    // no URL access -- fall back to the calendar
  }
  return seasonOf(tashkentDate().month);
}

/**
 * The season drifting gently down the storefront (snow, blossom petals, green or yellow leaves). Decoration only:
 * a fixed canvas under the header that ignores the pointer, a handful of particles, paused in a hidden tab, calmer
 * (half the flakes, half the speed) with "reduce motion", off on checkout and staff screens and when the shopper
 * switches it off in the footer.
 */
export default function SeasonalEffects() {
  const ref = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname() ?? "/";
  const on = useEffectsEnabled();

  const path = pathname.replace(/^\/(ru|en|oz)(?=\/|$)/, "") || "/";
  const quiet = QUIET.some((re) => re.test(path));

  useEffect(() => {
    if (!on || quiet) return;
    // "Reduce motion" (iOS) / "Remove animations" (Android battery saver) is on in many phones: a calm version then --
    // half the flakes, half the speed -- instead of nothing; the footer switch turns it off completely
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pace = calm ? 0.45 : 1;
    const season = pickSeason();
    const canvas = ref.current;
    if (!season || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let dark = document.documentElement.classList.contains("dark");
    let sprites = makeSprites(season, dark, dpr);
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    const snow = season === "winter";

    const spawn = (top: boolean): Particle => {
      const sprite = Math.floor(Math.random() * sprites.length);
      const phone = width < 640;
      const size = snow ? (phone ? 1.1 : 1) : (0.65 + Math.random() * 0.55) * (phone ? 1.1 : 1);
      return {
        x: Math.random() * width,
        y: top ? -30 - Math.random() * 60 : Math.random() * height,
        size,
        // a flake's speed follows its size (near = big = faster) -- reads as depth
        vy: (snow ? 18 + sprite * 10 + Math.random() * 10 : 22 + Math.random() * 22) * pace,
        vx: snow ? -4 + Math.random() * 8 : -10 + Math.random() * 20,
        phase: Math.random() * Math.PI * 2,
        sway: snow ? 8 + Math.random() * 14 : 18 + Math.random() * 26,
        rot: Math.random() * Math.PI * 2,
        spin: (snow ? 0.15 + Math.random() * 0.35 : 0.6 + Math.random() * 1.2) * pace * (Math.random() < 0.5 ? -1 : 1),
        sprite,
        alpha: snow ? 0.78 + sprite * 0.07 : 0.85 + Math.random() * 0.15,
      };
    };

    const resize = () => {
      // phones fire resize while scrolling (the address bar hides / shows): rebuild only on a real size change
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w === width && h <= height) return; // the bar came back: the taller canvas still covers the screen
      width = w;
      height = h;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const area = width * height;
      // few enough to stay out of the way: ~25 flakes on a phone, ~55 on a desktop; leaves 8–16
      const full = snow ? Math.round(Math.min(55, Math.max(24, area / 16000))) : Math.round(Math.min(16, Math.max(8, area / 90000)));
      const target = Math.max(snow ? 14 : 6, Math.round(full * (calm ? 0.6 : 1)));
      particles = particles.slice(0, target);
      while (particles.length < target) particles.push(spawn(false));
    };
    resize();

    const observer = new MutationObserver(() => {
      const now = document.documentElement.classList.contains("dark");
      if (now !== dark) {
        dark = now;
        sprites = makeSprites(season, dark, dpr);
      }
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    let raf = 0;
    let last = performance.now();
    let fade = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); // a background-tab return never teleports the particles
      last = now;
      fade = Math.min(1, fade + dt / 1.5);
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.phase += dt * (snow ? 0.9 : 1.4) * pace;
        p.y += p.vy * dt;
        p.x += (p.vx + Math.sin(p.phase) * p.sway) * dt;
        p.rot += p.spin * dt;
        if (p.y > height + 30 || p.x < -40 || p.x > width + 40) Object.assign(p, spawn(true));
        const img = sprites[p.sprite % sprites.length];
        const w = (img.width / dpr) * p.size;
        const h = (img.height / dpr) * p.size;
        ctx.globalAlpha = p.alpha * fade;
        if (snow) {
          // a flake turns slowly as it falls
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.drawImage(img, -w / 2, -h / 2, w, h);
          ctx.restore();
        } else {
          // tumbling: the leaf turns and its width breathes as it flips over
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(0.35 + Math.abs(Math.cos(p.phase * 0.8)) * 0.65, 1);
          ctx.drawImage(img, -w / 2, -h / 2, w, h);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(raf) : start());
    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      ctx.clearRect(0, 0, width, height);
    };
  }, [on, quiet]);

  if (!on || quiet) return null;
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-30" />;
}
