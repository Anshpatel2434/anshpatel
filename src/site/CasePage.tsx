import { useEffect } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { bySlug, catalogue } from "../data/projects";
import Foot from "./Foot";
import TurnPlate from "./Plate";
import TopBar from "./TopBar";
import "../styles/paint.css";
import "../styles/site.css";

/* ============================================================
   ONE PROJECT

   The page a project's name opens. It answers three things in
   order — what was wrong, what I decided, what that decision
   cost to build — and only then offers the repository, as a
   button you choose to press.
   ============================================================ */
export default function CasePage() {
  const { slug } = useParams();
  const p = slug ? bySlug(slug) : undefined;

  useEffect(() => { if (p) document.title = `${p.name} — Ansh Patel`; }, [p]);

  if (!p) return <Navigate to="/work" replace />;
  const next = catalogue[(catalogue.indexOf(p) + 1) % catalogue.length];

  return (
    <div className="st cs">
      <TopBar />
      <main className="st-main">
      <article className="pg">
        <header className="cs-head">
          <Link className="cs-back" to="/work#systems">All the work</Link>
          <p className="when">
            <em className={"stp" + (p.shipped ? " ok" : "")}>{p.shipped ? "Deployed" : "Never shipped"}</em>
            {p.year}
            {p.context && (<><i aria-hidden="true" />{p.context}</>)}
          </p>
          <h1 className="cs-h">{p.name}</h1>
          <p className="cs-lead">{p.blurb}</p>
          <p className="cs-acts">
            {p.live && (
              <a className="pa-btn" href={p.live} target="_blank" rel="noopener noreferrer">
                Open {p.liveLabel} <i aria-hidden="true">↗</i>
              </a>
            )}
            <a className="lnk" href={p.repo} target="_blank" rel="noopener noreferrer">Read the source on GitHub</a>
          </p>
        </header>

        <div className="cs-plate">
          <TurnPlate project={p} auto={false} />
          {p.marks && (
            <ol className="ld-says cs-says">
              {p.marks.map((m, n) => <li key={m.say}><b>{n + 1}</b>{m.say}</li>)}
            </ol>
          )}
        </div>

        {p.question && (
          <section className="cs-ask">
            <p className="cs-k">The question it was built to answer</p>
            <p className="cs-q">{p.question}</p>
            <p className="cs-a">{p.answer}</p>
          </section>
        )}

        <section className="cs-two">
          <div>
            <h2 className="cs-k">What was wrong</h2>
            <p>{p.problem}</p>
          </div>
          <div>
            <h2 className="cs-k">The decision</h2>
            <p>{p.decision}</p>
          </div>
        </section>

        <section className="cs-build">
          <h2 className="cs-k">What that meant building</h2>
          <ol>
            {p.build.map((b, i) => (
              <li key={i}><span>{String(i + 1).padStart(2, "0")}</span><p>{b}</p></li>
            ))}
          </ol>
        </section>

        <section className="cs-stack">
          <h2 className="cs-k">What it runs on</h2>
          <dl>
            {p.stack.map((g) => (
              <div key={g.k}>
                <dt>{g.k}</dt>
                <dd><ul className="tags">{g.items.map((it) => <li key={it}>{it}</li>)}</ul></dd>
              </div>
            ))}
          </dl>
        </section>

        <nav className="cs-next" aria-label="More">
          <Link to={"/work/" + next.slug}>
            <span>Next</span>
            <strong>{next.name}</strong>
          </Link>
          <Link to="/work">
            <span>Or</span>
            <strong>All the work</strong>
          </Link>
        </nav>
      </article>
      </main>
      <Foot />
    </div>
  );
}
