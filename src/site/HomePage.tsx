import { useEffect, useRef, useState } from "react";
import Preloader from "../components/Preloader";
import TopBar from "./TopBar";
import Hero from "./Hero";
import About from "./About";
import Doors from "./Doors";
import Strip from "./Strip";
import Leads from "./Leads";
import Log from "./Log";
import Stack from "./Stack";
import Foot from "./Foot";
import "../styles/paint.css";
import "../styles/site.css";

/* ============================================================
   THE HOME PAGE, IN ORDER — and what each part is made of

     1  who            a brush on a sheet of pencil
     2  in sentences   words that take ink; a painted wall
     3  two doors      hollow type, painted in
     4  how it looks   prints taped in a row that slides
     5  how it works   two drawings that are built as you arrive
     6  experience     one pencil line with the years hung on it
     7  the stack      one product taken apart, sheet by sheet
     8  the ask        under the page: a name stamped in the paper

   The idea is the first screen's and it is the same all the way
   down: a thing is drawn in pencil, and then it is made. Only the
   brush belongs to the top; every part after it makes its drawing
   real in a way of its own. Only the main work is here; all of it
   is at /work.
   ============================================================ */
export default function HomePage() {
  /* the greeting is for arriving, not for coming back from a
     case study: once per visit */
  const first = useRef(typeof sessionStorage !== "undefined" && !sessionStorage.getItem("ap-in"));
  const [ready, setReady] = useState(!first.current);

  useEffect(() => { document.title = "Ansh Patel — designer and engineer"; }, []);

  return (
    <div className="st">
      {first.current && (
        <Preloader
          onDone={() => {
            try { sessionStorage.setItem("ap-in", "1"); } catch { /* private mode */ }
            setReady(true);
          }}
        />
      )}
      <TopBar home />
      <main className="st-main">
        <Hero ready={ready} />
        <About ready={ready} />
        <Doors />
        <Strip />
        <Leads />
        <Log />
        <Stack />
      </main>
      <Foot />
    </div>
  );
}
