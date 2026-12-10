import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { clamp, go, onScroll, still } from "./util";

/* ============================================================
   THE ONE NAVIGATION — pencilled, then inked

   A line of words along the top edge, made of the same three
   things as the page under it. Point at a word and it is still
   being decided: the letters shuffle before they settle, as the
   roles do on the first screen, and a pencil line draws itself
   under it. The part of the page being read is not underlined;
   it is highlighted, with the same green swipe that marks the
   words that matter everywhere else.

   The bar keeps the page's place too. The surname starts hollow,
   a thing only drawn, and takes ink as the page is read; a line
   runs along the bar's lower edge to the same measure. Scroll
   back and both give the ink back.

   Over the first screen it has no ground of its own and takes
   its colour from whatever is under it. It leaves when the
   reader scrolls down and returns the moment they scroll up.
   On a phone the five words fold into one, and that one opens
   them at a size a thumb can use.
   ============================================================ */

const ITEMS: { id: string; label: string; note: string }[] = [
  { id: "work", label: "Work", note: "everything I have built" },
  { id: "about", label: "About", note: "who you would be hiring" },
  { id: "experience", label: "Experience", note: "other people's deadlines" },
  { id: "stack", label: "Stack", note: "all of it, and where it runs" },
  { id: "contact", label: "Contact", note: "got an idea?" },
];

const GLYPHS = "ABCDEFGHKLMNOPRSTUVWXYZ";

/* a word that is shuffled, then settles left to right */
function Word({ text }: { text: string }) {
  const [shown, setShown] = useState(text);
  const timer = useRef(0);
  useEffect(() => () => window.clearInterval(timer.current), []);

  const run = () => {
    if (still()) return;
    window.clearInterval(timer.current);
    let f = 0;
    timer.current = window.setInterval(() => {
      f++;
      const settled = Math.floor(f / 2);
      setShown(
        text.split("").map((c, i) => (i < settled ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join(""),
      );
      if (settled >= text.length) window.clearInterval(timer.current);
    }, 34);
  };

  return (
    <span className="tb-w" onMouseEnter={run}>
      <span className="tb-w-hold">{text}</span>
      <span className="tb-w-live" aria-hidden="true">{shown}</span>
    </span>
  );
}

export default function TopBar({ home = false }: { home?: boolean }) {
  const { pathname } = useLocation();
  const bar = useRef<HTMLElement | null>(null);
  const [over, setOver] = useState(home);
  const [away, setAway] = useState(false);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState("");

  useEffect(() => {
    let last = window.scrollY;
    const secs = Array.from(document.querySelectorAll<HTMLElement>(".st-main [data-nav]"));
    return onScroll(() => {
      const y = window.scrollY, vh = window.innerHeight;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      setOver(home && y < vh - 64);
      if (y > last + 6 && y > vh * 0.6) setAway(true);
      else if (y < last - 6 || y < 40) setAway(false);
      last = y;

      bar.current?.style.setProperty("--page", clamp(y / max).toFixed(4));

      /* which part of the page is being read */
      let cur = home ? ""
        : pathname.startsWith("/work") ? "work"
        : pathname.startsWith("/about") ? "about" : "";
      if (home) for (const s of secs) if (s.getBoundingClientRect().top < vh * 0.5) cur = s.dataset.nav || "";
      if (max - y < vh * 0.25) cur = "contact";
      setAt(cur);
    });
  }, [home, pathname]);

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 760px)");
    const sync = () => {
      const h = over || (away && !open) ? "0px" : mobile.matches ? "56px" : "62px";
      document.documentElement.style.setProperty("--tb-y", h);
    };
    sync();
    mobile.addEventListener("change", sync);
    return () => {
      mobile.removeEventListener("change", sync);
      document.documentElement.style.removeProperty("--tb-y");
    };
  }, [away, open, over]);

  const link = (it: (typeof ITEMS)[number], big = false) => {
    const cls = (big ? "tb-big" : "tb-a") + (at === it.id ? " at" : "");
    const inner = big ? (
      <><span>{it.label}</span><em>{it.note}</em></>
    ) : (
      <>
        <Word text={it.label} />
        <svg className="tb-sq" viewBox="0 0 100 7" preserveAspectRatio="none" aria-hidden="true">
          <path pathLength={1} d="M1 4.5C10 1 18 7 30 3.6S52 1 66 4.4 88 6.6 99 2.6" />
        </svg>
      </>
    );
    if (it.id === "work") return <Link key={it.id} className={cls} to="/work">{inner}</Link>;
    if (it.id === "about") return <Link key={it.id} className={cls} to="/about">{inner}</Link>;
    /* the last screen is on every page; the rest are on the home page */
    if (home || it.id === "contact") {
      return (
        <a key={it.id} className={cls} href={"#" + it.id} onClick={(e) => { setOpen(false); go(e, it.id); }}>
          {inner}
        </a>
      );
    }
    return <Link key={it.id} className={cls} to={"/#" + it.id}>{inner}</Link>;
  };

  const name = (
    <>
      <span>Ansh</span>
      <span className="tb-p">
        <span className="tb-p-h" aria-hidden="true">Patel</span>
        <span className="tb-p-f">Patel</span>
      </span>
    </>
  );

  return (
    <>
      <header
        ref={bar}
        className={"tb" + (over ? " over" : "") + (away && !open ? " away" : "") + (open ? " open" : "")}
      >
        {home ? (
          <a className="tb-name" href="#top" onClick={(e) => go(e, "top")} aria-label="Ansh Patel, back to the top">{name}</a>
        ) : (
          <Link className="tb-name" to="/" aria-label="Ansh Patel, home">{name}</Link>
        )}
        <nav className="tb-links" aria-label="Primary">{ITEMS.map((it) => link(it))}</nav>
        <button
          type="button"
          className="tb-menu"
          aria-expanded={open}
          aria-controls="tb-sheet"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Close" : "Menu"}
        </button>
        <i className="tb-prog" aria-hidden="true" />
      </header>

      <div className={"tb-sheet" + (open ? " open" : "")} id="tb-sheet" aria-hidden={!open}>
        <nav aria-label="Menu">{ITEMS.map((it) => link(it, true))}</nav>
      </div>
    </>
  );
}
