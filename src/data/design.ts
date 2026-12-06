import truvolt from "../assets/design/truvolt-top.jpg";
import truvoltSketch from "../assets/design/truvolt-sketch.jpg";
import skinrock from "../assets/design/skinrock-top.jpg";
import skinrockSketch from "../assets/design/skinrock-sketch.jpg";
import seoul from "../assets/design/seoulceuticals-top.jpg";
import seoulSketch from "../assets/design/seoulceuticals-sketch.jpg";
import pref from "../assets/design/prefdigihub-top.jpg";
import prefSketch from "../assets/design/prefdigihub-sketch.jpg";

/* ============================================================
   THE DESIGN WORK

   Four client sites, designed and built as one half of a
   two-person team. Each has the real first screen and a pencil
   drawing of that same screen, so the page can show it drawn
   and then show it painted.

   Nothing here is dated yet: the dates are still to come.
   A site with no `live` simply has no link drawn.
   ============================================================ */

export type Site = {
  slug: string;
  name: string;
  kind: string;
  place: string;
  line: string;
  live?: string;
  shot: string;
  sketch: string;
};

export const sites: Site[] = [
  {
    slug: "truvolt",
    name: "Truvolt",
    kind: "Industrial manufacturing",
    place: "Kolkata, India",
    line: "A transformer maker's site: the range, the standards it is tested to, and one clear way to send an enquiry.",
    live: "https://truvolt.vercel.app/",
    shot: truvolt,
    sketch: truvoltSketch,
  },
  {
    slug: "skinrock",
    name: "Skinrock",
    kind: "Architectural materials",
    place: "Switzerland",
    line: "Real stone, thin enough to bend. Nobody believes that from a sentence, so the site shows it.",
    live: "https://skinrock-kohl.vercel.app/",
    shot: skinrock,
    sketch: skinrockSketch,
  },
  {
    slug: "seoulceuticals",
    name: "SeoulCeuticals",
    kind: "Skincare e-commerce",
    place: "United States",
    line: "A storefront where the formula, the routine and the questions people ask each get a screen of their own.",
    live: "https://siddhant449.github.io/nutraceuticals/",
    shot: seoul,
    sketch: seoulSketch,
  },
  {
    slug: "prefdigihub",
    name: "Pref Digi Hub",
    kind: "Digital growth agency",
    place: "India and UAE",
    line: "A growth agency that explains search, and AI search, to a business owner in plain words.",
    live: "https://prefdigihub.vercel.app/",
    shot: pref,
    sketch: prefSketch,
  },
];
