import { useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { sections } from "../data/profile";
import { catalogue, featured, type Project } from "../data/projects";
import Say from "./Say";
import Vignette from "./Vignette";
import { useDraw } from "./util";

/* ============================================================
   HOW IT WORKS — two drawings that are built as you arrive

   The two that carry the name, side by side and at the size of
   everything else on the page. Each is a sheet with the product
   pencilled on it; reaching it builds it, and the three claims
   it has to earn are pinned to the places they are made. Under
   the sheet: the name, what it is, the claims in words, and the
   way in to how it was built.

   The other four are one link away, and say so.
   ============================================================ */
function Lead({ p, i }: { p: Project; i: number }) {
  const ref = useRef<HTMLLIElement | null>(null);
  const [lit, setLit] = useState(-1);
  useDraw(ref, 0.98, 0.3);

  return (
    <li className="ld" ref={ref} style={{ "--tilt": (i % 2 ? 0.7 : -0.8) + "deg" } as CSSProperties}>
      <Link className="ld-art" to={"/work/" + p.slug} aria-label={p.name + ": read how it was built"}>
        <Vignette slug={p.slug} lit={lit} />
      </Link>

      <p className="ld-k">
        <span>{String(i + 1).padStart(2, "0")}</span>
        <i aria-hidden="true" />
        {p.year}
        {p.live && (
          <>
            <i aria-hidden="true" />
            <a href={p.live} target="_blank" rel="noreferrer">{p.liveLabel} ↗</a>
          </>
        )}
      </p>

      <h3 className="ld-name">
        <Link to={"/work/" + p.slug}>
          <span className="ld-hollow" aria-hidden="true">{p.name}</span>
          <span className="ld-fill">{p.name}</span>
        </Link>
      </h3>
      <p className="ld-what">{p.blurb}</p>

      <ol className="ld-says">
        {(p.marks ?? []).map((m, n) => (
          <li
            key={m.say}
            className={lit === n ? "lit" : ""}
            onMouseEnter={() => setLit(n)}
            onMouseLeave={() => setLit(-1)}
          >
            <b>{n + 1}</b>
            {m.say}
          </li>
        ))}
      </ol>

      <p className="ld-stack">{p.stack.flatMap((g) => g.items).slice(0, 6).join(" · ")}</p>
      <Link className="lnk" to={"/work/" + p.slug}>Read how it was built</Link>
    </li>
  );
}

export default function Leads() {
  const rest = catalogue.filter((p) => !p.featured);
  return (
    <section className="lds pg" id="systems" data-nav="work" aria-label="Systems work">
      <Say note="how it works" say={sections.work.say} sub={sections.work.sub}>
        <Link className="more" to="/work#systems">
          <span className="more-n">{String(catalogue.length).padStart(2, "0")}</span>
          <span className="more-say">See all work</span>
          <i aria-hidden="true" />
        </Link>
      </Say>

      <ol className="ld-list">
        {featured.map((p, i) => <Lead key={p.slug} p={p} i={i} />)}
      </ol>

      {/* the four that are one link away, named rather than hidden */}
      <div className="rest">
        <p className="rest-say">and four more, one link away</p>
        <ul className="rest-row">
          {rest.map((p) => (
            <li key={p.slug}>
              <Link to={"/work/" + p.slug}>
                <strong>{p.name}</strong>
                <em className={"stp" + (p.shipped ? " ok" : "")}>{p.shipped ? "Live" : "Not shipped"}</em>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
