import { useEffect, useMemo, useRef, useState } from "react";
import { projects } from "../data/projects";
import Skinrock from "../assets/design/skinrock.jpg";
import Truvolt from "../assets/design/truvolt.jpg";
import Seoul from "../assets/design/seoulceuticals.jpg";
import PrefDigi from "../assets/design/prefdigihub.jpg";
import "../styles/next.css";

/* ============================================================
   THE DOSSIER — a prototype of a different home page

   What it is arguing, in one sentence: the home page is about
   the person, and the work is an index at the bottom of it.

   The three devices, each lifted from somewhere that already
   proves it works:

     THE RECORD    martinfoucaut.com — a bordered table of
                   facts about a person, no project images at
                   all, the work behind a single link. The
                   strongest answer found to "my portfolio,
                   not my works' portfolio".

     THE DENSITY   ozgur.ca and sive.rs — the visitor chooses
                   how much of you they want. "Me in ten
                   seconds" is a real section on sive.rs.

     THE MARGINS   carterogunsola.com and adrienquechon.com —
                   live numbers running down the edges. It
                   proves the site is engineered without the
                   site ever saying so.

   And one thing that is not borrowed: the index. Every piece
   of work on one dated list, equal footing, no featured entry
   and no hero image, with a KIND column that lets a client
   say "sites" or "systems" without the page becoming a shop.
   The screenshot arrives only when a row is reached for.
   ============================================================ */

type Density = "express" | "compact" | "full";
type Ground = "bone" | "sage" | "slate" | "paper";

const GROUNDS: { k: Ground; swatch: string; say: string }[] = [
  { k: "bone", swatch: "#EDEAE3", say: "Bone" },
  { k: "sage", swatch: "#DDE2D6", say: "Sage" },
  { k: "slate", swatch: "#C9C9C6", say: "Slate" },
  { k: "paper", swatch: "#FBFBFA", say: "Paper" },
];

/* ---------- the record ----------
   Nothing here is invented. Every line is already somewhere in
   profile.ts or on the resume; the change is that it is the
   page rather than a panel on an /about route nobody opens.

   `tier` is what the density control reads: 1 is the ten-second
   version, 2 fills it in, 3 adds the margin annotations. */
type Fact = {
  k: string;
  v: string;
  sub?: string;
  note?: string;
  tier: 1 | 2;
};

const RECORD: Fact[] = [
  {
    k: "Currently",
    v: "Open to full-time roles, contract work and one-off builds",
    sub: "Comfortable being the only engineer on something — which is how most of the list below got made.",
    note: "Ahmedabad or remote",
    tier: 1,
  },
  {
    k: "Based",
    v: "Ahmedabad, Gujarat, India",
    sub: "23.02°N 72.57°E · IST, UTC+5:30",
    note: "Clock, right margin",
    tier: 1,
  },
  {
    k: "Trained",
    v: "B.E. Computer Science Engineering",
    sub: "Lok Jagruti Institute of Engineering and Technology",
    note: "Aug 2022 — Jul 2026",
    tier: 2,
  },
  {
    k: "Employed",
    v: "Glitch Over — React Native Developer",
    sub: "Unlock Discounts — Full Stack Developer",
    note: "Dec 2024 — Feb 2025\nOct — Dec 2024",
    tier: 2,
  },
  {
    k: "Competed",
    v: "Tic-Tech-Toe ’24, DAIICT — top 14 of 100+ teams",
    sub: "Hackout ’24, DAIICT — built and deployed inside 48 hours",
    note: "Sep 2024\nAug 2024",
    tier: 2,
  },
  {
    k: "Made",
    v: "Ten things — three products, four sites, three prototypes",
    sub: "All of them below, on one list, in the order they happened.",
    note: "Index follows",
    tier: 1,
  },
  {
    k: "Builds with",
    v: "TypeScript · React · React Native · Python · Django · Node · Postgres",
    sub: "Plus the AI layer: retrieval, agents and the harnesses that check them.",
    note: "Full stack, both ends",
    tier: 2,
  },
  {
    k: "Method",
    v: "Directs coding agents inside verification-driven loops",
    sub: "An agent nobody checks is a faster way to ship a bug.",
    note: "Claude Code, Cursor",
    tier: 2,
  },
  {
    k: "Reachable",
    v: "ansh.worksocial@gmail.com",
    sub: "github.com/Anshpatel2434 · linkedin.com/in/anshpatel2434",
    note: "Replies same day",
    tier: 1,
  },
];

