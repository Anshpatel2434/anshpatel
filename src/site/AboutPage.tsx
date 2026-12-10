import { Link } from "react-router-dom";
import { about, education, identity, links, roles } from "../data/profile";
import Portrait from "../assets/images/ansh-portrait.jpg";
import Foot from "./Foot";
import Say from "./Say";
import TopBar from "./TopBar";
import { MAIL } from "./util";
import "../styles/paint.css";
import "../styles/site.css";

/* ============================================================
   WHO YOU WOULD BE HIRING

   The home page says this in a paragraph that fills in as it is
   read. This is the long version, and the only screen on the
   site where there is a photograph at a size a person can
   actually see — which is the whole reason the page exists.

   Portrait on the left and it stays there while the writing
   moves, so the face is in view for the whole read rather than
   scrolling away in the first second.
   ============================================================ */

export default function AboutPage() {
  return (
    <div className="st ab">
      <TopBar />
      <main className="st-main">
        <header className="ab-head pg">
          <Say
            as="h1"
            note="who you would be hiring"
            say="I'm Ansh Patel."
            sub={about.lead}
          />
        </header>

        <section className="ab-body pg" aria-label="About">
          <figure className="ab-por">
            <img
              src={Portrait}
              alt="Ansh Patel"
              width={631}
              height={789}
            />
            <figcaption>
              {identity.city}, {identity.region}
              <i aria-hidden="true" />
              {identity.role}
            </figcaption>
          </figure>

          <div className="ab-text">
            {about.body.map((para, i) => (
              <p key={i}>{para}</p>
            ))}

            <p className="ab-cta">
              <a className="pa-btn" href={"mailto:" + MAIL}>
                Start a project <i aria-hidden="true">→</i>
              </a>
              <Link className="pa-link" to="/work">See the work</Link>
            </p>
          </div>
        </section>

        <section className="ab-facts pg" aria-label="The short version">
          <dl>
            {about.facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
            <div>
              <dt>Degree</dt>
              <dd>
                {education.degree}, {education.school}
              </dd>
            </div>
            <div>
              <dt>Worked at</dt>
              <dd>{roles.map((r) => r.company).join(" · ")}</dd>
            </div>
            <div>
              <dt>Elsewhere</dt>
              <dd className="ab-el">
                <a href={links.github} target="_blank" rel="noreferrer">GitHub</a>
                <a href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
                <a href={links.resume} target="_blank" rel="noreferrer">Résumé</a>
              </dd>
            </div>
          </dl>
        </section>
      </main>
      <Foot />
    </div>
  );
}
