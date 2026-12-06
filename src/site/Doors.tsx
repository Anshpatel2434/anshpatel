import { useRef, type CSSProperties } from "react";
import wipe from "../assets/design/wipe.png";
import { go, useShown } from "./util";

/* ============================================================
   TWO DOORS

   Someone who came for design should not have to read about
   retrieval to find it, and someone who came for systems should
   not have to scroll past four websites. The two words are the
   two notes the first screen was drawn with — how it looks, how
   it works — each drawn hollow and then painted in, which is the
   last thing on the page the brush touches.
   ============================================================ */
export default function Doors() {
  const ref = useRef<HTMLElement | null>(null);
  const on = useShown(ref, 0.7);
  const door = (id: string, note: string, word: string, line: string, count: string, k: number) => (
    <a className="dr-door" href={"#" + id} onClick={(e) => go(e, id)} style={{ "--k": k } as CSSProperties}>
      <span className="dr-note">{note}</span>
      <span className="dr-word">
        <span className="dr-hollow" aria-hidden="true">{word}</span>
        <span className="dr-fill">{word}</span>
      </span>
      <span className="dr-line">{line}</span>
      <span className="dr-go">{count} <i aria-hidden="true">↓</i></span>
    </a>
  );
  return (
    <section
      ref={ref}
      className={"dr pg" + (on ? " in" : "")}
      data-nav=""
      aria-label="Two kinds of work"
      style={{ "--wipe": `url(${wipe})` } as CSSProperties}
    >
      <p className="dr-lead">Two kinds of work, <span>same hands.</span> Pick the one you came for.</p>
      <div className="dr-pair">
        {door("design", "how it looks", "Design", "Websites for companies that have to win trust on the first screen.", "The sites", 0)}
        {door("systems", "how it works", "Systems", "Products, and the logic, data and AI that hold them up.", "The products", 1)}
      </div>
    </section>
  );
}
