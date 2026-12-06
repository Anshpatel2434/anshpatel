import { useEffect, useRef, useState, type ReactNode } from "react";
import { awards, education, roles, sections, type Role } from "../data/profile";
import Say from "./Say";
import { clamp, onScroll, still, useShown } from "./util";

/* ============================================================
   EXPERIENCE — one pencil line, with the years hung on it

   The degree is not an entry; it is the line itself, from the
   month it started to the month it ended, and everything else
   was done somewhere along it. So the line is drawn as it is
   read, top to bottom, and each thing on it lights as the line
   reaches it — and goes out again on the way back up.

   An internship shows what a reader checks first: who, as what,
   for how long, where, and with what. The account of the work
   is a page folded behind it, for whoever wants to open it.

   The hackathons are tickets, because that is what forty-eight
   hours is: you are let in, and then it is over.
   ============================================================ */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* "Mon YYYY" as a month index; the data says both "Feb 2025" and "July 2026" */
function at(v: string) {
  const [m, y] = v.trim().split(/\s+/);
  const i = MONTHS.indexOf((m || "").slice(0, 3));
  return i < 0 ? 0 : Number(y) * 12 + i;
}
function held(from: string, to: string) {
  const n = at(to) - at(from) + 1;
  return n < 12 ? `${n} months` : `${Math.round((n / 12) * 10) / 10} years`;
}

function Row({ kind, when, children }: { kind: string; when: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLLIElement | null>(null);
  const on = useShown(ref, 0.7);
  return (
    <li ref={ref} className={"tl-row " + kind + (on ? " in" : "")}>
      <p className="tl-when">{when}</p>
      <span className="tl-dot" aria-hidden="true" />
      <div className="tl-main">{children}</div>
    </li>
  );
}

function Job({ r }: { r: Role }) {
  const [open, setOpen] = useState(false);
  const id = "did-" + r.company.replace(/\W+/g, "-").toLowerCase();
  return (
    <Row
      kind={"tl-job" + (open ? " open" : "")}
      when={<><time>{r.from}</time><i aria-hidden="true" /><time>{r.to}</time></>}
    >
      <div className="tl-head">
        <div>
          <h3>{r.company}</h3>
          <p className="tl-role">{r.title}</p>
        </div>
        <p className="tl-facts">
          <em className="stp big">{held(r.from, r.to)}</em>
          <span>{r.place}</span>
        </p>
      </div>
      <ul className="tags">{r.stack.map((t) => <li key={t}>{t}</li>)}</ul>

      <button
        type="button"
        className="tl-more"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        <i aria-hidden="true" />
        {open ? "fold it away" : "what I did there"}
      </button>
      <div className="tl-fold" id={id}>
        <div className="tl-fold-in">
          <ul className="tl-log">
            {r.bullets.map((b) => <li key={b}>{b}</li>)}
          </ul>
        </div>
      </div>
    </Row>
  );
}

export default function Log() {
  const paid = [...roles].sort((a, b) => at(b.from) - at(a.from));
  const hacks = [...awards].sort((a, b) => at(b.from) - at(a.from));
  const line = useRef<HTMLOListElement | null>(null);

  const now = new Date().getFullYear() * 12 + new Date().getMonth();
  const done = now >= at(education.graduating);
  const hosts = Array.from(new Set(awards.map((a) => a.host))).join(" and ");

  /* the line is drawn down to wherever the reading has got to */
  useEffect(() => {
    const el = line.current;
    if (!el) return;
    if (still()) { el.style.setProperty("--draw", "1"); return; }
    return onScroll(() => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--draw", clamp((window.innerHeight * 0.7 - r.top) / r.height).toFixed(3));
    });
  }, []);

  return (
    <section className="lg pg" id="experience" data-nav="experience" aria-label="Experience">
      <Say say={sections.experience.say} sub={sections.experience.sub}>
        <p className="lg-count">
          <span><b>{roles.length}</b> internships</span>
          <span><b>{awards.length}</b> hackathons</span>
          <span><b>1</b> degree</span>
        </p>
      </Say>

      <ol className="tl" ref={line}>
        <Row kind="tl-cap" when={<time>{education.graduating}</time>}>
          <p className="tl-deg">
            <strong>{education.degree}</strong>
            <span>{education.school}, {education.place}</span>
            <em className="stp ok">{done ? "Graduated" : "Graduating"}</em>
          </p>
        </Row>

        {paid.map((r) => <Job key={r.company} r={r} />)}

        <Row
          kind="tl-hack"
          when={<><time>{hacks[hacks.length - 1].from}</time><i aria-hidden="true" /><time>{hacks[0].to}</time></>}
        >
          <p className="tl-kind">{awards.length === 2 ? "two" : awards.length} hackathons at {hosts}, forty-eight hours each</p>
          <ul className="tl-tix">
            {hacks.map((a) => (
              <li className="tix" key={a.name}>
                <div className="tix-main">
                  <p className="when">{a.host}<i aria-hidden="true" /><time>{a.from}</time></p>
                  <h3>{a.name}</h3>
                  <p className="tix-res">{a.result}</p>
                  {a.stack && <ul className="tags">{a.stack.map((t) => <li key={t}>{t}</li>)}</ul>}
                </div>
                <p className="tix-stub"><span>48</span><em>hours</em></p>
              </li>
            ))}
          </ul>
        </Row>

        <Row kind="tl-cap" when={<time>{education.started}</time>}>
          <p className="tl-kind">where the line starts: first year of the degree</p>
        </Row>
      </ol>
    </section>
  );
}
