"use client";

// How a pick fits this reader, in two small marks instead of sentences:
//   FitShelf - how well the pick fits, as books on a little shelf: the more books, the closer the match
//   WhyChip - the reader's OWN loved book behind the pick, as a tiny cover (or an icon when there
//             is none). Hover or tap it and a little bubble says why in words.
import { useState } from "react";
import Cover from "./Cover";
import { PeopleIcon, OpenBookIcon, SparkIcon, StarIcon } from "./Icons";

// how well a pick fits, as books on a little shelf - no numbers: the closer the match, the fuller
// the shelf of four (an empty place is a dashed outline); a strong fit is nearly full, so it looks
// strong. The words beside it say the same
const FITS = [[85, 4, "Made for you"], [65, 3, "A strong fit"], [0, 2, "Worth a try"]];
const SPINES = [[2, 8, "#C9742F"], [11, 4, "#A55A22"], [20, 6, "#A2431F"], [29, 9, "#8C4A2A"]]; // x, top, colour - each 8 wide

export function FitShelf({ match, large = false }) {
  const [, n, words] = FITS.find(([min]) => match >= min);
  return (
    <span className="inline-flex items-end gap-2" title={words}>
      <svg aria-hidden="true" width={large ? 58 : 41} height={large ? 34 : 24} viewBox="0 0 39 23">
        {SPINES.map(([x, y, c], i) => (i < n ? (
          <g key={x}>
            <rect x={x} y={y} width="8" height={21 - y} rx="1.2" fill={c} />
            <rect x={x} y={y + 3} width="8" height="1.3" fill="#F9EFDD" opacity=".6" />
          </g>
        ) : (
          <rect key={x} x={x + 0.5} y={y + 0.5} width="7" height={20 - y} rx="1.2" fill="none" stroke="#C9A97F" strokeDasharray="2 1.6" />
        )))}
        <rect x="0" y="21" width="39" height="2" rx="1" fill="#8C6A4A" />
      </svg>
      <span className={`font-semibold leading-none text-ink-soft ${large ? "text-sm" : "text-xs"}`}>{words}</span>
    </span>
  );
}

// the kind of reason, for picks without a book behind them
function whyIcon(why) {
  if (/readers (with|who)/i.test(why)) return <PeopleIcon />;
  if (/similar/i.test(why)) return <OpenBookIcon />;
  if (/favorite|loved by many|popular/i.test(why)) return <StarIcon />;
  return <SparkIcon />;
}

export function WhyChip({ why, book }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="why-host relative inline-flex">
      <button type="button" onClick={() => setOpen((o) => !o)} onBlur={() => setOpen(false)} aria-label={`Why this pick: ${why}`}
        className="flex cursor-pointer items-center gap-1 rounded-full bg-transparent p-0 text-rust transition-transform hover:scale-110 motion-reduce:transform-none">
        {book
          ? <span className="block w-[21px] rotate-[-5deg]"><Cover book={book} small className="!rounded-[2px] !shadow-[0_2px_5px_rgba(90,55,25,0.35)] [&_span]:hidden" /></span>
          : <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sand">{whyIcon(why)}</span>}
      </button>
      <span dir="auto" aria-hidden="true" className="why-bubble" data-open={open ? "" : undefined}>{why}</span>
    </span>
  );
}
