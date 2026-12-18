import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { build as esbuild } from "esbuild";

/* ============================================================
   MAKING THE SITE READABLE WITHOUT JAVASCRIPT

   This is a client-rendered app, so a plain HTTP GET returned
   an empty <div id="root"> and nothing else. Every crawler,
   every link preview and every assistant asked to read the
   portfolio got the title and the meta description and stopped
   there — which is exactly what happened when one was asked to
   draft a resume from it.

   So the build now writes the content into the HTML itself:

     1. the whole portfolio as semantic markup inside #root,
        which React replaces the instant it mounts. It is the
        same content the app renders, not a summary, so there is
        nothing hidden and nothing to go stale.
     2. a schema.org Person block for search engines.
     3. /llms.txt — the same thing as plain text, which is the
        form an assistant handles best.

   The data is pulled straight from src/data at build time, so
   it cannot drift from what the site shows.
   ============================================================ */

/* The data modules import images, which esbuild has no loader
   for, so asset imports resolve to an empty string instead.
   Nothing here needs the pixels. */
const stubAssets = {
  name: "stub-assets",
  setup(b) {
    b.onResolve({ filter: /\.(jpe?g|png|webp|avif|svg|gif)$/ }, (a) => ({
      path: a.path,
      namespace: "stub-asset",
    }));
    b.onLoad({ filter: /.*/, namespace: "stub-asset" }, () => ({
      contents: 'export default ""',
    }));
  },
};

async function loadData() {
  const out = await esbuild({
    stdin: {
      contents: `
        export * from "./src/data/profile";
        export { projects } from "./src/data/projects";
        export { sites } from "./src/data/design";
      `,
      resolveDir: process.cwd(),
      loader: "ts",
    },
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
    plugins: [stubAssets],
    logLevel: "silent",
  });
  const code = out.outputFiles[0].text;
  const url =
    "data:text/javascript;base64," + Buffer.from(code).toString("base64");
  return import(url);
}

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/* strip the <b> and <i> the stack copy carries for the page */
const plain = (s) => String(s ?? "").replace(/<[^>]+>/g, "");

function buildSeed(d) {
  const { identity, links, about, education, offers, stages, roles, awards, projects, sites } = d;
  const p = [];

  p.push(`<h1>${esc(identity.name)}</h1>`);
  p.push(`<p>${esc(identity.role)} — ${esc(identity.city)}, ${esc(identity.region)}</p>`);
  p.push(`<p>${esc(about.lead)}</p>`);

  p.push(`<h2>About</h2>`);
  about.body.forEach((x) => p.push(`<p>${esc(x)}</p>`));
  p.push(
    `<ul>${about.facts.map((f) => `<li><strong>${esc(f.k)}:</strong> ${esc(f.v)}</li>`).join("")}</ul>`,
  );

  p.push(`<h2>What I do</h2><ul>`);
  offers.forEach((o) =>
    p.push(
      `<li><strong>${esc(o.title)}</strong> — ${esc(o.line)} <em>${esc(o.stack.join(", "))}</em></li>`,
    ),
  );
  p.push(`</ul>`);

  p.push(`<h2>Products</h2>`);
  projects.forEach((x) => {
    p.push(`<h3>${esc(x.name)}${x.context ? " — " + esc(x.context) : ""}</h3>`);
    p.push(
      `<p>${esc(x.year)}${x.shipped ? " · live" : " · not shipped"}${x.live ? ` · <a href="${esc(x.live)}">${esc(x.liveLabel || x.live)}</a>` : ""}${x.repo ? ` · <a href="${esc(x.repo)}">source</a>` : ""}</p>`,
    );
    p.push(`<p>${esc(x.blurb)}</p>`);
    if (x.problem) p.push(`<p><strong>Problem:</strong> ${esc(x.problem)}</p>`);
    if (x.decision) p.push(`<p><strong>Decision:</strong> ${esc(x.decision)}</p>`);
    if (x.build?.length)
      p.push(`<ul>${x.build.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`);
    if (x.stack?.length)
      p.push(
        `<p><strong>Built with:</strong> ${esc(x.stack.map((g) => g.items.join(", ")).join(", "))}</p>`,
      );
  });

  if (sites?.length) {
    p.push(`<h2>Client sites — design and build</h2>`);
    sites.forEach((s) => {
      p.push(`<h3>${esc(s.name)}</h3>`);
      p.push(
        `<p>${esc(s.kind)}${s.place ? " · " + esc(s.place) : ""}${s.live ? ` · <a href="${esc(s.live)}">${esc(s.live)}</a>` : ""}</p>`,
      );
      p.push(`<p>${esc(s.line)}</p>`);
    });
  }

  p.push(`<h2>Experience</h2>`);
  roles.forEach((r) => {
    p.push(`<h3>${esc(r.title)}, ${esc(r.company)}</h3>`);
    p.push(`<p>${esc(r.from)} – ${esc(r.to)} · ${esc(r.place)} · ${esc(r.stack.join(", "))}</p>`);
    p.push(`<ul>${r.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`);
  });

  p.push(`<h2>Hackathons</h2><ul>`);
  awards.forEach((a) =>
    p.push(
      `<li><strong>${esc(a.name)}</strong>, ${esc(a.host)}, ${esc(a.year)} — ${esc(a.result)}. ${esc(a.detail)}${a.stack ? " " + esc(a.stack.join(", ")) : ""}</li>`,
    ),
  );
  p.push(`</ul>`);

  p.push(`<h2>Education</h2>`);
  p.push(
    `<p>${esc(education.degree)}, ${esc(education.school)}, ${esc(education.place)} · ${esc(education.started)} – ${esc(education.graduating)}</p>`,
  );

  p.push(`<h2>Stack</h2>`);
  stages.forEach((s) => {
    p.push(`<h3>${esc(s.title)}</h3><p>${esc(plain(s.blurb))}</p>`);
    p.push(
      `<ul>${s.groups.map((g) => `<li><strong>${esc(g.k)}:</strong> ${esc(g.items.join(", "))}</li>`).join("")}</ul>`,
    );
  });

  p.push(`<h2>Contact</h2>`);
  p.push(
    `<ul><li>Email: <a href="mailto:${esc(identity.email)}">${esc(identity.email)}</a></li>` +
      `<li>GitHub: <a href="${esc(links.github)}">${esc(links.github)}</a></li>` +
      `<li>LinkedIn: <a href="${esc(links.linkedin)}">${esc(links.linkedin)}</a></li>` +
      `<li>Résumé: <a href="${esc(links.resume)}">${esc(links.resume)}</a></li></ul>`,
  );

  return p.join("\n");
}

