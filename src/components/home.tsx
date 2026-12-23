import { useEffect, useRef, useState, type ReactNode } from "react";
import { Hero } from "@/components/hero";
import { FakeLink } from "@/components/fake-link";
import { Mark } from "@/components/logo";
import { Magnetic, Tilt } from "@/components/parts/motion";
import { useOpen } from "@/components/site-chrome";
import { AWARDS, AWARD_ARCHIVE_COUNT, BEERS, FACTS, HOURS, MENU, type Beer } from "@/lib/facts";
import { useContact } from "@/lib/use-contact";

/** Adds .in to every .rv element as it scrolls into view. */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".rv");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}

/** Connected geometry: one brewhouse pipe runs down the left edge through the middle sections; it fills with lager as you scroll. */
function PipeRun({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    const el = box.current!;
    const f = () => {
      const r = el.getBoundingClientRect();
      setP(Math.max(0, Math.min(1, (innerHeight * 0.6 - r.top) / r.height)));
    };
    f();
    addEventListener("scroll", f, { passive: true });
    addEventListener("resize", f);
    return () => { removeEventListener("scroll", f); removeEventListener("resize", f); };
  }, []);
  return (
    <div ref={box} className="relative">
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 z-[2] hidden w-[10px] xl:block" style={{ left: "max(12px, calc(50% - 700px))" }}>
        <div className="absolute inset-0 rounded-full bg-steel2 shadow-[inset_0_0_0_1.5px_rgba(18,26,24,.18)]" />
        <div className="absolute inset-x-[2px] top-0 rounded-full bg-lager" style={{ height: `${p * 100}%` }} />
      </div>
      {children}
    </div>
  );
}

function Valve({ dark = false }: { dark?: boolean }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute top-0 z-[3] hidden h-[26px] w-[26px] -translate-x-[8px] -translate-y-1/2 rounded-full border-[3px] xl:block" style={{ left: "max(12px, calc(50% - 700px))", background: dark ? "#121A18" : "#E8ECEB", borderColor: "#EDB232" }} />
  );
}

/* ── Ticket strip: open now, hours, address ─────────────────────────── */
function TicketStrip() {
  const st = useOpen();
  return (
    <section className="chev-pattern-light relative border-b border-ink/10 bg-paper">
      <div className="wrap grid gap-5 py-6 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-10 md:py-7">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-[26px] font-semibold uppercase leading-none" aria-live="polite">
          <span className={`h-3 w-3 shrink-0 rounded-full ${st?.open ? "bg-lager shadow-[0_0_0_5px_rgba(237,178,50,.25)]" : "bg-quiet/50"}`} />
          {st ? (st.open ? "Taps are open" : "Taps are closed") : "Open daily"}
          <span className="text-[16px] font-normal normal-case tracking-normal text-quiet md:text-[17px]">{st?.label ?? ""}</span>
        </p>
        <ul className="tnum flex flex-wrap gap-x-8 gap-y-1 text-[16px]">
          {HOURS.map((h) => <li key={h.days}><span className="text-quiet">{h.days}</span> <strong className="font-semibold">{h.open} – {h.close}</strong></li>)}
          <li><a href={FACTS.mapUrl} target="_blank" rel="noopener" className="ulink">{FACTS.street}, {FACTS.city}</a></li>
        </ul>
        <a href={FACTS.phoneHref} className="btn btn-ink !min-h-[48px] justify-self-start">{FACTS.phone}</a>
      </div>
    </section>
  );
}

