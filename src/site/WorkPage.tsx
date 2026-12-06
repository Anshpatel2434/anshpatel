import { useEffect } from "react";
import { Link } from "react-router-dom";
import { sites } from "../data/design";
import { sections } from "../data/profile";
import { alsoShipped, featured, projects, unshipped, type Project } from "../data/projects";
import Compare from "./Compare";
import Foot from "./Foot";
import Say from "./Say";
import TopBar from "./TopBar";
import { go } from "./util";
import "../styles/paint.css";
import "../styles/site.css";

/* ============================================================
   ALL THE WORK, IN ITS TWO KINDS

   The home page shows the main pieces. This is everything: the
   four sites behind one door, the six products behind the other,
   and each one opens the thing itself.
   ============================================================ */
function Row({ p, n }: { p: Project; n: number }) {
  return (
    <li className="cat">
      <Link to={"/work/" + p.slug}>
        <span className="cat-n">{String(n).padStart(2, "0")}</span>
        <span className="cat-main">
          <strong>{p.name}</strong>
          <span className="cat-meta">
            {p.year}{p.context ? " · " + p.context : ""}
          </span>
        </span>
        <span className="cat-say">
          {p.question ? (
            <>
              <q>{p.question}</q>
              <span>{p.answer}</span>
            </>
          ) : (
            <span>{p.blurb}</span>
          )}
        </span>
        <span className="cat-shot">
          <img src={p.coverLive} alt="" loading="lazy" decoding="async" />
          <em className={"stp" + (p.shipped ? " ok" : "")}>{p.shipped ? "Live" : "Not shipped"}</em>
        </span>
      </Link>
    </li>
  );
}

export default function WorkPage() {
  useEffect(() => { document.title = "Work — Ansh Patel"; }, []);
  const shipped = [...featured, ...alsoShipped];

  return (
    <div className="st wk">
      <TopBar />
      <main className="st-main">
      <header className="wk-head pg">
        <Say
          as="h1"
          note="two kinds of work, same hands"
          say="Everything I have built."
          sub="The sites are client work, designed and built as one half of a two-person team. The products are mine from the empty repository up. Every name opens the thing itself."
        />
        <nav className="wk-doors" aria-label="The two kinds of work">
          <a href="#design" onClick={(e) => go(e, "design")}>
            <em>how it looks</em><strong>Design</strong><span>{String(sites.length).padStart(2, "0")}</span>
          </a>
          <a href="#systems" onClick={(e) => go(e, "systems")}>
            <em>how it works</em><strong>Systems</strong><span>{String(projects.length).padStart(2, "0")}</span>
          </a>
        </nav>
      </header>

      <section className="wk-part pg" id="design" aria-label="Design work">
        <Say
          note="how it looks"
          say="The easy half, done properly."
          sub="Each one is here twice: the first screen as it was drawn, and the first screen as it was built. Drag the line between them."
        />
        <ol className="wd-list">
          {sites.map((s, i) => (
            <li className={"wd" + (i % 2 ? " flip" : "")} key={s.slug}>
              <div className="wd-frame">
                <Compare shot={s.shot} sketch={s.sketch} name={s.name} />
              </div>
              <div className="wd-say">
                <p className="when">{s.kind}<i aria-hidden="true" />{s.place}</p>
                <h3>{s.name}</h3>
                <p className="wd-line">{s.line}</p>
                {s.live && (
                  <a className="lnk" href={s.live} target="_blank" rel="noreferrer">Open the live site</a>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="wk-part pg" id="systems" aria-label="Systems work">
        <Say note="how it works" say="The products, and what holds them up." sub="Three that are running where anyone can go and use them, then three that were built to work something out. Each one opens the problem, the decision, and what that decision meant building." />
        <ol className="cat-list">
          {shipped.map((p, i) => <Row key={p.slug} p={p} n={i + 1} />)}
        </ol>

        <div className="wk-break">
          <h3>{sections.cases.say}</h3>
          <p>{sections.cases.sub}</p>
        </div>
        <ol className="cat-list">
          {unshipped.map((p, i) => <Row key={p.slug} p={p} n={shipped.length + i + 1} />)}
        </ol>
      </section>

      </main>
      <Foot />
    </div>
  );
}