function buildText(d) {
  const { identity, links, about, education, offers, roles, awards, projects, sites } = d;
  const L = [];
  L.push(`# ${identity.name}`);
  L.push(`${identity.role} — ${identity.city}, ${identity.region}`);
  L.push(`Email: ${identity.email} · GitHub: ${links.github} · LinkedIn: ${links.linkedin}`);
  L.push("", about.lead, "");
  L.push("## About", ...about.body, "");
  L.push("## Facts", ...about.facts.map((f) => `- ${f.k}: ${f.v}`), "");
  L.push("## What I do", ...offers.map((o) => `- ${o.title}: ${o.line} [${o.stack.join(", ")}]`), "");
  L.push("## Products");
  projects.forEach((x) => {
    L.push(
      `### ${x.name}${x.context ? " — " + x.context : ""} (${x.year}${x.shipped ? ", live" : ", not shipped"})`,
    );
    if (x.live) L.push(`Live: ${x.live}`);
    if (x.repo) L.push(`Source: ${x.repo}`);
    L.push(x.blurb);
    if (x.problem) L.push(`Problem: ${x.problem}`);
    if (x.decision) L.push(`Decision: ${x.decision}`);
    (x.build || []).forEach((b) => L.push(`- ${b}`));
    if (x.stack?.length)
      L.push(`Built with: ${x.stack.map((g) => g.items.join(", ")).join(", ")}`);
    L.push("");
  });
  if (sites?.length) {
    L.push("## Client sites — design and build");
    sites.forEach((s) => L.push(`- ${s.name} (${s.kind}${s.place ? ", " + s.place : ""}): ${s.line}${s.live ? " " + s.live : ""}`));
    L.push("");
  }
  L.push("## Experience");
  roles.forEach((r) => {
    L.push(`### ${r.title}, ${r.company} (${r.from} – ${r.to}, ${r.place})`);
    L.push(`Stack: ${r.stack.join(", ")}`);
    r.bullets.forEach((b) => L.push(`- ${b}`));
    L.push("");
  });
  L.push("## Hackathons");
  awards.forEach((a) => L.push(`- ${a.name}, ${a.host}, ${a.year} — ${a.result}. ${a.detail}`));
  L.push("");
  L.push("## Education");
  L.push(`${education.degree}, ${education.school}, ${education.place} (${education.started} – ${education.graduating})`);
  return L.join("\n");
}

function seoPlugin() {
  let data = null;
  return {
    name: "prerender-content",
    apply: "build",
    async buildStart() {
      data = await loadData();
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "llms.txt", source: buildText(data) });
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: "User-agent: *\nAllow: /\n",
      });
    },
    transformIndexHtml(html) {
      const { identity, links, about, education, roles } = data;
      const seed = buildSeed(data);

      const ld = {
        "@context": "https://schema.org",
        "@type": "Person",
        name: identity.name,
        jobTitle: identity.role,
        email: "mailto:" + identity.email,
        description: about.lead,
        address: {
          "@type": "PostalAddress",
          addressLocality: identity.city,
          addressRegion: identity.region,
        },
        sameAs: [links.github, links.linkedin],
        alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
        worksFor: roles.map((r) => ({ "@type": "Organization", name: r.company })),
      };

      return html
        .replace(
          /<meta\s+name="description"[\s\S]*?\/>/,
          `<meta name="description" content="${esc(about.lead)}" />`,
        )
        .replace(
          "</head>",
          `  <script type="application/ld+json">${JSON.stringify(ld)}</script>\n  </head>`,
        )
        .replace(
          '<div id="root"></div>',
          `<div id="root"><style>
    /* The seed is real content in the document, so on a slow
       connection it is what is on screen until the bundle
       arrives. It gets the page's own ground and type, so that
       moment reads as a plain version of the site rather than a
       broken one. Both the style and the markup are inside
       #root, so React clears them together when it mounts. */
    #seed { max-width: 74ch; margin: 0 auto; padding: 8vh 6vw; background: #e8e3d9;
      color: #14120f; font: 400 16px/1.62 "Archivo", ui-sans-serif, system-ui, sans-serif; }
    #seed h1 { font-size: clamp(34px, 6vw, 62px); line-height: 1; letter-spacing: -0.03em; margin: 0 0 0.3em; }
    #seed h2 { margin: 2.2em 0 0.5em; font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #6b6559; }
    #seed h3 { margin: 1.5em 0 0.2em; font-size: 19px; letter-spacing: -0.01em; }
    #seed p { margin: 0 0 0.8em; }
    #seed ul { margin: 0 0 1.1em; padding-left: 1.1em; }
    #seed li { margin-bottom: 0.3em; }
    #seed a { color: inherit; }
  </style><div id="seed">\n${seed}\n</div></div>`,
        );
    },
  };
}

export default defineConfig({
  plugins: [react(), seoPlugin()],
});
