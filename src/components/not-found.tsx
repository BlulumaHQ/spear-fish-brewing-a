import { Link } from "@tanstack/react-router";
import { FACTS } from "@/lib/facts";
import { Mark } from "@/components/logo";

// 404: the lagering tank, drained. One last drip.
export function NotFound() {
  return (
    <section className="relative overflow-hidden bg-ink text-paper">
      <div className="wrap grid items-center gap-10 py-16 md:grid-cols-[1fr_1fr] md:py-24">
        <div>
          <p className="label text-tan">Error 404</p>
          <h1 className="mt-3 max-w-[11ch] text-[60px] md:text-[104px]">This tank's <span className="text-lager">empty.</span></h1>
          <p className="mt-5 max-w-[46ch] text-[18px] text-mist">The page you were looking for has been drained. The taps on the homepage are still pouring, or call us at <a href={FACTS.phoneHref} className="ulink text-paper">{FACTS.phone}</a>.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/" className="btn btn-lager">Back to the taproom</Link>
            <a href={FACTS.mapUrl} target="_blank" rel="noopener" className="btn btn-ghost">Get directions</a>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[520px]" aria-hidden="true">
          <svg viewBox="0 0 520 260" className="w-full">
            <rect x="20" y="30" width="480" height="170" rx="85" fill="#1C2724" stroke="#B9C4C0" strokeWidth="3" />
            <line x1="145" y1="30" x2="145" y2="200" stroke="#B9C4C0" strokeOpacity=".4" />
            <line x1="375" y1="30" x2="375" y2="200" stroke="#B9C4C0" strokeOpacity=".4" />
            <path d="M60 196 Q260 190 460 196" stroke="#EDB232" strokeWidth="4" fill="none" strokeLinecap="round" />
            {[90, 260, 430].map((x) => <rect key={x} x={x - 7} y="198" width="14" height="44" fill="#2A3934" />)}
            <ellipse cx="260" cy="226" rx="5" ry="7" fill="#EDB232" className="drip" />
          </svg>
          <Mark className="absolute right-[13%] top-[26%] h-[34%] w-auto opacity-90" />
        </div>
      </div>
    </section>
  );
}
