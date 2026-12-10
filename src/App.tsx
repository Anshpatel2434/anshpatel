import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useParams,
} from "react-router-dom";
import { useEffect } from "react";
import CrawlerField from "./components/CrawlerField";
import PaletteSwitch from "./components/PaletteSwitch";
import Nav from "./components/Nav";
import Contact from "./sections/Contact";
import Home from "./pages/Home";
import AboutPage from "./pages/AboutPage";
import WorkPage from "./pages/WorkPage";
import ProjectPage from "./pages/ProjectPage";
import NextHome from "./pages/NextHome";
import NextHero from "./pages/NextHero";
import HomePage from "./site/HomePage";
import CasePage from "./site/CasePage";
import SiteWork from "./site/WorkPage";
import SiteAbout from "./site/AboutPage";
import { useSmoothScroll, useReveals, scrollPageTo } from "./lib/motion";
import { Analytics } from "@vercel/analytics/react";

/* A route change should land at the top of the new page, not
   wherever the previous one happened to be scrolled to. */
/* Opening a page puts you at the start of it. Arriving halfway down
   a document you have never seen is disorienting, and the browser's
   own restoration is for going back, not for following a link.

   The exception is a link that named a section — #stack, #experience
   — which is a request for that part of the page, not the top of it. */
/* `jump`: arriving from another page at a part of this one is a
   cut, not a glide down five screens of it */
function ScrollToTop({ jump = false }: { jump?: boolean }) {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      /* The page is still growing when the route changes — webfonts
         and images are not in yet — so a scroll issued now gets
         clamped to whatever the height happens to be. Wait until the
         section is actually reachable, then go. */
      let id = 0;
      let tries = 0;
      const go = () => {
        const el = document.querySelector<HTMLElement>(hash);
        if (!el) return;
        /* the footer is held under the page; its address is the end */
        if (hash === "#contact") {
          scrollPageTo(document.documentElement.scrollHeight, !jump);
          return;
        }
        const target = el.getBoundingClientRect().top + window.scrollY;
        const reach = document.documentElement.scrollHeight - window.innerHeight;
        if (target > reach + 4 && tries++ < 20) {
          id = window.setTimeout(go, 70);
          return;
        }
        scrollPageTo(el, !jump);
      };
      id = window.setTimeout(go, 300);
      return () => window.clearTimeout(id);
    }
    scrollPageTo(0, false);
  }, [pathname, hash, jump]);
  return null;
}

/* The site as it now stands: the painted home page and its case
   studies. It brings its own navigation and its own last screen,
   so none of the earlier furniture is mounted round it. */
function isNew(pathname: string) {
  return pathname === "/" || /^\/(work|about|project|paint)(\/|$)/.test(pathname);
}

function OldProject() {
  const { slug } = useParams();
  return <Navigate to={"/work/" + slug} replace />;
}

function NewShell() {
  useSmoothScroll();
  useEffect(() => {
    document.body.classList.add("st-body");
    return () => document.body.classList.remove("st-body");
  }, []);
  return (
    <>
      <ScrollToTop jump />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/work" element={<SiteWork />} />
        <Route path="/work/:slug" element={<CasePage />} />
        {/* addresses the earlier site handed out */}
        <Route path="/project/:slug" element={<OldProject />} />
        <Route path="/about" element={<SiteAbout />} />
        <Route path="/paint" element={<Navigate to="/" replace />} />
      </Routes>
      <Analytics />
    </>
  );
}

function Shell() {
  const { pathname } = useLocation();
  return isNew(pathname) ? <NewShell /> : <OldShell />;
}

/* Everything before the repaint, kept reachable rather than
   deleted: the earlier home page is at /classic, and its own
   pages (/about, /work, /project/…) still open as they did. */
function OldShell() {
  const { pathname } = useLocation();
  useSmoothScroll();
  useReveals(pathname);

  /* The dossier prototype is a different argument about what a
     home page is, so it is shown on its own — no crawler, no
     shared nav, no contact band underneath. Judging it next to
     the furniture of the page it is proposing to replace would
     not tell us anything. */
  /* The hero being worked on, shown alone — no crawler, no
     shared nav, no contact band. The navigation is deliberately
     not built yet; the hero is being settled first. */
  if (pathname === "/next") {
    return (
      <>
        <ScrollToTop />
        <NextHero />
        <Analytics />
      </>
    );
  }

  /* the earlier dossier prototype, kept where it can still be
     opened rather than deleted */
  if (pathname === "/dossier") {
    return (
      <>
        <ScrollToTop />
        <NextHome />
        <Analytics />
      </>
    );
  }

  return (
    <>
      <CrawlerField />
      <ScrollToTop />
      <Nav />
      <main>
        <Routes>
          <Route path="/classic" element={<Home />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/project/:slug" element={<ProjectPage />} />
          <Route path="/case-studies" element={<Navigate to="/work" replace />} />
          <Route path="*" element={<Home />} />
        </Routes>
        <Contact />
      </main>
      {import.meta.env.DEV && <PaletteSwitch />}
      <Analytics />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  );
}
