import { useCallback, useRef, useState } from "react";
import BrushField from "../components/BrushField";
import { heroScene, ROLES } from "../lib/brush/heroScene";
import Roles from "./Roles";
import { go } from "./util";

/* ============================================================
   SCREEN ONE — a person

   The name in the corner and one role at a time in the middle
   of the sheet. Round the words, the two kinds of drawing the
   work starts from — how it looks, how it works — and a brush
   that keeps painting them. Those two notes are the plan of
   the whole site: each becomes a chapter further down.

   Every word here is real text in difference blend: black on
   the paper, pale on the paint, and it never has to be told
   which it is standing on.
   ============================================================ */

const WHOLE =
  "Ansh Patel — design engineer, full-stack engineer, interface designer and AI systems engineer in Ahmedabad, India.";

export default function Hero({ ready }: { ready: boolean }) {
  const hero = useRef<HTMLElement | null>(null);
  const over = useRef<HTMLDivElement | null>(null);
  const lineA = useRef<HTMLSpanElement | null>(null);
  const lineB = useRef<HTMLSpanElement | null>(null);
  const foot = useRef<HTMLElement | null>(null);
  const [step, setStep] = useState(0);

  /* where the two lines of the headline sit, for the sheet
     behind them: it draws in the corners they leave */
  const measure = useCallback((): Record<string, number> => {
    const s = hero.current, a = lineA.current, b = lineB.current, o = over.current;
    if (!s || !a || !b || !o) return {};
    const sr = s.getBoundingClientRect(), ar = a.getBoundingClientRect(), br = b.getBoundingClientRect();
    return {
      top: ar.top - sr.top,
      mid: ar.bottom - sr.top,
      bot: br.bottom - sr.top,
      fs: parseFloat(getComputedStyle(a).fontSize),
      gut: parseFloat(getComputedStyle(o).paddingLeft),
      foot: (foot.current?.getBoundingClientRect().top ?? sr.bottom) - sr.top,
    };
  }, []);

  return (
    <section className={"ph" + (ready ? " on" : "")} ref={hero} id="top" aria-label="Ansh Patel — introduction">
      <BrushField scene={heroScene} start={ready} measure={measure} />

      <div className="ph-over" ref={over}>
        <header className="ph-top">
          {/* Solid over hollow: one half finished, one half still
              drawn — what the sheet behind it is doing with a brush. */}
          <a className="ph-name" href="/" aria-label="Ansh Patel">
            <span className="ph-n1">Ansh</span>
            <span className="ph-n2">Patel</span>
          </a>
          {/* the greeting he would actually open with */}
          <p className="ph-hi">
            <b lang="gu">કેમ છો?</b>
            <i aria-hidden="true">kem cho</i>
          </p>
        </header>

        <div className="ph-mid">
          <h1 className="ph-claim">
            <span className="ph-sr">{WHOLE}</span>
            <Roles ready={ready} lineA={lineA} lineB={lineB} onStep={setStep} />
          </h1>
        </div>

        <footer className="ph-bot" ref={foot}>
          <p className="ph-where">
            Designer and engineer, in one person
            <br />
            Ahmedabad, India — open to work
          </p>
          {/* four roles, and which of them is up: the bar under the
              current one fills for exactly as long as it is held */}
          <p className="ph-count" aria-hidden="true">
            <span>{String(step + 1).padStart(2, "0")}</span>
            {ROLES.map((_, n) => (
              <i key={n + (n === step ? "-on-" + step : "")} className={n === step ? "on" : n < step ? "done" : ""} />
            ))}
            <span>{String(ROLES.length).padStart(2, "0")}</span>
          </p>
          <p className="ph-scroll">
            <a href="#about" onClick={(e) => go(e, "about")}>
              <span>Scroll</span>
              <i aria-hidden="true">↓</i>
            </a>
          </p>
        </footer>
      </div>
    </section>
  );
}
