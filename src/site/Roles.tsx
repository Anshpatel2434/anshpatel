import { useEffect, useState, type MutableRefObject } from "react";
import { ROLES } from "../lib/brush/heroScene";
import { still } from "./util";

/* ============================================================
   THE ROLE SLOT

   Four roles, and no two changes alike. A slot that always
   swaps the same way is read once and then ignored; one that
   rolls, then scrambles, then is typed, keeps being watched,
   and being watched is how all four roles get read.

     roll      letters rise through a clipped box
     fall      the same, the other way
     flip      each letter turns over on its own axis
     scramble  letters run through other letters and settle
     type      the word is deleted and typed again

   Five ways across four roles, so the pairing drifts: the
   change into "AI Systems" is not the same one each lap.
   ============================================================ */

const STEP = 44;
const WAIT = 8;      /* steps an incoming word holds back for the outgoing one */
const HOLD = 4200;
const FX = ["scramble", "flip", "type", "fall", "roll"] as const;
type Fx = (typeof FX)[number];
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ/+<>#*";
const cell = (ch: string) => (ch === " " ? " " : ch);

function Roll({ word, out, from }: { word: string; out: boolean; from: number }) {
  const n = word.length;
  return (
    <span className={"ph-roll" + (out ? " out" : "")}>
      {word.split("").map((ch, i) => (
        <span
          key={i}
          className="ph-l"
          /* the outgoing word leaves from its end, so it does not
             unzip the same way the next one zips */
          style={{ animationDelay: (out ? n - 1 - i : from + i) * STEP + "ms" }}
        >
          {cell(ch)}
        </span>
      ))}
    </span>
  );
}

/* the two changes that are written rather than moved */
function Morph({ from, to, fx, delay }: { from: string; to: string; fx: "scramble" | "type"; delay: number }) {
  const [txt, setTxt] = useState(from);
  const [caret, setCaret] = useState(fx === "type");

  useEffect(() => {
    const ids: number[] = [];
    const at = (ms: number, fn: () => void) => { ids.push(window.setTimeout(fn, ms)); };
    if (fx === "scramble") {
      /* each place settles a little after the one before it */
      const settle = (c: number) => 8 + Math.round(c * 1.5);
      const total = settle(to.length) + 1;
      for (let f = 1; f <= total; f++) {
        at(delay + f * 48, () => {
          if (f >= total) { setTxt(to); return; }
          const len = Math.round(from.length + (to.length - from.length) * Math.min(1, f / 8));
          let s = "";
          for (let c = 0; c < len; c++) {
            if (c < to.length && f >= settle(c)) s += to[c];
            else s += to[c] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
          }
          setTxt(s);
        });
      }
    } else {
      let t = delay;
      for (let n = from.length - 1; n >= 0; n--) { t += 30; const s = from.slice(0, n); at(t, () => setTxt(s)); }
      t += 150;
      for (let n = 1; n <= to.length; n++) { t += 54; const s = to.slice(0, n); at(t, () => setTxt(s)); }
      at(t + 800, () => setCaret(false));
    }
    return () => ids.forEach((id) => window.clearTimeout(id));
    // what it started from is fixed at the moment of the change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <span className="ph-roll still">
      {/* keeps the line its height while the word is empty */}
      <span aria-hidden="true">{"​"}</span>
      {txt.split("").map((ch, n) => (
        <span key={n} className="ph-l">{cell(ch)}</span>
      ))}
      {caret && <i className="ph-caret" aria-hidden="true" />}
    </span>
  );
}

export default function Roles({
  ready, lineA, lineB, onStep,
}: {
  ready: boolean;
  onStep?: (i: number) => void;
  lineA: MutableRefObject<HTMLSpanElement | null>;
  lineB: MutableRefObject<HTMLSpanElement | null>;
}) {
  /* `was` is the role before this one, kept for the whole hold so a
     word both roles share can stay exactly where it is; `busy` is
     only the second or so in which the old word is still leaving */
  const [st, setSt] = useState<{ i: number; was: number; busy: boolean; fx: Fx; n: number }>(
    { i: 0, was: -1, busy: false, fx: "roll", n: 0 },
  );

  useEffect(() => {
    if (!ready || still()) return;
    let clear = 0;
    const id = window.setInterval(() => {
      setSt((s) => ({ i: (s.i + 1) % ROLES.length, was: s.i, busy: true, fx: FX[s.n % FX.length], n: s.n + 1 }));
      window.clearTimeout(clear);
      clear = window.setTimeout(() => setSt((s) => ({ ...s, busy: false })), 1700);
    }, HOLD);
    return () => { window.clearInterval(id); window.clearTimeout(clear); };
  }, [ready]);

  useEffect(() => { onStep?.(st.i); }, [st.i, onStep]);

  const role = ROLES[st.i];
  const was = st.was < 0 ? null : ROLES[st.was];
  const written = st.fx === "scramble" || st.fx === "type";

  const line = (k: 0 | 1) => (
    <span className={"ph-line ph-line-" + (k ? "b" : "a")} ref={k ? lineB : lineA}>
      <span className={"ph-ln fx-" + st.fx}>
        {was && was[k] === role[k] ? (
          /* only the word that changes the claim travels */
          <span key="held" className="ph-roll still">
            {role[k].split("").map((ch, n) => <span key={n} className="ph-l">{cell(ch)}</span>)}
          </span>
        ) : written ? (
          <Morph
            key={"m" + st.n + k}
            from={(was ?? role)[k].toUpperCase()}
            to={role[k].toUpperCase()}
            fx={st.fx as "scramble" | "type"}
            delay={k ? 160 : 0}
          />
        ) : (
          <>
            {was && st.busy && <Roll key={"o" + st.n + k} word={was[k]} out from={0} />}
            <Roll
              key={"i" + st.n + k}
              word={role[k]}
              out={false}
              from={(st.n ? WAIT : 0) + (k ? role[0].length : 0)}
            />
          </>
        )}
      </span>
    </span>
  );

  return (
    <span className="ph-lines" aria-hidden="true">
      {line(0)}
      {line(1)}
    </span>
  );
}
