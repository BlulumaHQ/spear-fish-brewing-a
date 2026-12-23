import { useEffect, useRef } from "react";
import { CHEVRONS } from "@/lib/logo-paths";

/**
 * Hero slide 1 — "the lagering tank". Spearfish brews in South Dakota's first horizontal lagering
 * tanks, so the hero is one: a stainless tank lying on its side, filled with lager.
 * The cursor tips the beer toward it and stirs the surface (a 1D spring wave); bubbles stream
 * up from under the cursor; a click drops a burst. The client's chevron mark is etched on the
 * end plate. Phones get a slow virtual hand; reduced motion draws one still frame.
 */
export function Tank({ paused = false, className = "" }: { paused?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(pointer: fine)").matches;
    const marks = CHEVRONS.map((d) => new Path2D(d));
    let W = 0, H = 0, dpr = 1;
    const N = 90;
    const hgt = new Float32Array(N), vel = new Float32Array(N);
    type B = { x: number; y: number; r: number; v: number; w: number };
    let bubbles: B[] = [];
    const ptr = { x: -1, y: -1, on: false, px: -1 };
    let tilt = 0;
    let t0 = performance.now();

    const geo = () => {
      const narrow = W < 768;
      const tw = narrow ? W * 0.9 : Math.min(W * 0.64, 1000);
      const th = narrow ? Math.min(H * 0.27, tw * 0.42) : Math.min(H * 0.5, tw * 0.4);
      const x = narrow ? (W - tw) / 2 : W - tw - Math.max(40, W * 0.06);
      const y = narrow ? H * 0.05 : H * 0.17;
      return { x, y, w: tw, h: th, r: th / 2 };
    };

    const resize = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const capsule = (g: ReturnType<typeof geo>) => {
      const p = new Path2D();
      p.moveTo(g.x + g.r, g.y);
      p.lineTo(g.x + g.w - g.r, g.y);
      p.arc(g.x + g.w - g.r, g.y + g.r, g.r, -Math.PI / 2, Math.PI / 2);
      p.lineTo(g.x + g.r, g.y + g.h);
      p.arc(g.x + g.r, g.y + g.r, g.r, Math.PI / 2, (3 * Math.PI) / 2);
      p.closePath();
      return p;
    };

    const spawn = (x: number, g: ReturnType<typeof geo>, n = 1, big = false) => {
      for (let i = 0; i < n; i++)
        bubbles.push({ x: x + (Math.random() - 0.5) * (big ? 60 : 18), y: g.y + g.h - 6 - Math.random() * (big ? g.h * 0.3 : 4), r: (big ? 2 : 1) + Math.random() * (big ? 4 : 2.6), v: 0.6 + Math.random() * 1.1, w: Math.random() * 6.28 });
    };

    const draw = (now: number) => {
      const t = (now - t0) / 1000;
      const g = geo();
      ctx.clearRect(0, 0, W, H);

      // steel floor line + faint panel seams
      ctx.strokeStyle = "rgba(185,196,192,.07)"; ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 96) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); ctx.stroke(); }
      ctx.strokeStyle = "rgba(185,196,192,.22)";
      ctx.beginPath(); ctx.moveTo(0, g.y + g.h + g.h * 0.32); ctx.lineTo(W, g.y + g.h + g.h * 0.32); ctx.stroke();

      // legs
      ctx.fillStyle = "#2A3934";
      for (const f of [0.18, 0.5, 0.82]) {
        const lx = g.x + g.w * f;
        ctx.fillRect(lx - 7, g.y + g.h - 4, 14, g.h * 0.32 + 4);
        ctx.fillRect(lx - 22, g.y + g.h + g.h * 0.3, 44, 5);
      }

      // pointer → target tilt and stirring
      let tx = ptr.x, ty = ptr.y, active = ptr.on;
      if (!fine && !reduce) { tx = g.x + g.w * (0.5 + 0.42 * Math.sin(t * 0.45)); ty = g.y + g.h * 0.6; active = true; }
      const targetTilt = active ? ((tx - (g.x + g.w / 2)) / (g.w / 2)) * 0.11 : Math.sin(t * 0.7) * 0.02;
      tilt += (Math.max(-0.13, Math.min(0.13, targetTilt)) - tilt) * 0.04;

      if (!reduce) {
        // spring wave
        for (let i = 0; i < N; i++) { vel[i] += -hgt[i]! * 0.02; vel[i] *= 0.985; }
        for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) {
          const l = hgt[i - 1] ?? hgt[i]!, r = hgt[i + 1] ?? hgt[i]!;
          vel[i] += (l + r - 2 * hgt[i]!) * 0.09;
        }
        for (let i = 0; i < N; i++) hgt[i] += vel[i]!;
        if (active && tx > g.x && tx < g.x + g.w) {
          const i = Math.round(((tx - g.x) / g.w) * (N - 1));
          const dx = ptr.px < 0 ? 0 : tx - ptr.px;
          if (Math.abs(dx) > 0.5 && i >= 0 && i < N) vel[i] += Math.max(-3, Math.min(3, dx * 0.08));
          if (Math.random() < 0.6) spawn(tx, g, 1);
        }
        ptr.px = tx;
        if (Math.random() < 0.18) spawn(g.x + g.r * 0.6 + Math.random() * (g.w - g.r * 1.2), g, 1);
      }

      const level = g.y + g.h * 0.36;
      const surf = (x: number) => {
        const f = (x - g.x) / g.w;
        const i = Math.max(0, Math.min(N - 1, Math.round(f * (N - 1))));
        return level + (f - 0.5) * g.w * tilt * -1 + hgt[i]! * 1.6 + Math.sin(f * 9 + t * 1.6) * 1.6;
      };

      const shell = capsule(g);
      // tank body (inside)
      ctx.save();
      ctx.clip(shell);
      const inside = ctx.createLinearGradient(0, g.y, 0, g.y + g.h);
      inside.addColorStop(0, "#1E2A27"); inside.addColorStop(1, "#16201D");
      ctx.fillStyle = inside; ctx.fillRect(g.x, g.y, g.w, g.h);
      // lager
      const beer = new Path2D();
      beer.moveTo(g.x - 2, g.y + g.h + 2);
      for (let x = g.x - 2; x <= g.x + g.w + 2; x += 6) beer.lineTo(x, surf(x));
      beer.lineTo(g.x + g.w + 2, g.y + g.h + 2); beer.closePath();
      const lg = ctx.createLinearGradient(0, level - 20, 0, g.y + g.h);
      lg.addColorStop(0, "#F6C64F"); lg.addColorStop(0.45, "#E7A62A"); lg.addColorStop(1, "#A9640F");
      ctx.fillStyle = lg; ctx.fill(beer);
      // foam band
      ctx.beginPath();
      for (let x = g.x - 2; x <= g.x + g.w + 2; x += 6) { const y = surf(x); if (x === g.x - 2) ctx.moveTo(x, y - 7); else ctx.lineTo(x, y - 7 + Math.sin(x * 0.21 + t * 2) * 1.6); }
      for (let x = g.x + g.w + 2; x >= g.x - 2; x -= 6) ctx.lineTo(x, surf(x) + 4);
      ctx.closePath(); ctx.fillStyle = "rgba(250,243,222,.92)"; ctx.fill();
      // bubbles
      ctx.fillStyle = "rgba(255,240,196,.55)"; ctx.strokeStyle = "rgba(255,250,232,.7)"; ctx.lineWidth = 1;
      bubbles = bubbles.filter((b) => {
        if (!reduce) { b.y -= b.v; b.w += 0.08; b.x += Math.sin(b.w) * 0.35; }
        const top = surf(b.x) + 4;
        if (b.y < top) return false;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.283); ctx.fill(); ctx.stroke();
        return true;
      });
      if (bubbles.length > 420) bubbles.splice(0, bubbles.length - 420);
      // glass sight tube highlight
      ctx.restore();

      // steel shell: outline, bands, highlight
      ctx.lineWidth = 3; ctx.strokeStyle = "#B9C4C0"; ctx.stroke(shell);
      ctx.lineWidth = 1.2; ctx.strokeStyle = "rgba(185,196,192,.45)";
      for (const f of [0.26, 0.74]) { ctx.beginPath(); ctx.moveTo(g.x + g.w * f, g.y); ctx.lineTo(g.x + g.w * f, g.y + g.h); ctx.stroke(); }
      const hl = ctx.createLinearGradient(0, g.y, 0, g.y + g.h * 0.25);
      hl.addColorStop(0, "rgba(255,255,255,.16)"); hl.addColorStop(1, "rgba(255,255,255,0)");
      ctx.save(); ctx.clip(shell); ctx.fillStyle = hl; ctx.fillRect(g.x, g.y, g.w, g.h * 0.25); ctx.restore();

      // end plate with the client's mark etched in
      const ex = g.x + g.w - g.r * 0.62, ey = g.y + g.r;
      ctx.beginPath(); ctx.ellipse(ex, ey, g.r * 0.42, g.r * 0.78, 0, 0, 6.283);
      ctx.fillStyle = "rgba(18,26,24,.72)"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "#C1A260"; ctx.stroke();
      ctx.save();
      const s = (g.r * 1.05) / 178;
      ctx.translate(ex - 226 * s, ey - 93 * s);
      ctx.scale(s, s);
      ctx.fillStyle = "#C1A260";
      for (const m of marks) ctx.fill(m, "evenodd");
      ctx.restore();

      // manway + valve on top
      ctx.beginPath(); ctx.arc(g.x + g.w * 0.62, g.y, 14, Math.PI, 0); ctx.lineWidth = 3; ctx.strokeStyle = "#B9C4C0"; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(g.x + g.r * 0.4, g.y + g.h * 0.86); ctx.lineTo(g.x - 26, g.y + g.h * 0.86); ctx.lineTo(g.x - 26, g.y + g.h * 1.18); ctx.stroke();
    };

    let raf = 0;
    const loop = (now: number) => {
      if (!pausedRef.current && !document.hidden) draw(now);
      raf = requestAnimationFrame(loop);
    };
    resize();
    // pre-settle a few bubbles
    if (reduce) { const g = geo(); for (let i = 0; i < 60; i++) { spawn(g.x + g.r + Math.random() * (g.w - 2 * g.r), g); bubbles[bubbles.length - 1]!.y -= Math.random() * g.h * 0.5; } draw(performance.now()); }
    else raf = requestAnimationFrame(loop);

    const host = cv.parentElement!;
    const move = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true; };
    const leave = () => { ptr.on = false; ptr.px = -1; };
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("a,button")) return;
      const r = cv.getBoundingClientRect(); const g = geo();
      const x = e.clientX - r.left;
      if (x > g.x && x < g.x + g.w) {
        spawn(x, g, 46, true);
        const i = Math.round(((x - g.x) / g.w) * (N - 1));
        for (let k = -4; k <= 4; k++) if (vel[i + k] !== undefined) vel[i + k] -= 4 * (1 - Math.abs(k) / 5);
      }
    };
    const ro = new ResizeObserver(() => { resize(); if (reduce) draw(performance.now()); });
    ro.observe(cv);
    if (!reduce) { host.addEventListener("pointermove", move); host.addEventListener("pointerleave", leave); host.addEventListener("pointerdown", down); }
    return () => { cancelAnimationFrame(raf); ro.disconnect(); host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", leave); host.removeEventListener("pointerdown", down); };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
