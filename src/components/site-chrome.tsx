import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PREVIEW_MODE } from "@/lib/site";
import { PREVIEW_OWNER } from "@/lib/preview";
import { FACTS, HOURS, HOURS_BY_DAY, NAV, openState } from "@/lib/facts";
import { CHEVRONS, LETTERS, MARK_VIEWBOX, WORD_VIEWBOX } from "@/lib/logo-paths";
import { FakeLink } from "@/components/fake-link";
import { Logo } from "@/components/logo";

/** Live open/closed line in Spearfish time (renders after hydration so server and client agree). */
export function useOpen() {
  const [st, setSt] = useState<ReturnType<typeof openState> | null>(null);
  useEffect(() => {
    const f = () => setSt(openState());
    f();
    const id = setInterval(f, 60_000);
    return () => clearInterval(id);
  }, []);
  return st;
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const st = useOpen();
  return (
    <header className="sticky top-0 z-40 border-b border-mist/15 bg-ink/95 text-paper backdrop-blur">
      <div className="wrap flex h-[72px] items-center justify-between gap-4 md:h-[92px]">
        <Link to="/" className="shrink-0 no-underline" aria-label="Spearfish Brewing Company home">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
          {NAV.map((m) => (
            <FakeLink key={m.href} href={m.href} className="font-display text-[19px] font-semibold uppercase tracking-[0.04em] no-underline transition-colors hover:text-lager">{m.label}</FakeLink>
          ))}
        </nav>
        <div className="flex items-center gap-2 md:gap-4">
          <span className="hidden items-center gap-2 text-[15px] text-mist xl:flex" aria-live="polite">
            <span className={`h-2 w-2 rounded-full ${st?.open ? "bg-lager" : "bg-mist/60"}`} />
            {st?.label ?? "Open daily from 11am"}
          </span>
          <a href={FACTS.mapUrl} target="_blank" rel="noopener" className="btn btn-lager !min-h-[44px] !px-5 !text-[15px] max-md:hidden">Visit the taproom</a>
          <button
            className="grid h-11 w-11 place-items-center lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-4 w-6" aria-hidden="true">
              <span className={`absolute left-0 top-0 h-[2px] w-6 bg-paper transition-transform duration-300 ${open ? "translate-y-[7px] rotate-45" : ""}`} />
              <span className={`absolute left-0 top-[7px] h-[2px] w-4 bg-lager transition-opacity duration-200 ${open ? "opacity-0" : ""}`} />
              <span className={`absolute left-0 top-[14px] h-[2px] w-6 bg-paper transition-transform duration-300 ${open ? "-translate-y-[7px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>
      {open && (
        <nav className="wrap pb-6 lg:hidden" aria-label="Mobile">
          {NAV.map((m) => (
            <FakeLink key={m.href} href={m.href} className="block border-b border-mist/15 py-3 font-display text-[32px] font-semibold uppercase leading-tight no-underline">{m.label}</FakeLink>
          ))}
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={FACTS.mapUrl} target="_blank" rel="noopener" className="btn btn-lager">Get directions</a>
            <a href={FACTS.phoneHref} className="btn btn-ghost">{FACTS.phone}</a>
          </div>
        </nav>
      )}
    </header>
  );
}

/** "Last call" dial: a 24-hour ring with today's open hours in lager and a needle on Spearfish time. */
function LastCall() {
  const st = useOpen();
  const R = 112, C = 2 * Math.PI * R;
  const day = st ? new Date(new Date().toLocaleString("en-US", { timeZone: "America/Denver" })).getDay() : 0;
  const [o, c] = HOURS_BY_DAY[day]!;
  const a = (h: number) => (h / 24) * 360 - 90;
  const needle = st ? a(st.hour) : -90;
  return (
    <div className="relative mx-auto aspect-square w-[240px] md:w-[280px]">
      <svg viewBox="0 0 280 280" className="h-full w-full" aria-hidden="true">
        <circle cx="140" cy="140" r={R} fill="none" stroke="#2A3934" strokeWidth="16" />
        <circle cx="140" cy="140" r={R} fill="none" stroke="#EDB232" strokeWidth="16" strokeDasharray={`${((c - o) / 24) * C} ${C}`} transform={`rotate(${a(o)} 140 140)`} />
        {Array.from({ length: 24 }, (_, h) => (
          <line key={h} x1="140" y1={h % 6 ? 34 : 28} x2="140" y2="40" stroke="#B9C4C0" strokeOpacity={h % 6 ? 0.35 : 0.8} strokeWidth="1.5" transform={`rotate(${h * 15} 140 140)`} />
        ))}
        {["midnight", "6am", "noon", "6pm"].map((t, i) => (
          <text key={t} x="140" y="62" textAnchor="middle" fontSize="11" fill="#B9C4C0" transform={`rotate(${i * 90} 140 140)`}>{t}</text>
        ))}
        {st && (
          <g className="dial-needle" style={{ transform: `rotate(${needle + 90}deg)`, transformOrigin: "140px 140px" }}>
            <line x1="140" y1="70" x2="140" y2="20" stroke="#F5F7F6" strokeWidth="3" strokeLinecap="round" />
            <circle cx="140" cy="20" r="5" fill="#F5F7F6" />
          </g>
        )}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div className="max-w-[130px]">
          <p className="label text-tan">Spearfish time</p>
          <p className="mt-1 font-display text-[24px] font-semibold uppercase leading-none text-paper" aria-live="polite">{st ? (st.open ? "Pouring now" : "Taps closed") : "Open daily"}</p>
          <p className="mt-1 text-[14px] leading-snug text-mist">{st?.label ?? "from 11am"}</p>
        </div>
      </div>
    </div>
  );
}

/** Footer moment: SPEARFISH from the client's own letters, huge; each letter lifts as the cursor passes. */
function LiftWord() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
    const host = el.closest("footer")!;
    const ls = [...el.querySelectorAll<SVGPathElement>(".fw-l")];
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      ls.forEach((l, i) => {
        const cx = r.left + ((i + 0.5) / ls.length) * r.width;
        const d = Math.max(0, 1 - Math.abs(e.clientX - cx) / (r.width * 0.16));
        l.style.transform = `translateY(${-d * 14}%)`;
      });
    };
    const leave = () => ls.forEach((l) => { l.style.transform = ""; });
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => { host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", leave); };
  }, []);
  return (
    <div ref={box} className="select-none" aria-hidden="true">
      <svg viewBox={WORD_VIEWBOX} className="block h-auto w-full overflow-visible">
        {LETTERS.map((d, i) => <path key={i} d={d} fill="#26332F" fillRule="evenodd" className="fw-l" />)}
      </svg>
    </div>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="chev-pattern relative overflow-hidden bg-ink text-paper">
      <div className="wrap relative pt-16 md:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_auto_1fr]">
          <div>
            <p className="label text-tan">Last call</p>
            <p className="mt-3 max-w-[12ch] font-display text-[52px] font-semibold uppercase leading-[0.95] md:text-[72px]">Your pint's <span className="text-lager">poured here.</span></p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={FACTS.mapUrl} target="_blank" rel="noopener" className="btn btn-lager">Get directions</a>
              <a href={FACTS.phoneHref} className="btn btn-ghost">{FACTS.phone}</a>
            </div>
          </div>
          <LastCall />
          <div className="grid grid-cols-2 gap-8 text-[16px] leading-[1.75] lg:justify-self-end">
            <div>
              <p className="label mb-3 text-tan">Taproom</p>
              <a href={FACTS.mapUrl} target="_blank" rel="noopener" className="block py-1.5 no-underline hover:text-lager">{FACTS.street}<br />{FACTS.city}</a>
              {HOURS.map((h) => <p key={h.days} className="tnum mt-2 text-mist">{h.days}<br /><span className="text-paper">{h.open} – {h.close}</span></p>)}
            </div>
            <div>
              <p className="label mb-3 text-tan">More</p>
              {NAV.map((m) => <FakeLink key={m.href} href={m.href} className="block py-1.5 no-underline hover:text-lager">{m.label}</FakeLink>)}
              <a href={FACTS.shopUrl} target="_blank" rel="noopener" className="block py-1.5 no-underline hover:text-lager">Shop</a>
              <a href={FACTS.facebook} target="_blank" rel="noopener" className="block py-1.5 no-underline hover:text-lager">Facebook</a>
              <a href={FACTS.instagram} target="_blank" rel="noopener" className="block py-1.5 no-underline hover:text-lager">Instagram</a>
            </div>
          </div>
        </div>
        <div className="mt-14 flex items-end gap-4 md:mt-20 md:gap-8">
          <svg viewBox={MARK_VIEWBOX} className="h-auto w-[9%] shrink-0 translate-y-[6%]" aria-hidden="true">{CHEVRONS.map((d, i) => <path key={i} d={d} fill={["#5E5030", "#7A6640", "#A0864F", "#C1A260"][i]} fillRule="evenodd" />)}</svg>
          <div className="flex-1 translate-y-[14%]"><LiftWord /></div>
        </div>
      </div>
      <div className="relative border-t border-mist/15 bg-ink">
        <div className="wrap flex flex-col gap-1.5 py-5 text-[14px] text-mist md:flex-row md:flex-wrap md:justify-between">
          <span>© {year} {FACTS.name}. All rights reserved.</span>
          <span>Design concept for portfolio purposes only. Not the official website of Spearfish Brewing.</span>
          <span>Concept design by <a href={PREVIEW_OWNER.url} className="no-underline hover:text-lager">{PREVIEW_OWNER.name}</a></span>
          {PREVIEW_MODE && <span className="w-full">Design preview. All images and design © {PREVIEW_OWNER.name} until purchase.</span>}
        </div>
      </div>
    </footer>
  );
}

/** Loader: the four chevrons rise up through the dark like bubbles in a tank and lock into the mark, then the sheet lifts. */
export function Loader() {
  return (
    <div className="ld-sheet" aria-hidden="true">
      <svg viewBox={MARK_VIEWBOX} className="ld-mark">
        {CHEVRONS.map((d, i) => <path key={i} d={d} fill={["#A88B52", "#A78D53", "#C1A260", "#EDB232"][i]} fillRule="evenodd" className="ld-ch" style={{ animationDelay: `${0.15 + (3 - i) * 0.17}s` }} />)}
      </svg>
      <span className="ld-fill" />
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
