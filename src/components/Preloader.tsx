import { useEffect, useState } from "react";

/* ============================================================
   THE DOOR

   A second and a half of greeting before the page: long enough
   for the typeface to arrive, so the first thing drawn is drawn
   in the right letters, and short enough that nobody is made to
   wait for decoration. Then the panel lifts and the brush starts.
   ============================================================ */

/* his own first, and the one he would actually say — કેમ છો,
   not the formal નમસ્તે */
const WORDS = ["Hello", "કેમ છો", "નમસ્તે", "नमस्ते", "Hola", "Bonjour", "こんにちは", "Welcome"];

export default function Preloader({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) { setGone(true); onDone(); return; }
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const timers: number[] = [];
    /* the first word is held; the rest tick past */
    let at = 620;
    for (let k = 1; k < WORDS.length; k++) {
      timers.push(window.setTimeout(() => setI(k), at));
      at += k === WORDS.length - 1 ? 0 : 150;
    }
    timers.push(window.setTimeout(() => { setOut(true); onDone(); }, at + 520));
    timers.push(window.setTimeout(() => {
      setGone(true);
      document.documentElement.style.overflow = prev;
    }, at + 520 + 950));
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      document.documentElement.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (gone) return null;
  return (
    <div className={"pl" + (out ? " out" : "")} aria-hidden="true">
      <p className="pl-word">
        <i />
        <span key={i}>{WORDS[i]}</span>
      </p>
      <p className="pl-foot">
        <span>Ansh Patel</span>
        <span>Portfolio — 2026</span>
      </p>
    </div>
  );
}
