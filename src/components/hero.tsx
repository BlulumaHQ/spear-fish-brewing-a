import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Tank } from "@/components/tank";
import { FakeLink } from "@/components/fake-link";
import { Magnetic } from "@/components/parts/motion";
import { FACTS } from "@/lib/facts";

// Hero 工廠 v2 — L07 (floating card, bottom-left) · B custom "the lagering tank" (a horizontal
// lagering tank full of lager; cursor tips and stirs it, bubbles follow, click drops a burst;
// client's chevrons etched on the end plate) · R01.04.03 (shutters → diagonal wipe → circle iris)
// · T03.05.07.06 (masked lines, typewriter, scale in, decode) · C03 (dots with a fill line).
// Heights (品味總管 §1): phone max(440, min(560, 100svh−184)); tablet min(70svh, 640);
// laptop/desktop max(480, min(80svh, 750, 100svh−196)).
const HERO_H =
  "h-[max(480px,min(600px,calc(100svh-150px)))] md:h-[min(70svh,640px)] lg:h-[max(520px,min(80svh,750px,calc(100svh-196px)))]";

type Reveal = "none" | "shutters" | "diagonal" | "circle";
type Fx = "lines" | "type" | "scale" | "decode";
type Slide = {
  key: string; img?: string; alt?: string; tall?: boolean; tint?: string; reveal: Reveal; fx: Fx;
  eyebrow: string; title: string[]; accent?: string; body: string; ctas: ReactNode;
};

const SLIDES: Slide[] = [
  {
    key: "tank", reveal: "none", fx: "lines",
    eyebrow: "Downtown Spearfish, South Dakota",
    title: ["Black Hills", "craft beer"], accent: ".",
    body: "A modern brewery and taproom with sixteen rotating taps, lagers made in South Dakota's first horizontal lagering tanks, and a pub kitchen built for sharing.",
    ctas: (
      <>
        <Magnetic><a href="#on-tap" className="btn btn-lager">See what's on tap</a></Magnetic>
        <Magnetic><a href={FACTS.mapUrl} target="_blank" rel="noopener" className="btn btn-ghost">Get directions</a></Magnetic>
      </>
    ),
  },
  {
    key: "thiol", img: "/images/thiol-by-combat-hazy-ipa.webp", alt: "A pint of Thiol By Combat hazy IPA in a Spearfish Brewing Company glass", tall: true, tint: "#E2B94E", reveal: "shutters", fx: "type",
    eyebrow: "Hazy IPA · 6% ABV",
    title: ["Thiol By", "Combat"],
    body: "Thiolized yeast brings tropical fruit flavours and aromas to this hop-heavy beer. 2024 International Beer Awards Silver.",
    ctas: (
      <>
        <FakeLink href="/beers" className="btn btn-lager">All our beers</FakeLink>
        <a href="#on-tap" className="btn btn-ghost">What else is pouring</a>
      </>
    ),
  },
  {
    key: "bones", img: "/images/big-bird-bones-barrel-aged-stout.webp", alt: "Two 500ml bottles of Big Bird Bones barrel-aged imperial stout on the taproom bar", tall: true, tint: "#6B5A4A", reveal: "diagonal", fx: "scale",
    eyebrow: "Barrel-Aged Series · Batch #1 · 16.5% ABV",
    title: ["Big Bird", "Bones"],
    body: "Our Bird Bones Imperial Stout, aged six months in malted whiskey barrels, then blended. 500ml bottle $16, to-go only.",
    ctas: (
      <>
        <a href={FACTS.shopUrl} target="_blank" rel="noopener" className="btn btn-lager">Visit the shop</a>
        <a href={FACTS.phoneHref} className="btn btn-ghost">Call {FACTS.phone}</a>
      </>
    ),
  },
  {
    key: "bar", img: "/images/spearfish-pint-on-the-bar.webp", alt: "A Spearfish Brewing pint on the taproom bar", reveal: "circle", fx: "decode",
    eyebrow: "SBC Kitchen is open",
    title: ["Pull up", "a stool"], accent: ".",
    body: "Paninis, flatbreads, wings, nachos and more, built for sharing. Indoor and outdoor seating, and the whole menu is available to-go.",
    ctas: (
      <>
        <FakeLink href="/menu" className="btn btn-lager">View the menu</FakeLink>
        <a href="#visit" className="btn btn-ghost">Hours & directions</a>
      </>
    ),
  },
];

const ease = (t: number) => 1 - (1 - t) ** 3;

