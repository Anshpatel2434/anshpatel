# Portfolio v2 — handoff

Everything decided for the rebuild, and everything still open.
Branch: `v2_redesigning`. Prototype route: **`/next`**. The live
site at `/` is untouched; `/dossier` holds an earlier prototype.

```
npm run dev     →  http://localhost:5173/next
```

---

## 1. The problem this redesign exists to solve

A client arriving cold cannot tell whether Ansh is a designer who
codes a little or an engineer who styles a little. **Both readings
lose the job.** The site has to make "both" read as one skill.

It is **not** a navigation problem. Across ~60 premium portfolios
surveyed, nobody who sells both splits the site into a design half
and an engineering half. They say it in one line and let the work
carry it. So: no two doors, no mode toggle, no design/architecture
split anywhere.

Reference studied throughout: **vandanar.design** — for mechanism,
never for style.

---

## 2. The hero, as built

### Layout (fixed — do not move)

| Position | Content |
|---|---|
| top left | `ANSH` solid over `PATEL` hollow, with a rule under it |
| middle | the claim — two staggered lines, cycling |
| bottom left | one caption: `AHMEDABAD, INDIA — OPEN TO WORK` |
| bottom right | `SCROLL ↓` |
| top right | **empty — reserved for nav, not yet designed** |

One viewport tall exactly. No image, no portrait, no logo wall.

### The claim

Line 1 cycles, line 2 is flush right:

```
DESIGN        ENGINEER
FULL-STACK    ENGINEER
INTERFACE     DESIGNER
AI SYSTEMS    ENGINEER
```

Alternates design / engineering / design / engineering, so anyone
standing still collects both halves twice. The second word is
eight characters in all four, so the right edge never moves and
only the word that changes the claim travels.

The full sentence sits in the DOM for crawlers and screen readers,
hidden visually, because they cannot wait for a cycle:

> Ansh Patel — design engineer and full-stack AI engineer in
> Ahmedabad, India. Builds the interface and the system underneath it.

### How the claim changes

Copied from the reference's mechanism (`.role-layer.clip .ln {
overflow: hidden }`). **Letters roll through a clipped box.**

- Each line is a clipped grid cell; outgoing and incoming words
  share one cell during a swap, so the line never changes height
- Outgoing travels **up and out through the top**, in reverse
  letter order
- Incoming rises from below
- Travel is **130%** of letter height — less than that and it does
  not clear the padded clip box (this was a real bug)
- Stagger **44ms** per letter, hold **4200ms**, out **0.72s**,
  in **0.95s**

Not a fade. The fade is what made it read as cheap.

---

## 3. The background

**One composition, two readings, identical geometry.**

- **STRUCTURE** — outlines, the plan. **Always visible**, at 52%
  opacity. It must never blink; masking it too made whole regions
  flicker, which is the opposite of premium.
- **SURFACE** — the same objects finished: near-black panels, real
  hierarchy, lit syntax, a chart. **Found only by dense ink.**

### The ink

Drops injected at a travelling source, carried on a curl field into
a half-resolution buffer that decays slowly. The buffer's alpha is
the reveal; cubing it (two `destination-in` passes) gives the
second, denser threshold for free.

**It moves slowly.** This was learned the hard way: the premium
feeling comes from a large soft mass moving *calmly* and never
stopping, not from speed. A fast sweep reads as flicker.

### What is in it (15 objects — all specific, nothing abstract)

code editor with file tree · terminal · browser · chart ·
**GitHub mark** · **Claude asterisk** · braces · `</>` · caret ·
architecture node graph (orthogonal routes, shaped nodes) ·
neural net · database · branch graph · laptop · mug

The set is the portrait. Objects, not icons of a tech stack —
though see §6, this tension is not fully resolved.

---

## 4. Palette

```
--ground   #E8E3D9   bone paper
--ink      #14120F   warm near-black (type)
--quiet    #6B6559   captions
--acc      #6F8A1E   olive — hairlines on the bright ground only

