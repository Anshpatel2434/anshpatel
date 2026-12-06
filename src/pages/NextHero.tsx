import { useEffect, useRef, useState } from "react";
import SurfaceStructure from "../components/SurfaceStructure";
import "../styles/hero-next.css";

/* ============================================================
   HERO

   THE ROLE SLOT
   Four roles, one at a time, alternating sides of the argument
   — design, engineering, design, engineering — so a client
   standing still collects both halves twice without reading a
   word of prose. The second word is eight characters in all
   four, so the right-flush line holds still and only the word
   that changes the claim moves.

   HOW THEY CHANGE
   Not a fade. Each line is a clipped box and the letters ROLL
   through it: the outgoing word travels up and out through the
   top, the incoming one rises from below, both staggered per
   letter. Two layers live in one grid cell during the swap.
   That is the device the reference uses, and it is why its
   headline reads as mechanical and expensive rather than as a
   crossfade.

   NO MOTION SWITCH
   It was asking the visitor to make a decision that is not
   theirs. The motion is the work. The OS reduced-motion
   setting is still honoured, silently.
   ============================================================ */

const ROLES = [
  ["DESIGN", "ENGINEER"],
  ["FULL-STACK", "ENGINEER"],
  ["INTERFACE", "DESIGNER"],
  ["AI SYSTEMS", "ENGINEER"],
] as const;

/* the whole claim in one sentence, for a crawler or a screen
   reader, which cannot wait for the slot to cycle */
const WHOLE =
  "Ansh Patel — design engineer and full-stack AI engineer in Ahmedabad, India. " +
  "Builds the interface and the system underneath it.";

const STEP = 44;

function Roll({ word, out, from }: { word: string; out: boolean; from: number }) {
  const n = word.length;
  return (
    <span className={"hn-roll" + (out ? " out" : "")}>
      {word.split("").map((ch, i) => (
        <span
          key={i}
          className="hn-l"
          /* outgoing runs in reverse order, so the word peels
             away from the end rather than unzipping twice the
             same way */
          style={{ animationDelay: (out ? n - 1 - i : from + i) * STEP + "ms" }}
        >
          {ch === " " ? " " : ch}
        </span>
      ))}
    </span>
  );
}

export default function NextHero() {
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [motion, setMotion] = useState(true);
  const now = useRef(0);
  const clear = useRef<number | undefined>(undefined);

  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setMotion(!q.matches);
    read();
    q.addEventListener("change", read);
    return () => q.removeEventListener("change", read);
  }, []);

  useEffect(() => { now.current = i; }, [i]);

  useEffect(() => {
    if (!motion) return;
    const id = window.setInterval(() => {
      setPrev(now.current);
      setI((v) => (v + 1) % ROLES.length);
      window.clearTimeout(clear.current);
      clear.current = window.setTimeout(() => setPrev(null), 1500);
    }, 4200);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(clear.current);
    };
  }, [motion]);

  const role = ROLES[i];
  const gone = prev == null ? null : ROLES[prev];

  const line = (k: 0 | 1) => (
    <span className={"hn-line hn-line-" + (k ? "b" : "a")}>
      <span className="hn-ln">
        {gone && <Roll key={"o" + prev + k} word={gone[k]} out from={0} />}
        <Roll key={"i" + i + k} word={role[k]} out={false} from={k ? role[0].length : 0} />
      </span>
    </span>
  );

  return (
    <section className="hn" aria-label="Ansh Patel — introduction">
      <SurfaceStructure motion={motion} />

      <div className="hn-over">
        <header className="hn-top">
          {/* Solid over hollow: the same duality the background
              runs on — one half finished, one half still drawn.
              It also gives the corner something to look at,
              which plain text was never going to do. */}
          <a className="hn-name" href="/" aria-label="Ansh Patel">
            <span className="hn-n1">ANSH</span>
            <span className="hn-n2">PATEL</span>
          </a>
        </header>

        <div className="hn-mid">
          <h1 className="hn-claim">
            <span className="hn-sr">{WHOLE}</span>
            <span className="hn-lines" aria-hidden="true">
              {line(0)}
              {line(1)}
            </span>
          </h1>
        </div>

        <footer className="hn-bot">
          {/* The sentence is gone. It was explaining what the
              screen is already demonstrating, and the corner
              reads better as a single quiet caption — which is
              all the reference puts there. */}
          <p className="hn-where">
            <i aria-hidden="true" />
            AHMEDABAD, INDIA — OPEN TO WORK
          </p>

          <p className="hn-scroll">
            <span>SCROLL</span>
            <i aria-hidden="true">↓</i>
          </p>
        </footer>
      </div>
    </section>
  );
}
