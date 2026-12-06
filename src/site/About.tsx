import { useEffect, useRef } from "react";
import BrushField from "../components/BrushField";
import { makeScene } from "../lib/brush/makeScene";
import { Link } from "react-router-dom";
import { still, useShown, MAIL } from "./util";

/* ============================================================
   SCREEN TWO — the same person, in sentences

   A few lines that darken as they are read through, pencil to
   ink, then the one thing said to a client — you bring the
   idea, I make it real — over a wall of what an idea turns
   into. The wall is invented on purpose: the real work has its
   own chapters below, and this is the promise, not the proof.
   ============================================================ */

/* *starred* words are the two the whole site turns on */
const SAY =
  "Pretty is the easy half. I'm Ansh Patel. I *design* the thing, then I *architect* what holds it up: " +
  "interfaces, the systems under them, real-time backends, mobile, and the AI parts that have to be checkable.";

export default function About({ ready }: { ready: boolean }) {
  const say = useRef<HTMLParagraphElement | null>(null);
  const make = useRef<HTMLDivElement | null>(null);
  const made = useShown(make, 0.8);

  /* the sentences fill in as they are read through */
  useEffect(() => {
    const el = say.current;
    if (!el) return;
    const words = Array.from(el.querySelectorAll<HTMLElement>(".w"));
    if (still()) { words.forEach((w) => w.classList.add("on")); return; }
    let raf = 0;
    const run = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      const p = (vh * 0.86 - r.top) / (r.height + vh * 0.36);
      const k = Math.round(Math.min(1, Math.max(0, p)) * words.length);
      words.forEach((w, n) => w.classList.toggle("on", n < k));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(run); };
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    run();
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="pa" id="about" data-nav="about" aria-label="About Ansh Patel">
      <div className="pa-in">
        <p className="pa-label"><i aria-hidden="true" />About</p>
        <p className="pa-say" ref={say}>
          {SAY.split(" ").map((raw, n) => {
            const key = raw.startsWith("*");
            const word = raw.replace(/\*/g, "");
            return (
              <span key={n}>
                <span className={"w" + (key ? " k" : "")}>{word}</span>{" "}
              </span>
            );
          })}
        </p>
      </div>

      <div className={"pa-make" + (made ? " in" : "")} ref={make}>
        <div className="pa-head">
          <h2 className="pa-h">
            <span className="pa-row"><span>You bring the <em>idea.</em></span></span>
            <span className="pa-row"><span>I make it <strong>real.</strong></span></span>
          </h2>
          <p className="pa-cta">
            <a className="pa-btn" href={"mailto:" + MAIL}>
              Start a project <i aria-hidden="true">→</i>
            </a>
            <Link className="pa-link" to="/work">See the work</Link>
          </p>
        </div>

        <div className="pa-art">
          <BrushField scene={makeScene} start={ready} className="pa-canvas" />
        </div>
      </div>
    </section>
  );
}