/* ---------- the index ----------
   The four client sites join the six products and prototypes on
   one list. KIND is the only thing separating them, and it is a
   column rather than a section, so nothing is ranked.

   The sites have no date on them yet — Ansh has not given me
   one — so they carry an em dash rather than a guess. */
type Entry = {
  name: string;
  when: string;
  sort: number;
  kind: "Product" | "Site" | "Prototype";
  blurb: string;
  href: string;
  shot?: string;
  host?: string;
};

const SITES: Entry[] = [
  {
    name: "Skinrock",
    when: "—",
    sort: 999902,
    kind: "Site",
    blurb:
      "Natural stone veneer thin enough to pass light. The material had to be the argument, so the type sits over it rather than beside it.",
    href: "https://skinrock-kohl.vercel.app/",
    shot: Skinrock,
    host: "skinrock-kohl.vercel.app",
  },
  {
    name: "Truvolt Engineering",
    when: "—",
    sort: 999901,
    kind: "Site",
    blurb:
      "Transformers up to 66 kV for industry in nine countries. A 55-year-old manufacturer that needed to read as precise, not as old.",
    href: "https://truvolt.vercel.app/",
    shot: Truvolt,
    host: "truvolt.vercel.app",
  },
  {
    name: "SeoulCeuticals",
    when: "—",
    sort: 999900,
    kind: "Site",
    blurb:
      "Korean-inspired skincare. Editorial typography carrying a catalogue — the serif italic is doing the work a product photo usually does.",
    href: "https://siddhant449.github.io/nutraceuticals/",
    shot: Seoul,
    host: "siddhant449.github.io",
  },
  {
    name: "Pref Digi Hub",
    when: "—",
    sort: 999899,
    kind: "Site",
    blurb:
      "A growth agency selling findability. The hero is an illustrated crowd walking past, and one of them is you.",
    href: "https://prefdigihub.vercel.app/",
    shot: PrefDigi,
    host: "prefdigihub.vercel.app",
  },
];

function entries(): Entry[] {
  const mine: Entry[] = projects.map((p) => ({
    name: p.name,
    when: p.year.replace(/^\w+ /, ""),
    sort: p.when,
    kind: p.shipped ? "Product" : "Prototype",
    blurb: p.blurb,
    href: "/project/" + p.slug,
    shot: p.coverLive,
    host: p.liveLabel || "not deployed",
  }));
  return [...SITES, ...mine].sort((a, b) => b.sort - a.sort);
}