canvas:
PANEL      #14120F   the finished, dark thing
PANEL_2    #221F19
P_TEXT     #E8E3D9
P_MUTE     #7A756A
ACC        #CDF04B   acid lime — ONLY inside dark panels
```

**The contrast is inverted on purpose:** bright ground, dark
reveal. A dark thing surfacing out of a pale sheet is far more
arresting than pale on pale.

Plus **film grain** over everything (SVG `feTurbulence`,
`mix-blend-mode: multiply`). Paper has tooth; a flat fill reads as
a swatch.

### Palettes already rejected
- warm cream + oxblood + serif — the generated-design signature
- cobalt **and** amber on warm ground — three temperatures fighting
- slate periwinkle — read as toy-like

---

## 5. Standing rules (from across the whole project)

1. **Never dark.** No near-black grounds, no typical dark portfolio.
2. **The portfolio is about the person, not the works.** Work is
   evidence, not the subject.
3. **No "proudest" project.** All work presented as equally good.
4. **Never name the friend** whose GitHub hosts the shared repos —
   but it is still Ansh's work.
5. **Mobile must not be the boring version.** Nothing deleted —
   relocate, never drop. Give freed area back to atmosphere.
6. **Text legibility wins** over any background effect.
7. **No motion toggle.** The motion is the work, not the visitor's
   decision. OS `prefers-reduced-motion` is honoured silently.
8. **Nav section names are one word.** Not sentences.
9. No clicking required for the hero to be alive.
10. Section names, copy and claims must not narrow him to one
    client type (no "the retrieval guy").
11. **The profile photo stays in colour** and is framed on the
    face. The crop lives in the **asset**, not in CSS —
    `ansh-portrait.jpg` (631×789, 4:5) and `ansh-square.jpg`
    (480×480), both generated from the original and stripped of
    EXIF. Do not reintroduce `grayscale()`, and do not try to
    zoom with negative offsets: `base.css` has a global
    `img { max-width: 100% }` that silently caps any width over
    100% and leaves a sliver of the photo in the corner. That
    was a real bug.
12. **`/about` is a page, not an anchor.** It is the one screen
    on the site with a photograph at a size a person can see.
    The home page keeps its own `#about` section; the nav word
    points at the page.

---

## 6. Open — needs deciding

**a. The background may still read as a tech stack.** Ansh's words:
*"this is just simply showing my tech stack, but we want to show
who I am."* The agreed principle was **stop depicting, start
demonstrating** — the hero should *be* the proof. The current build
is a compromise between that and his request for recognisable
developer objects. Unresolved.

**b. Her material is continuous; ours is discrete.** A fluid has
infinite resolution. Rectangles and glyphs can be elegant but not
beautiful the same way. This is a ceiling in the approach.

**c. She has two complete worlds.** The toggle switches her entire
site: light + black ink ⇄ black + gold champagne, with the copy
changing ("stir the ink" → "stir the champagne"). Parked as "D",
deliberately not built. It is a large part of why hers reads as
*finished* rather than *made*.

**d. Restraint.** Every honest side-by-side has given the same
verdict: hers is ~85% empty paper. The repeated lesson across this
whole project is that **the move is always less**.

**e. Never verified visually:** the final slow-ink build and the new
palette were not seen in a browser — the Chrome extension
disconnected before the check. Numbers most likely to need a pass:
ink decay `0.0085`, drop alpha `0.075`, emission `4`/frame,
structure opacity `0.52`, grain opacity `0.5`.

---

## 7. Rest of the site — decided, not built

**Positioning.** RAG appears in ~40% of AI engineer postings and is
now baseline, not a premium. Leading with retrieval was positioning
on a commodity. Copy has been widened across `src/data/profile.ts`:
five offers, incl. *AI you can audit* and *Live, not polled*.

**The dossier idea** (at `/dossier`): the home page is a ruled table
of facts about the person — studied, employed, competed, builds
with, method, reachable — with the work as one flat dated index
below it, every entry equal, a `Kind` column (Product / Site /
Prototype) letting a client pick sites or systems without the page
becoming a shop. Strongest answer found to "my portfolio, not my
works' portfolio".

**Design work to show:** skinrock · truvolt · seoulceuticals ·
prefdigihub. Screenshots captured in `src/assets/design/`.
**Still needed from Ansh: a date for each.**

**Content spec:** see `data.md` (hero section complete).

---

## 7b. The site is readable without JavaScript

It is a client-rendered app, so a plain HTTP GET used to return
an empty `<div id="root">`. Crawlers, link previews and any
assistant asked to read the portfolio got the title and the meta
description and nothing else — which is exactly what happened
when one was asked to draft a resume from it.

`vite.config.js` now carries a `prerender-content` plugin that,
at build time:

- loads `src/data/{profile,projects,design}.ts` through esbuild
  (asset imports stubbed, since none of the pixels are needed),
- writes the whole portfolio as semantic markup inside `#root`,
  styled to match the page so a slow connection shows a plain
  version of the site rather than a broken one,
- emits `/llms.txt` — the same content as plain text,
- emits `/robots.txt`,
- fills the meta description from `about.lead`,
- adds a schema.org `Person` block.

The data comes straight from `src/data`, so it cannot drift.
A fetcher now sees ~2,800 words. `main.tsx` removes the seed
before React mounts.

**Do not** hand-write this content anywhere — change `src/data`
and it follows.

## 8. Files

```
src/pages/NextHero.tsx              the hero
src/components/SurfaceStructure.tsx the background
src/styles/hero-next.css            hero styles
src/pages/NextHome.tsx              dossier prototype  (/dossier)
src/styles/next.css                 dossier styles
src/assets/design/                  client site screenshots
data.md                             hero content spec
Hero_section_bg/                    art-direction references
```
