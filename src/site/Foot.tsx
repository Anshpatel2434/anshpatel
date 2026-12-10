import { useEffect, useRef, useState, type PointerEvent } from "react";
import { identity, links } from "../data/profile";
import MyPic from "../assets/images/ansh-square.jpg";
import Mark from "../components/Mark";
import { clamp, onScroll, still } from "./util";

/* ============================================================
   THE FOOTER — under the page, and stamped

   It does not scroll in. It has been lying under the page the
   whole time, and the page lifts off it like a sheet off a desk:
   the name comes into view first and is stamped into the paper,
   then the two lines of the ask slide in from either side to
   meet. Scroll up and the lines part, the stamp lifts, and the
   page comes back down over it.

   The ask answers the second screen. There: you bring the idea,
   I make it real. Here: got an idea? The same two words carry
   the same two treatments, hollow for the one still only drawn
   and highlighted for the one that is made.

   The name is pressed into the stock, a shade down from the
   paper. Run a pointer over it and it comes up in pencil, the
   way a rubbing does.
   ============================================================ */
export default function Foot() {
  const foot = useRef<HTMLElement | null>(null);
  const mark = useRef<HTMLDivElement | null>(null);
  const [pressed, setPressed] = useState(false);
  const [under, setUnder] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const el = foot.current;
    if (!el) return;
    if (still()) { el.style.setProperty("--rise", "1"); setPressed(true); return; }
    return onScroll(() => {
      const h = el.offsetHeight;
      /* only where the whole of it fits: a footer taller than the
         window, held to the bottom, could never be read to the top */
      setUnder(h <= window.innerHeight);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = clamp(1 - (max - window.scrollY) / h);
      el.style.setProperty("--rise", p.toFixed(3));
      setPressed(p > 0.3);
    });
  }, []);

  const rub = (e: PointerEvent<HTMLDivElement>) => {
    const el = mark.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", (e.clientX - r.left).toFixed(0) + "px");
    el.style.setProperty("--my", (e.clientY - r.top).toFixed(0) + "px");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(identity.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = "mailto:" + identity.email;
    }
  };

  return (
    <footer
      ref={foot}
      className={"ft pg" + (under ? " under" : "") + (pressed ? " pressed" : "")}
      id="contact"
      data-nav="contact"
    >
      <div className="ft-in">
        <h2 className="ft-line">
          <span className="ft-l1"><span>Got an <em>idea?</em></span></span>
          <span className="ft-l2"><span>Let&rsquo;s make it <strong>real.</strong></span></span>
        </h2>

        <div className="ft-row">
          <p className="ft-gloss">
            Open to full-time, contract and project work. {identity.city}, {identity.region}.
          </p>
          <p className="ft-acts">
            <a className="pa-btn" href={"mailto:" + identity.email + "?subject=An%20idea"}>
              Start a project <i aria-hidden="true">→</i>
            </a>
            <button type="button" className="ft-copy" onClick={copy}>
              <span>{identity.email}</span>
              <em aria-live="polite">{copied ? "copied" : "copy"}</em>
            </button>
          </p>
        </div>

        <div className="ft-base">
          <div className="ft-who">
            <span className="ft-who-pic">
              <img src={MyPic} alt={identity.name} loading="lazy" />
            </span>
            <div>
              <strong>{identity.name}</strong>
              <span>{identity.role}</span>
            </div>
          </div>
          <nav className="ft-links" aria-label="Elsewhere">
            <a href={links.github} target="_blank" rel="noopener noreferrer"><Mark name="github" />GitHub</a>
            <a href={links.linkedin} target="_blank" rel="noopener noreferrer"><Mark name="linkedin" />LinkedIn</a>
            <a href={links.resume} target="_blank" rel="noopener noreferrer"><Mark name="cv" />R&eacute;sum&eacute;</a>
          </nav>
          <span className="ft-note">Designed and built by {identity.name}, {new Date().getFullYear()}</span>
        </div>
      </div>

      <div className="ft-mark" ref={mark} onPointerMove={rub} aria-hidden="true">
        <span className="ft-press">ansh patel</span>
        <span className="ft-rub">ansh patel</span>
      </div>
    </footer>
  );
}
