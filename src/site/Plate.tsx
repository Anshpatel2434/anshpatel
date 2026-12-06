import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Project } from "../data/projects";
import ptBack from "../assets/shots/preptodo-back.jpg";
import uaBack from "../assets/shots/uniask-back.jpg";
import { onScroll, still } from "./util";

/* what the cover is hiding, redrawn in this page's own colours */
const BACK: Record<string, string> = { preptodo: ptBack, uniask: uaBack };

/* ============================================================
   TWO SHEETS, ONE ON TOP OF THE OTHER

   On top, the product as anyone sees it, with the claims pinned
   to the places they are made. Under it, showing at the corner,
   the drawing of what holds it up. As the pair climbs the window
   they change places, and change back on the way down, so
   reading past shows both halves in the order they are argued:
   how it looks, then how it works. Neither is ever out of sight,
   and the note under them swaps them by hand.

   A project with nothing drawn underneath is just the one sheet.
   ============================================================ */
export default function TurnPlate({
  project: p, lit = -1, auto = true,
}: {
  project: Project; lit?: number; auto?: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const back = BACK[p.slug];
  const [high, setHigh] = useState(false);
  const [hand, setHand] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !back || !auto || still()) return;
    return onScroll(() => {
      const r = el.getBoundingClientRect();
      setHigh(r.top + r.height / 2 < window.innerHeight * 0.36);
    });
  }, [back, auto]);

  const turned = back ? high !== hand : false;

  return (
    <div className={"tp" + (back ? " two" : "") + (turned ? " turned" : "")} ref={ref}>
      <div className="tp-in">
        <div className="tp-face tp-front">
          <img src={p.coverLive} alt={p.name + ", the product"} loading="lazy" decoding="async" />
          {(p.marks ?? []).map((m, n) => (
            <span
              key={n}
              className={"pin" + (lit === n ? " lit" : "")}
              style={{ left: m.at[0] + "%", top: m.at[1] + "%" } as CSSProperties}
              aria-hidden="true"
            >
              {n + 1}
            </span>
          ))}
        </div>
        {back && (
          <div className="tp-face tp-back" aria-hidden={!turned}>
            <img src={back} alt={p.name + ", what holds it up"} loading="lazy" decoding="async" />
          </div>
        )}
      </div>
      {back && (
        <button type="button" className="tp-turn" onClick={() => setHand((h) => !h)}>
          <span>{turned ? "how it works" : "how it looks"}</span>
          <em>{turned ? "show the screen" : "show what holds it up"}</em>
        </button>
      )}
    </div>
  );
}
