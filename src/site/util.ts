import { useEffect, useState, type MouseEvent, type RefObject } from "react";
import { scrollPageTo } from "../lib/motion";

export const still = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* a link to a part of this page eases there rather than jumping */
export function go(e: MouseEvent, id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  /* the last screen is held under the page until the page ends, so
     where it sits says nothing: its address is the end of the page */
  if (id === "contact") scrollPageTo(document.documentElement.scrollHeight, !still());
  else scrollPageTo(el, !still());
  history.replaceState(null, "", "#" + id);
}

/* ------------------------------------------------------------
   One scroll listener for the whole page. Everything that moves
   with the scroll reads its own position from here, once a
   frame, so nothing on the page is a one-way switch: scroll back
   up and each thing runs backwards to where it started.
   ------------------------------------------------------------ */
type Fn = () => void;
const subs = new Set<Fn>();
let raf = 0;
let bound = false;
const tick = () => { raf = 0; subs.forEach((f) => f()); };
const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

export function onScroll(fn: Fn) {
  subs.add(fn);
  if (!bound) {
    bound = true;
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    window.addEventListener("load", kick);
  }
  fn();
  /* pictures and webfonts move things after the first reading */
  const again = window.setTimeout(kick, 500);
  return () => { subs.delete(fn); window.clearTimeout(again); };
}

/* True while the element's top edge is above `line` (a fraction
   of the window height). Goes false again when the page is
   scrolled back up past it, so whatever it switched on switches
   off the same way it came. */
export function useShown(ref: RefObject<Element | null>, line = 0.84) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (still()) { setOn(true); return; }
    return onScroll(() => setOn(el.getBoundingClientRect().top < window.innerHeight * line));
  }, [ref, line]);
  return on;
}

/* Sets a custom property on the element from 0 to 1 as its top edge
   climbs the window from `from` to `to` (fractions of the height),
   and back down to 0 when the page is scrolled the other way. The
   stylesheet decides what that number draws. */
export function useDraw(ref: RefObject<HTMLElement | null>, from = 0.94, to = 0.4, name = "--draw") {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (still()) { el.style.setProperty(name, "1"); return; }
    return onScroll(() => {
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      el.style.setProperty(name, clamp((vh * from - r.top) / (vh * (from - to))).toFixed(3));
    });
  }, [ref, from, to, name]);
}

export const MAIL = "ansh.worksocial@gmail.com";