function runReveal(el: HTMLElement, kind: Reveal, done: () => void) {
  if (kind === "none") { el.style.clipPath = ""; done(); return; }
  const dur = 1050;
  const start = performance.now();
  const W = el.clientWidth, H = el.clientHeight;
  const tick = (now: number) => {
    const t = ease(Math.min(1, (now - start) / dur));
    if (kind === "circle") {
      el.style.clipPath = `circle(${t * 120}% at 22% 78%)`;
    } else if (kind === "diagonal") {
      const k = t * 2.2;
      el.style.clipPath = `polygon(0 0, ${k * 100}% 0, ${(k - 0.6) * 100}% 100%, 0 100%)`;
    } else {
      const N = 9, d: string[] = [];
      for (let i = 0; i < N; i++) {
        const x0 = (i / N) * W, w = W / N + 0.5;
        const local = Math.max(0, Math.min(1, t * 1.6 - (i % 2 ? 0.12 : 0) - i * 0.04));
        const h = local * H;
        d.push(i % 2 ? `M${x0} ${H - h} H${x0 + w} V${H} H${x0} Z` : `M${x0} 0 H${x0 + w} V${h} H${x0} Z`);
      }
      el.style.clipPath = `path("${d.join(" ")}")`;
    }
    if (t < 1) requestAnimationFrame(tick);
    else { el.style.clipPath = ""; done(); }
  };
  requestAnimationFrame(tick);
}

