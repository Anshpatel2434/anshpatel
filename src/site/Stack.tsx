import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { sections, stages } from "../data/profile";
import Say from "./Say";
import { onScroll, still, useDraw } from "./util";

/* ============================================================
   THE STACK — one product, taken apart

   A stack is a pile, so it is drawn as one: five sheets, lying
   on top of each other, that lift apart as the section is read
   and settle back when it is left. Each sheet is a layer of a
   product and is named for what it does for the person using
   it — what they see, how it thinks, what it remembers — with
   the engineer's word for it kept small beside the tools.

   The tools are all here, on the sheet they actually run on.
   The pile opens at whichever row is being read, so that sheet
   is the one lying face up.
   ============================================================ */
type Layer = { stage: string; plain: string; note: string; line: string; mat: string; glyph: ReactNode };

/* top of the pile first */
const LAYERS: Layer[] = [
  {
    stage: "01", plain: "What people see", note: "the screen", mat: "m-screen",
    line: "The screens, and how they feel to use, on a laptop or on a phone.",
    glyph: <><rect x="12" y="16" width="76" height="68" rx="6" /><path d="M12 34h76M24 50h34M24 62h22" /><rect x="60" y="56" width="18" height="12" rx="3" /></>,
  },
  {
    stage: "03", plain: "How it thinks", note: "the thinking", mat: "m-think",
    line: "The AI inside it, with checks around it so an answer can be trusted rather than believed.",
    glyph: <path className="solid" d="M50 12c4 24 12 32 38 38-26 6-34 14-38 38-4-24-12-32-38-38 26-6 34-14 38-38z" />,
  },
  {
    stage: "02", plain: "What it remembers", note: "the memory", mat: "m-memory",
    line: "Where the information is kept, and how the right piece of it is found again.",
    glyph: <><ellipse cx="50" cy="26" rx="30" ry="11" /><path d="M20 26v48c0 6 13 11 30 11s30-5 30-11V26M20 50c0 6 13 11 30 11s30-5 30-11" /></>,
  },
  {
    stage: "04", plain: "What keeps it live", note: "always on", mat: "m-live",
    line: "The part that sends an update the moment it happens, so nobody has to refresh.",
    glyph: <path d="M10 54h18l8-26 12 48 10-34 6 12h26" />,
  },
  {
    stage: "05", plain: "How it reaches people", note: "out the door", mat: "m-people",
    line: "Onto the web and both app stores: signed in, deployed, and switched on.",
    glyph: <><circle cx="34" cy="34" r="12" /><path d="M12 80c0-14 10-24 22-24s22 10 22 24" /><circle cx="70" cy="42" r="9" /><path d="M60 80c0-10 6-18 14-18s14 8 14 18" /></>,
  },
];

export default function Stack() {
  const lay = useRef<HTMLDivElement | null>(null);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const [hot, setHot] = useState(-1);
  const [near, setNear] = useState(0);
  useDraw(lay, 0.86, 0.3, "--open");

  /* the row at the reading line, unless one is being pointed at */
  useEffect(() => {
    if (still()) return;
    const narrow = window.matchMedia("(max-width: 980px)");
    return onScroll(() => {
      const y = window.innerHeight * (narrow.matches ? 0.62 : 0.56);
      let n = 0;
      rows.current.forEach((el, i) => { if (el && el.getBoundingClientRect().top < y) n = i; });
      setNear(n);
    });
  }, []);

  const on = hot >= 0 ? hot : near;
  const last = LAYERS.length - 1;

  return (
    <section className="sk pg" id="stack" data-nav="stack" aria-label="Stack">
      <div className="sk-lay" ref={lay}>
        <div className="sk-draw" aria-hidden="true">
          <div className={"xs" + (on > 0 ? " split" : "")}>
            <i className="xs-guide g1" /><i className="xs-guide g2" /><i className="xs-guide g3" />
            <div className="xs-rot">
              {LAYERS.map((l, i) => (
                <div key={l.stage} className={"xs-sheet " + l.mat + (on === i ? " on" : "") + (i < on ? " up" : "")} style={{ "--k": last - i } as CSSProperties}>
                  <svg viewBox="0 0 100 100">{l.glyph}</svg>
                </div>
              ))}
            </div>
            {LAYERS.map((l, i) => (
              <span key={l.stage} className={"xs-tag" + (on === i ? " on" : "") + (i < on ? " up" : "")} style={{ "--k": last - i } as CSSProperties}>{l.note}</span>
            ))}
          </div>
          <p className="sk-cap">one product, taken apart</p>
        </div>

        <div className="sk-read">
          <Say
            say={sections.stack.say}
            sub="Every tool I work with, placed at the layer it actually runs on, and each layer named for what it does for the person using it."
          />
          <ol className="sk-list">
            {LAYERS.map((l, i) => {
              const st = stages.find((s) => s.n === l.stage);
              const groups = (st?.groups ?? []).filter((g) => g.k !== "Shipped in");
              return (
                <li
                  key={l.stage}
                  ref={(el) => { rows.current[i] = el; }}
                  className={on === i ? "on" : ""}
                  onMouseEnter={() => setHot(i)}
                  onMouseLeave={() => setHot(-1)}
                >
                  <span className={"sk-sw " + l.mat} aria-hidden="true" />
                  <div className="sk-what">
                    <h3>{l.plain}</h3>
                    <em>{l.note}</em>
                    <p>{l.line}</p>
                  </div>
                  <div className="sk-tools">
                    {groups.map((g) => (
                      <div key={g.k}>
                        <span className="sk-k">{g.k}</span>
                        <ul className="tags">{g.items.map((t) => <li key={t}>{t}</li>)}</ul>
                      </div>
                    ))}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