export default function NextHome() {
  const [density, setDensity] = useState<Density>("compact");
  const [ground, setGround] = useState<Ground>("bone");
  const [kind, setKind] = useState<"All" | Entry["kind"]>("All");
  const [peek, setPeek] = useState<Entry | null>(null);
  const [clock, setClock] = useState("");
  const [tele, setTele] = useState({ fps: 0, kb: 0, ms: 0 });
  const [loading, setLoading] = useState(true);
  const [count, setCount] = useState(0);

  const all = useMemo(entries, []);
  const shown = useMemo(
    () => (kind === "All" ? all : all.filter((e) => e.kind === kind)),
    [all, kind],
  );

  /* ---------- the loader ----------
     Identity and a number, which is the shape every loader in
     the survey had. Once a session: a loader you have already
     watched is an obstacle, not an entrance. */
  const seen = useRef(false);
  useEffect(() => {
    try {
      seen.current = sessionStorage.getItem("nx-seen") === "1";
    } catch {
      seen.current = false;
    }
    if (seen.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLoading(false);
      setCount(100);
      return;
    }
    const started = performance.now();
    let raf = 0;
    const tick = () => {
      const t = Math.min(1, (performance.now() - started) / 1150);
      /* eased so it decelerates into 100 rather than snapping */
      setCount(Math.round((1 - Math.pow(1 - t, 3)) * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
      else {
        try {
          sessionStorage.setItem("nx-seen", "1");
        } catch {
          /* private window — the loader simply runs again */
        }
        setLoading(false);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  /* The page paints its own ground, but the document behind it
     is still the live site's parchment, which shows through on
     an overscroll. Borrow the body for as long as we are here. */
  useEffect(() => {
    const was = document.body.style.background;
    const bg = GROUNDS.find((g) => g.k === ground)?.swatch;
    if (bg) document.body.style.background = bg;
    return () => {
      document.body.style.background = was;
    };
  }, [ground]);

  /* ---------- his hour, not yours ---------- */
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const go = () => setClock(fmt.format(new Date()));
    go();
    const id = window.setInterval(go, 1000);
    return () => window.clearInterval(id);
  }, []);

  /* ---------- the margins tell the truth ----------
     Real frame rate, real transferred bytes, real load time.
     Nothing on the page claims to be well built; the numbers
     are just there, and a visitor who cares will read them. */
  useEffect(() => {
    let frames = 0;
    let since = performance.now();
    let raf = 0;
    const loop = () => {
      frames++;
      const now = performance.now();
      if (now - since >= 1000) {
        const fps = Math.round((frames * 1000) / (now - since));
        frames = 0;
        since = now;
        setTele((was) => ({ ...was, fps }));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const measure = () => {
      const res = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
      const nav = performance.getEntriesByType("navigation")[0] as
        | PerformanceNavigationTiming
        | undefined;
      const bytes =
        res.reduce((n, r) => n + (r.transferSize || 0), 0) + (nav?.transferSize || 0);
      setTele((was) => ({
        ...was,
        kb: Math.round(bytes / 1024),
        ms: Math.round(nav?.domContentLoadedEventEnd || performance.now()),
      }));
    };
    const id = window.setTimeout(measure, 600);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(id);
    };
  }, []);

  const facts = RECORD.filter((f) => (density === "express" ? f.tier === 1 : true));

  return (
    <div className="nx" data-ground={ground}>
      {/* ---------- loader ---------- */}
      <div className={"nx-load" + (loading ? "" : " off")} aria-hidden="true">
        <span className="nx-load-name">Ansh Patel</span>
        <span className="nx-load-n">{String(count).padStart(3, "0")}</span>
        <span className="nx-load-bar" style={{ width: count + "%" }} />
      </div>

      {/* ---------- margins ---------- */}
      <div className="nx-margin nx-margin-l" aria-hidden="true">
        <span>Ahmedabad · 23.02°N 72.57°E</span>
      </div>
      <div className="nx-margin nx-margin-r" aria-hidden="true">
        <span>IST {clock} · {tele.fps} fps</span>
      </div>

      <div className="nx-sheet">
        {/* ---------- top ---------- */}
        <header className="nx-top">
          <span className="nx-sig">Ansh Patel</span>

          {/* One word each. Every premium portfolio in the survey
              named its sections this way; the live site names them
              in sentences, which reads as a magazine. */}
          <nav className="nx-nav">
            <a href="#record">Record</a>
            <a href="#index">Index</a>
            <a href="#reach">Contact</a>
          </nav>

          <div className="nx-ctl">
            <div className="nx-seg" role="group" aria-label="How much detail">
              {(["express", "compact", "full"] as Density[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={density === d}
                  onClick={() => setDensity(d)}
                >
                  {d}
                </button>
              ))}
            </div>
            <div className="nx-swatches" role="group" aria-label="Ground">
              {GROUNDS.map((g) => (
                <button
                  key={g.k}
                  type="button"
                  className="nx-swatch"
                  style={{ background: g.swatch }}
                  aria-label={g.say}
                  aria-pressed={ground === g.k}
                  onClick={() => setGround(g.k)}
                />
              ))}
            </div>
          </div>
        </header>

        {/* ---------- the opening ----------
            A plain first-person sentence, which is what nearly
            every person-first homepage in the survey opened with.
            No tagline, no role title, no "Design Engineer". */}
        <section className="nx-open">
          <h1>
            I’m Ansh. I build the screen you use{" "}
            <em>and the system underneath it.</em>
          </h1>
          {density !== "express" && (
            <p className="nx-said">
              Which means what I make is finished when it works, not when it is handed
              to somebody else. Ahmedabad, India — open to full-time roles, contract
              work, and one-off builds.
            </p>
          )}
        </section>

        {/* ---------- the record ---------- */}
        <section id="record">
          <div className="nx-band">
            <p className="nx-mono">Record</p>
            <p className="nx-mono">
              {density === "express" ? "The ten-second version" : "Updated Nov 2026"}
            </p>
          </div>

          <dl className="nx-rec">
            {facts.map((f) => (
              <div className="nx-row" key={f.k}>
                <dt>{f.k}</dt>
                <dd>
                  {f.v}
                  {density !== "express" && f.sub && <small>{f.sub}</small>}
                </dd>
                {density === "full" && (
                  <p className="nx-note">
                    {f.note?.split("\n").map((l, i) => (
                      <span key={i}>
                        {i > 0 && <br />}
                        {l}
                      </span>
                    ))}
                  </p>
                )}
              </div>
            ))}
          </dl>
        </section>

        {/* ---------- the index ---------- */}
        <section className="nx-idx" id="index">
          <div className="nx-band">
            <p className="nx-mono">Index</p>
            <div className="nx-kinds">
              {(["All", "Product", "Site", "Prototype"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  className="nx-kind"
                  aria-pressed={kind === k}
                  onClick={() => setKind(k)}
                >
                  {k === "All" ? `All ${all.length}` : k}
                </button>
              ))}
            </div>
          </div>

          <ul className="nx-list">
            {shown.map((e) => {
              const out = e.href.startsWith("http");
              return (
                <li className="nx-item" key={e.name}>
                  <a
                    className="nx-ent"
                    href={e.href}
                    target={out ? "_blank" : undefined}
                    rel={out ? "noreferrer" : undefined}
                    onMouseEnter={() => setPeek(e)}
                    onFocus={() => setPeek(e)}
                    onMouseLeave={() => setPeek(null)}
                    onBlur={() => setPeek(null)}
                  >
                    <span className="nx-when">{e.when}</span>
                    <span className="nx-name">{e.name}</span>
                    {/* The line sits in its own column rather than
                        under the name, so the row reaches the right
                        edge instead of stopping a third of the way
                        across and leaving the page looking unfinished. */}
                    {density !== "express" && <span className="nx-blurb">{e.blurb}</span>}
                    <span className="nx-role">{e.kind}</span>
                    <span className="nx-arrow" aria-hidden="true">
                      {out ? "↗" : "→"}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ---------- telemetry ---------- */}
        <footer className="nx-foot" id="reach">
          <div className="nx-tele">
            <span>
              Frame <b>{tele.fps} fps</b>
            </span>
            <span>
              Weight <b>{tele.kb} KB</b>
            </span>
            <span>
              Ready <b>{tele.ms} ms</b>
            </span>
            <span>
              Local <b>{clock} IST</b>
            </span>
          </div>
          <div className="nx-tele">
            <span>
              <b>
                <a href="mailto:ansh.worksocial@gmail.com">Email</a>
              </b>
            </span>
            <span>
              <b>
                <a href="https://github.com/Anshpatel2434" target="_blank" rel="noreferrer">
                  GitHub
                </a>
              </b>
            </span>
            <span>
              <b>
                <a
                  href="https://www.linkedin.com/in/anshpatel2434"
                  target="_blank"
                  rel="noreferrer"
                >
                  LinkedIn
                </a>
              </b>
            </span>
          </div>
        </footer>
      </div>

      {/* ---------- the thumbnail ----------
         Deliberately the last thing to arrive. Ansh's note: once
         they have read the name and what it does, if they are
         curious, then they see the picture. */}
      <figure className={"nx-thumb" + (peek ? " on" : "")} aria-hidden="true">
        {peek?.shot && <img src={peek.shot} alt="" />}
        <figcaption>
          <span>{peek?.name}</span>
          <span>{peek?.host}</span>
        </figcaption>
      </figure>
    </div>
  );
}
