# Portfolio — what each section has to say

One section at a time. Nothing here is layout or code; it is the
argument and the words. We agree on this first, then build it.

Reference studied: **vandanar.design** — read for mechanism, not
for style. What we take is how it is *constructed*. What we do
not take is her material, her typeface, or her ink.

---

## The whole site, in one line

> Ansh builds the screen you use **and** the system underneath it.

Everything on the site is in service of that one sentence being
believed rather than claimed. The work is evidence for it, not
the subject of the site.

### The problem this has to solve

A client arriving cold cannot tell whether I am a designer who
can code a little, or an engineer who can style a little. Both
readings lose me the job. The site has to make "both" read as
one skill, not as two half-skills.

**It is not a navigation problem.** Across ~60 premium
portfolios, nobody who sells both splits the site into a design
half and an engineering half. They say it in one line and let
the work carry it. So: no two doors, no toggle between modes, no
"designs / architecture" split.

---

# 01 · HERO

## The job of this screen

In the first four seconds, with no scrolling and no reading:

1. **Who** — a name, stated plainly.
2. **What** — that the two halves are one person.
3. **Proof** — the screen itself is the proof. The hero is not a
   picture of good work; it *is* a piece of good work, and it is
   running.

Nothing is sold here. No projects, no logos, no CTA buttons,
no stats. The hero's only job is to make the next scroll happen.

## The claim

### Line 1 — fixed

```
I BUILD THE SCREEN
```

### Line 2 — fixed

```
AND THE SYSTEM UNDER IT
```

### The role slot — cycles

One slot, one word-pair at a time, alternating sides of the
claim so a client standing still for ten seconds sees both
halves twice:

```
DESIGN ENGINEER        ← design
FULL-STACK ENGINEER    ← engineering
INTERFACE DESIGNER     ← design
AI ENGINEER            ← engineering
```

Every one of these is true and already evidenced on the site.
None of them narrows me to one client type.

### The full sentence, for machines and screen readers

Present in the DOM, never drawn on screen. This is what Google
and a screen reader get, all at once, while the visual cycles:

> Ansh Patel — design engineer and full-stack AI engineer in
> Ahmedabad, India. Builds the interface and the system
> underneath it.

## The fixed furniture

| Position | Content |
|---|---|
| Top left | `ANSH` / `PATEL` — two lines, stacked |
| Top right | `WORK` `ABOUT` `CONTACT` + `MOTION` toggle |
| Bottom left | `BUILDS INTERFACES AND THE SYSTEMS UNDER THEM` / `AHMEDABAD, INDIA — OPEN TO WORK` |
| Bottom centre | the instruction line (below) |
| Bottom right | `SCROLL ↓` |

Nav items are **one word each**. No sentences as section names.

## The instruction line

The reference says `Move to stir the ink. Click to drop more.`
— it tells you the hero is a toy, then proves it.

Ours names *our* mechanic, in sentence case, not uppercase:

> Move to look underneath. Click to send a request.

## What is underneath — the one real idea

The reference runs a fluid-ink simulation behind the type. It is
beautiful and it says nothing about her. It is decoration that
happens to be hard.

**Ours has to be decoration that happens to be true.**

Under the type is the system: a live, running architecture —
nodes, edges, requests moving along them, work being done. It is
never explained and never labelled. It just runs.

The two layers are fused by one blend mode, so:

- Where nothing is happening underneath, the type reads **dark
  on a light ground** — a clean, quiet, designed screen.
- Where the system runs hot, that same type **inverts to light**
  — the architecture burns through the interface.

You cannot look at the design without seeing the system through
it. That is the sentence, as a mechanism, not as a caption.

The cursor is not a stirrer. It is a probe: moving it queries
the system under that point, and a click sends a real request
that travels the graph and resolves.

## Rules for this screen

- **No image.** No portrait, no screenshot, no logo wall.
- **Exactly one viewport tall.** It ends where the fold is.
- **Light ground, never white, never dark.** Around `#E9E9E6`.
- **One accent at most**, and it earns its place or it goes.
- **A `MOTION` toggle that genuinely stops everything**, and a
  `prefers-reduced-motion` default that respects the OS.
- **The phone version loses nothing.** The nav collapses, the
  toggle relocates, and the system under the type gets *more*
  room, not less.

## Out of scope for this section

Selected work, the index, the record, the stack, testimonials,
availability badges, a CV button. All of that is below the fold
and belongs to later sections.

---

# 02 · (next section — not started)

# 03 · (next section — not started)
