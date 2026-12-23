import { CHEVRONS, CHEVRON_COLORS, LETTERS, MARK_VIEWBOX, SUBLINE, SUB_VIEWBOX, WORD_VIEWBOX } from "@/lib/logo-paths";

/** The client's mark (four chevrons), original colours or one colour. */
export function Mark({ className = "", mono }: { className?: string; mono?: string }) {
  return (
    <svg viewBox={MARK_VIEWBOX} className={className} aria-hidden="true">
      {CHEVRONS.map((d, i) => (
        <path key={i} d={d} fill={mono ?? CHEVRON_COLORS[i]} fillRule="evenodd" />
      ))}
    </svg>
  );
}

/**
 * Header lockup built from the client's own logo parts (mark left, SPEARFISH + Brewing Company right).
 * Animation: chevrons drop in from the top like a spear being set, letters rise one by one;
 * hover thrusts the chevrons upward.
 */
export function Logo({ light = true }: { light?: boolean }) {
  const word = light ? "#D2B676" : "#8A6B2C";
  const sub = light ? "#C9BBA9" : "#6E5B49";
  return (
    <span className="logo lg-in flex items-center gap-3 md:gap-4" aria-label="Spearfish Brewing Company">
      <svg viewBox={MARK_VIEWBOX} className="h-[44px] w-auto shrink-0 md:h-[60px]" aria-hidden="true">
        {CHEVRONS.map((d, i) => (
          <path key={i} d={d} fill={light && i === 0 ? "#A88B52" : CHEVRON_COLORS[i]} fillRule="evenodd" className="lg-ch" style={{ ["--d" as string]: `${i * 0.12}s` }} />
        ))}
      </svg>
      <span className="flex flex-col gap-[5px]">
        <svg viewBox={WORD_VIEWBOX} className="h-[19px] w-auto md:h-[25px]" aria-hidden="true">
          {LETTERS.map((d, i) => (
            <path key={i} d={d} fill={word} fillRule="evenodd" className="lg-l" style={{ ["--d" as string]: `${0.35 + i * 0.05}s` }} />
          ))}
        </svg>
        <svg viewBox={SUB_VIEWBOX} className="lg-sub h-[11px] w-auto md:h-[14px]" aria-hidden="true">
          <path d={SUBLINE} fill={sub} fillRule="evenodd" />
        </svg>
      </span>
    </span>
  );
}
