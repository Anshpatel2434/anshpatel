import { useEffect, useRef, useState } from "react";
import { clamp, onScroll, still } from "./util";

/* ============================================================
   DRAWN | BUILT

   The same first screen twice: a pencil drawing of it, and the
   thing itself. A line between them moves across as the frame is
   scrolled past, and back again on the way up — and it can be
   taken hold of and dragged, at which point it stays where it is
   put. Underneath it is an ordinary slider, so the arrow keys
   work and a screen reader hears what it is.
   ============================================================ */
export default function Compare({ shot, sketch, name }: { shot: string; sketch: string; name: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [cut, setCut] = useState(still() ? 100 : 12);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || held || still()) return;
    return onScroll(() => {
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      const p = clamp((vh * 0.9 - r.top) / (vh * 0.62));
      setCut(Math.round((0.1 + 0.9 * p * p * (3 - 2 * p)) * 1000) / 10);
    });
  }, [held]);

  return (
    <div className="cmp" ref={ref} style={{ "--cut": cut + "%" } as React.CSSProperties}>
      <img className="cmp-sk" src={sketch} alt="" aria-hidden="true" loading="lazy" decoding="async" />
      <img className="cmp-pt" src={shot} alt={name + ", home page"} loading="lazy" decoding="async" />
      <span className="cmp-tag a" aria-hidden="true">built</span>
      <span className="cmp-tag b" aria-hidden="true">drawn</span>
      <span className="cmp-bar" aria-hidden="true"><i /></span>
      <input
        type="range"
        min={0}
        max={100}
        step={0.5}
        value={cut}
        aria-label={name + ": how much of the built site is shown over the drawing"}
        onChange={(e) => { setHeld(true); setCut(Number(e.target.value)); }}
      />
    </div>
  );
}