const GLYPHS = "ABCDEFGHJKLMNOPRSTUVWXYZ0123456789";
function runText(root: HTMLElement, fx: Fx, wait = 0) {
  const lines = root.querySelectorAll<HTMLElement>("[data-line]");
  const rest = root.querySelectorAll<HTMLElement>("[data-in]");
  const o = (d: number, dur = 800): KeyframeAnimationOptions => ({ duration: dur, delay: wait + d, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" });
  if (fx === "lines") lines.forEach((l, i) => l.animate([{ transform: "translateY(105%)" }, { transform: "none" }], o(80 + i * 120, 900)));
  else if (fx === "scale") lines.forEach((l, i) => l.animate([{ opacity: 0, transform: "scale(1.35)", filter: "blur(6px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], o(60 + i * 140, 800)));
  else if (fx === "type") {
    lines.forEach((l, i) => {
      const full = l.dataset.text ?? l.textContent ?? "";
      l.textContent = "";
      const start = performance.now() + wait + 120 + i * 420;
      const step = (now: number) => {
        const n = Math.max(0, Math.floor((now - start) / 45));
        l.textContent = full.slice(0, n) + (n < full.length ? "▌" : "");
        if (n < full.length) requestAnimationFrame(step); else l.textContent = full;
      };
      requestAnimationFrame(step);
    });
  } else {
    lines.forEach((l, i) => {
      const full = l.dataset.text ?? "";
      const start = performance.now() + wait + i * 160;
      const step = (now: number) => {
        const p = Math.min(1, Math.max(0, (now - start) / 700));
        const fixed = Math.floor(p * full.length);
        l.textContent = full.split("").map((c, k) => (k < fixed || c === " " ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");
        if (p < 1) requestAnimationFrame(step); else l.textContent = full;
      };
      requestAnimationFrame(step);
    });
  }
  rest.forEach((r, i) => r.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 600, delay: wait + 300 + i * 90, easing: "ease-out", fill: "both" }));
}

function Title({ s, as: As }: { s: Slide; as: "h1" | "h2" }) {
  return (
    <As className="hero-title text-paper">
      {s.title.map((t, i) => (
        <span key={i} className="block overflow-hidden pb-[0.04em]">
          <span data-line data-text={t} className="inline-block">{t}</span>{i === s.title.length - 1 && s.accent ? <span className="text-lager">{s.accent}</span> : null}
        </span>
      ))}
    </As>
  );
}

export function Hero() {
  const [cur, setCur] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [reduce, setReduce] = useState(false);
  const [hold, setHold] = useState(false);
  const [prog, setProg] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const media = useRef<(HTMLDivElement | null)[]>([]);
  const busy = useRef(false);
  const progRef = useRef(0);

  useEffect(() => { setReduce(matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);

  const go = useCallback((n: number) => {
    if (busy.current) return;
    const next = (n + SLIDES.length) % SLIDES.length;
    setCur((c) => { if (c === next) return c; setPrev(c); return next; });
  }, []);

  useEffect(() => {
    const el = refs.current[cur];
    const m = media.current[cur];
    if (!el) return;
    if (reduce) { setPrev(null); return; }
    busy.current = true;
    const s = SLIDES[cur]!;
    if (m && prev !== null) runReveal(m, s.reveal, () => { busy.current = false; setPrev(null); });
    else { busy.current = false; setPrev(null); }
    const wait = prev === null && document.documentElement.classList.contains("ld") ? 1900 : 0;
    runText(el, s.fx, wait);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, reduce]);

  useEffect(() => {
    if (reduce) return;
    const D = cur === 0 ? 11000 : 7000;
    let last = performance.now();
    let raf = 0;
    progRef.current = 0;
    const tick = (now: number) => {
      const dt = now - last; last = now;
      if (!document.hidden && !hold) progRef.current = Math.min(1, progRef.current + dt / D);
      setProg(progRef.current);
      if (progRef.current >= 1) { go(cur + 1); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cur, reduce, hold, go]);

  return (
    <section className="relative bg-ink" aria-roledescription="carousel" aria-label="Spearfish Brewing highlights">
      <div className={`relative overflow-hidden ${HERO_H}`}>
        {SLIDES.map((s, i) => (
          <div
            key={s.key}
            ref={(el) => { refs.current[i] = el; }}
            className={`hs ${i === cur ? "on" : i === prev ? "out" : ""}`}
            aria-hidden={i !== cur}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${SLIDES.length}`}
          >
            <div ref={(el) => { media.current[i] = el; }} className="absolute inset-0 bg-ink">
              {i === 0 && <Tank paused={i !== cur} className="absolute inset-0 h-full w-full" />}
              {s.img && !s.tall && (
                <>
                  <img src={s.img} alt={s.alt} className={`absolute inset-0 h-full w-full object-cover object-[70%_50%] ${i === cur && !reduce ? "hs-push" : ""}`} draggable={false} />
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(18,26,24,.9)_0%,rgba(18,26,24,.55)_45%,rgba(18,26,24,.05)_80%)] max-md:bg-[linear-gradient(0deg,rgba(18,26,24,.95)_0%,rgba(18,26,24,.75)_55%,rgba(18,26,24,.15)_100%)]" />
                </>
              )}
              {s.img && s.tall && (
                <>
                  <div className="absolute inset-0 opacity-[.16]" style={{ background: `radial-gradient(70% 90% at 80% 40%, ${s.tint}, transparent 70%)` }} />
                  <div className="tank-seams absolute inset-0" />
                  <div className="absolute bottom-0 right-0 top-0 w-full md:w-[46%] lg:right-[6%] lg:w-[34%]">
                    <img src={s.img} alt={s.alt} className={`h-full w-full object-cover ${i === cur && !reduce ? "hs-push" : ""}`} draggable={false} />
                    <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(18,26,24,.95)_0%,rgba(18,26,24,.55)_45%,rgba(18,26,24,0)_75%)] md:bg-[linear-gradient(90deg,rgba(18,26,24,.85)_0%,rgba(18,26,24,0)_40%)]" />
                  </div>
                </>
              )}
            </div>

            {/* L07: the floating card */}
            <div className="hs-text wrap pointer-events-none relative flex h-full items-end pb-[86px] md:pb-[88px]">
              <div
                className="pointer-events-auto relative w-full max-w-[600px] border-t-[3px] border-lager bg-ink/88 p-4 shadow-[0_30px_60px_-20px_rgba(0,0,0,.6)] backdrop-blur-sm md:p-8"
                onPointerEnter={() => setHold(true)}
                onPointerLeave={() => setHold(false)}
              >
                <p data-in className="label text-tan">{s.eyebrow}</p>
                <div className="mt-2"><Title s={s} as={i === 0 ? "h1" : "h2"} /></div>
                <p data-in className="mt-3 max-w-[48ch] text-[16px] leading-[1.6] text-mist md:text-[17px] max-md:line-clamp-2 [@media(max-height:760px)]:line-clamp-2">{s.body}</p>
                <div data-in className="hero-ctas mt-5 flex flex-wrap gap-3">{s.ctas}</div>
              </div>
            </div>
          </div>
        ))}

        {i0Hint(cur)}

        {/* C03: dots, the active one fills like a sight glass */}
        <div className="absolute bottom-4 right-3 z-10 flex items-center md:bottom-7 md:right-8" role="tablist" aria-label="Choose slide">
          {SLIDES.map((s, i) => (
            <button key={s.key} role="tab" aria-selected={i === cur} aria-label={`Slide ${i + 1}: ${s.title.join(" ")}`} className="grid h-11 w-11 place-items-center" onClick={() => go(i)}>
              <span className={`relative block h-[12px] overflow-hidden rounded-full border-[1.5px] transition-all duration-300 ${i === cur ? "w-9 border-lager" : "w-[12px] border-mist/70"}`}>
                {i === cur && <span className="absolute inset-y-0 left-0 bg-lager" style={{ width: `${(reduce ? 1 : prog) * 100}%` }} />}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function i0Hint(cur: number) {
  return (
    <p className={`pointer-events-none absolute right-4 top-4 z-[3] hidden max-w-[240px] text-right text-[14px] leading-snug text-mist transition-opacity duration-500 md:block lg:right-10 lg:top-7 ${cur === 0 ? "opacity-100" : "opacity-0"}`} aria-hidden="true">
      South Dakota's first horizontal lagering tanks.<br />Move over the tank to stir it, click to pour.
    </p>
  );
}