/* ── On tap: every beer is a sight glass filled to its strength ─────── */
function SightGlass({ b, i }: { b: Beer; i: number }) {
  const [open, setOpen] = useState(false);
  const fill = b.abv === 0 ? 0.04 : Math.min(1, 0.18 + b.abv / 18);
  return (
    <li className="rv group border-b border-ink/12" style={{ transitionDelay: `${(i % 3) * 40}ms` }}>
      <button className="grid w-full grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 py-5 text-left md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_auto] md:py-6" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span>
          <span className="block font-display text-[28px] font-semibold uppercase leading-none md:text-[34px]">{b.name}</span>
          <span className="mt-1.5 block text-[16px] text-quiet">{b.style}</span>
        </span>
        <span className="col-span-2 row-start-2 md:col-span-1 md:row-start-auto">
          <span className="relative block h-[18px] overflow-hidden rounded-full border-[1.5px] border-ink/25 bg-steel">
            <span className="sg-fill absolute inset-y-0 left-0 rounded-full" style={{ width: `${fill * 100}%`, background: b.color, boxShadow: "inset -6px 0 0 rgba(255,250,232,.55)" }} />
          </span>
        </span>
        <span className="tnum text-right">
          <span className="block font-display text-[26px] font-semibold leading-none">{b.abv}%</span>
          <span className="text-[14px] text-quiet">ABV</span>
        </span>
      </button>
      <div className={`grid transition-[grid-template-rows] duration-300 md:group-hover:grid-rows-[1fr] ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <p className="max-w-[70ch] pb-5 text-[16px] text-quiet">{b.note}{b.award && <strong className="ml-2 font-semibold text-lager-d">{b.award}</strong>}</p>
        </div>
      </div>
    </li>
  );
}

function OnTap() {
  return (
    <section id="on-tap" className="relative scroll-mt-24 bg-steel py-20 md:py-28">
      <Valve />
      <div className="wrap grid gap-12 lg:grid-cols-[0.8fr_1.6fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="label text-lager-d">On tap · {FACTS.taps} rotating taps</p>
          <h2 className="mt-3 text-[54px] md:text-[80px]">Clean lagers. <span className="text-lager-d">Loud IPAs.</span></h2>
          <p className="mt-5 max-w-[42ch] text-[17px] text-quiet">A rotating selection of sixteen modern and classic American craft beers, for light-lager drinkers and hop-heads alike. Each glass below is filled to its strength. Tap one for tasting notes.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Magnetic><FakeLink href="/beers" className="btn btn-ink">See the full tap list</FakeLink></Magnetic>
          </div>
        </div>
        <ul className="border-t border-ink/12">{BEERS.map((b, i) => <SightGlass key={b.name} b={b} i={i} />)}</ul>
      </div>
    </section>
  );
}

/* ── The cellar: horizontal tanks, reverse osmosis, the brewmaster ───── */
function Cellar() {
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const f = () => {
      const el = img.current; if (!el) return;
      const r = el.parentElement!.getBoundingClientRect();
      el.style.transform = `translateY(${Math.max(-24, Math.min(24, (r.top + r.height / 2 - innerHeight / 2) * -0.06))}px) scale(1.12)`;
    };
    f(); addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  return (
    <section className="relative overflow-hidden bg-ink py-20 text-paper md:py-28">
      <Valve dark />
      <Mark mono="#1E2A27" className="pointer-events-none absolute -right-[6%] top-1/2 h-[120%] w-auto -translate-y-1/2" />
      <div className="wrap relative grid items-center gap-12 lg:grid-cols-[1fr_1fr]">
        <div className="rv relative aspect-[4/3] overflow-hidden">
          <img ref={img} src="/images/brewhouse-tanks-illustrative.webp" alt="Stainless brewing tanks with copper piping (illustrative photo)" className="h-full w-full object-cover" loading="lazy" draggable={false} />
          <span className="absolute left-3 top-3 bg-ink/80 px-3 py-1 text-[13px] text-mist">Illustrative photo</span>
        </div>
        <div>
          <p className="label text-tan">The cellar</p>
          <h2 className="mt-3 text-[50px] md:text-[76px]">Lagered <span className="text-lager">on their side.</span></h2>
          <p className="mt-5 max-w-[52ch] text-[17px] text-mist">{FACTS.vision}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              ["South Dakota's first", "Horizontal lagering tanks, for clean lagers like Copper Midge, Aggressive Goat and Venner Beer."],
              ["Three-stage", "Reverse osmosis water filtration before a drop of beer is brewed."],
            ].map(([k, v]) => (
              <Tilt key={k} max={6}>
                <div className="h-full border border-mist/20 bg-ink2 p-5">
                  <p className="font-display text-[24px] font-semibold uppercase leading-tight text-lager">{k}</p>
                  <p className="mt-2 text-[16px] text-mist">{v}</p>
                </div>
              </Tilt>
            ))}
          </div>
          <div className="mt-8 border-l-[3px] border-tan pl-5">
            <p className="label text-tan">Brewmaster · {FACTS.brewmaster.name}</p>
            <p className="mt-2 max-w-[56ch] text-[16px] text-mist">{FACTS.brewmaster.line}</p>
          </div>
          <FakeLink href="/about" className="btn btn-ghost mt-8">Read our story</FakeLink>
        </div>
      </div>
    </section>
  );
}

/* ── Medals ──────────────────────────────────────────────────────────── */
function Count({ n }: { n: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(n);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setV(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      const s = performance.now();
      const tick = (now: number) => { const t = Math.min(1, (now - s) / 1400); setV(Math.round(n * (1 - (1 - t) ** 3))); if (t < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, [n]);
  return <span ref={ref} className="tnum">{v}</span>;
}

const MEDAL = { gold: "#EDB232", silver: "#C9D1CE", bronze: "#B8743A", top: "#C1A260" } as const;

function Medals() {
  return (
    <section className="relative bg-paper py-20 md:py-28">
      <Valve />
      <div className="wrap">
        <div className="grid gap-10 lg:grid-cols-[auto_1fr] lg:items-end">
          <p className="font-display text-[150px] font-semibold leading-[0.8] text-ink md:text-[220px]"><Count n={AWARD_ARCHIVE_COUNT} /></p>
          <div className="lg:pb-4">
            <p className="label text-lager-d">Award archive</p>
            <h2 className="mt-3 max-w-[16ch] text-[46px] md:text-[64px]">Medals and honours from <span className="text-lager-d">the biggest beer competitions.</span></h2>
            <p className="mt-4 max-w-[54ch] text-[17px] text-quiet">Great American Beer Festival, World Beer Cup, US Beer Open, the North American Brewers Association and the International Beer Awards. A few of them:</p>
          </div>
        </div>
        <ul className="mt-12 grid gap-px overflow-hidden border border-ink/12 bg-ink/12 sm:grid-cols-2 lg:grid-cols-4">
          {AWARDS.map((a, i) => (
            <li key={i} className={`rv flex gap-4 p-5 md:p-6 ${a.medal === "top" ? "bg-ink text-paper sm:col-span-2 lg:col-span-4" : "bg-paper"}`} style={{ transitionDelay: `${(i % 3) * 70}ms` }}>
              <span className="mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full" style={{ background: MEDAL[a.medal] }} aria-hidden="true">
                <Mark mono={a.medal === "top" ? "#121A18" : "#121A18"} className="h-6 w-auto opacity-80" />
              </span>
              <span>
                <span className={`block font-display text-[22px] font-semibold uppercase leading-tight ${a.medal === "top" ? "text-lager" : ""}`}>{a.beer}</span>
                <span className={`mt-1 block text-[16px] ${a.medal === "top" ? "text-mist" : "text-quiet"}`}>{a.award}</span>
              </span>
            </li>
          ))}
        </ul>
        <FakeLink href="/about" className="ulink mt-8 inline-block text-[17px]">The full award archive</FakeLink>
      </div>
    </section>
  );
}

/* ── SBC Kitchen ─────────────────────────────────────────────────────── */
function Kitchen() {
  return (
    <section className="relative bg-steel py-20 md:py-28">
      <Valve />
      <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="label text-lager-d">{FACTS.kitchen.title} · now open</p>
          <h2 className="mt-3 text-[54px] md:text-[80px]">Built for <span className="text-lager-d">sharing.</span></h2>
          <p className="mt-5 max-w-[44ch] text-[17px] text-quiet">{FACTS.kitchen.line}. {FACTS.kitchen.body} {FACTS.seating}.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Magnetic><FakeLink href="/menu" className="btn btn-ink">Full menu</FakeLink></Magnetic>
            <a href={FACTS.phoneHref} className="btn btn-ghost-dark">Call to order</a>
          </div>
        </div>
        <ul className="grid gap-x-10 sm:grid-cols-2">
          {MENU.map((m, i) => (
            <li key={m.name} className="rv flex gap-4 border-t border-ink/15 py-5" style={{ transitionDelay: `${(i % 2) * 80}ms` }}>
              <Mark className="mt-1 h-7 w-auto shrink-0" />
              <span className="flex-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-display text-[24px] font-semibold uppercase leading-tight">{m.name}</span>
                  <span className="tnum shrink-0 font-display text-[22px] font-semibold text-lager-d">{m.price}</span>
                </span>
                <span className="mt-1 block text-[16px] text-quiet">{m.note}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ── Visit + form ────────────────────────────────────────────────────── */
function Visit() {
  const { state, send } = useContact();
  return (
    <section id="visit" className="relative scroll-mt-24 bg-ink2 py-20 text-paper md:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-[1fr_1fr]">
        <div>
          <p className="label text-tan">Visit</p>
          <h2 className="mt-3 text-[54px] md:text-[80px]">741 N Main, <span className="text-lager">Spearfish.</span></h2>
          <dl className="mt-8 grid gap-6 text-[17px] sm:grid-cols-2">
            <div><dt className="label text-tan">Address</dt><dd className="mt-2"><a href={FACTS.mapUrl} target="_blank" rel="noopener" className="ulink">{FACTS.street}<br />{FACTS.city}</a></dd></div>
            <div><dt className="label text-tan">Hours</dt><dd className="tnum mt-2">{HOURS.map((h) => <span key={h.days} className="block">{h.days}: {h.open} – {h.close}</span>)}</dd></div>
            <div><dt className="label text-tan">Phone</dt><dd className="mt-2"><a href={FACTS.phoneHref} className="ulink">{FACTS.phone}</a></dd></div>
            <div><dt className="label text-tan">Email</dt><dd className="mt-2 break-all"><a href={`mailto:${FACTS.email}`} className="ulink">{FACTS.email}</a></dd></div>
          </dl>
          <p className="mt-8 text-[16px] text-mist">{FACTS.seating}. Chinook Water, our 0% hop water, is available to any age.</p>
        </div>
        <form
          className="grid gap-4 self-start border border-mist/20 bg-ink p-6 md:p-8"
          onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); send(Object.fromEntries(f)); }}
        >
          <p className="font-display text-[30px] font-semibold uppercase leading-none">Ask us anything</p>
          <p className="text-[16px] text-mist">Groups, events, a beer you're looking for. We'll write back.</p>
          {[["name", "Name", "text", true], ["email", "Email", "email", true], ["phone", "Phone (optional)", "tel", false]].map(([n, l, t, r]) => (
            <label key={n as string} className="grid gap-1.5 text-[15px] text-mist">
              {l}
              <input name={n as string} type={t as string} required={r as boolean} className="h-12 border border-mist/30 bg-ink2 px-4 text-[17px] text-paper outline-none focus:border-lager" />
            </label>
          ))}
          <label className="grid gap-1.5 text-[15px] text-mist">
            Message
            <textarea name="message" required rows={4} className="border border-mist/30 bg-ink2 px-4 py-3 text-[17px] text-paper outline-none focus:border-lager" />
          </label>
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <button className="btn btn-lager mt-2 justify-self-start" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send message"}</button>
          <p aria-live="polite" className="text-[16px]">
            {state === "done" && <span className="text-lager">Thanks, your message is in. We'll be in touch.</span>}
            {state === "error" && <span className="text-[#FFB4A8]">That didn't send. Please call {FACTS.phone}.</span>}
          </p>
        </form>
      </div>
    </section>
  );
}

export function Home() {
  useReveal();
  return (
    <>
      <Hero />
      <TicketStrip />
      <PipeRun>
        <OnTap />
        <Cellar />
        <Medals />
        <Kitchen />
      </PipeRun>
      <Visit />
    </>
  );
}
