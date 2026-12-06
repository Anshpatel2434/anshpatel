import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { sites } from "../data/design";
import Say from "./Say";
import { clamp, onScroll, still } from "./util";

/* ============================================================
   HOW IT LOOKS — prints on a table

   Four first screens, printed and taped down in a row that is
   longer than the window. Scrolling the page pulls the row
   sideways, and scrolling back pushes it the other way, so the
   whole set goes past in one screen of height instead of four.

   Under a finger the row is simply dragged: a phone already has
   a gesture for "sideways" and it is not the scroll.
   ============================================================ */
const TILT = [-1.6, 1.1, -0.8, 1.4];

export default function Strip() {
  const view = useRef<HTMLDivElement | null>(null);
  const row = useRef<HTMLOListElement | null>(null);
  const [free, setFree] = useState(false);

  useEffect(() => {
    const v = view.current, r = row.current;
    if (!v || !r) return;
    const loose = still() || window.matchMedia("(max-width: 760px), (pointer: coarse)").matches;
    setFree(loose);
    if (loose) return;
    return onScroll(() => {
      const b = v.getBoundingClientRect(), vh = window.innerHeight;
      /* 0 as the row comes up from under the window, 1 as it
         leaves over the top; the middle 70% of that does the work */
      const p = clamp(((vh - b.top) / (vh + b.height) - 0.14) / 0.72);
      const e = p * p * (3 - 2 * p);
      const travel = Math.max(0, r.scrollWidth - v.clientWidth);
      r.style.transform = `translate3d(${(-travel * e).toFixed(1)}px,0,0)`;
    });
  }, []);

  return (
    <section className="fs pg" id="design" data-nav="work" aria-label="Design work">
      <Say
        note="how it looks"
        say="The easy half, done properly."
        sub="Four sites for four companies that have to win trust on the first screen: a transformer maker, a Swiss stone brand, a skincare label and a growth agency. Each one designed and built as one half of a two-person team."
      >
        <Link className="more" to="/work#design">
          <span className="more-n">{String(sites.length).padStart(2, "0")}</span>
          <span className="more-say">All the design work</span>
          <i aria-hidden="true" />
        </Link>
      </Say>

      <div className={"fs-view" + (free ? " free" : "")} ref={view}>
        <ol className="fs-row" ref={row}>
          {sites.map((s, i) => {
            const print = (
              <>
                <span className="fs-print">
                  <img src={s.shot} alt={s.name + ", home page"} loading="lazy" decoding="async" />
                  <i className="fs-tape t1" aria-hidden="true" />
                  <i className="fs-tape t2" aria-hidden="true" />
                </span>
                <span className="fs-cap">
                  <strong>{s.name}</strong>
                  <em>{s.kind.toLowerCase()}, {s.place}</em>
                </span>
              </>
            );
            return (
              <li key={s.slug} style={{ "--tilt": TILT[i % 4] + "deg" } as CSSProperties}>
                {s.live ? (
                  <a href={s.live} target="_blank" rel="noreferrer" aria-label={s.name + ", open the live site in a new tab"}>
                    {print}
                    <span className="fs-open" aria-hidden="true">Open the live site ↗</span>
                  </a>
                ) : (
                  <div>{print}</div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
