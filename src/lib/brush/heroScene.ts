import type { Env, Scene } from "./engine";
import {
  C, SANS, MONO, type Ctx, type Rect, type Pt,
  reseed, track, rr, pline, pbox, cross, scribble, hand, arrow, flow, paper, inkGround, lifted,
} from "./pencil";

/* ============================================================
   THE FIRST SCREEN'S SHEET

   Two small clusters, in the two corners the headline leaves
   empty, and one line joining them through the gap between its
   two words.

     HOW IT LOOKS   a letter on its guides, a curve on its
                    handles, a row of colours, a layout
     HOW IT WORKS   a person, the screen in front of them, the
                    thing that thinks, the thing that remembers

   Neither is a picture of a website or an app. They are the
   two kinds of drawing the work starts from, and the line
   between them is the claim: same hands.

   Nothing is drawn where the headline can ever be, in either
   render, so the words sit on bare paper or on bare ink and
   never on a detail.
   ============================================================ */

export const ROLES = [
  ["Design", "Engineer"],
  ["Full-stack", "Engineer"],
  ["Interface", "Designer"],
  ["AI Systems", "Engineer"],
] as const;

type Plan = {
  hs: number;
  thumb: Rect | null; curve: Rect; pal: Rect; glyph: Rect;
  person: { x: number; y: number; s: number };
  ui: Rect; logic: { x: number; y: number; r: number }; data: Rect; status: Rect | null;
  link: Pt[] | null;
  looks: Pt; works: Pt; hands: Pt | null;
  y1: number;
  /* a short window has no room under the headline: the system
     map is left out rather than laid over the footer */
  map: boolean;
};

function plan(c: Ctx, env: Env): Plan {
  const { W, H, phone } = env;
  const gut = env.at.gut || Math.max(20, Math.min(56, W * 0.04));
  const fs = env.at.fs || W * 0.1;
  const top = env.at.top || H * 0.36, mid = env.at.mid || H * 0.5, bot = env.at.bot || H * 0.64;

  /* how far the longest first word reaches, and where the
     longest second word starts: the corners are what is left */
  c.font = `500 ${fs}px ${SANS}`;
  track(c, -0.032 * fs);
  const reach = (i: 0 | 1) => Math.max(...ROLES.map((r) => c.measureText(r[i].toUpperCase()).width));
  const aRight = gut + reach(0), bLeft = W - gut - reach(1);
  track(c, 0);

  if (phone) {
    const zt = H * 0.15, zb = top - H * 0.03;
    const y0 = bot + H * 0.075, y1 = Math.min(H * 0.84, y0 + H * 0.19), cy = (y0 + y1) / 2;
    const uw = W * 0.27, uh = Math.min(y1 - y0, uw * 0.86);
    return {
      hs: 15,
      thumb: null,
      curve: { x: W * 0.06, y: zt + H * 0.035, w: W * 0.46, h: (zb - zt) * 0.36 },
      pal: { x: W * 0.06, y: zb - H * 0.045, w: W * 0.46, h: H * 0.036 },
      glyph: { x: W * 0.6, y: zt, w: W * 0.34, h: zb - zt },
      person: { x: W * 0.1, y: cy, s: Math.min(y1 - y0, W * 0.2) },
      ui: { x: W * 0.215, y: cy - uh / 2, w: uw, h: uh },
      logic: { x: W * 0.64, y: cy, r: W * 0.07 },
      data: { x: W * 0.79, y: cy - W * 0.105, w: W * 0.14, h: W * 0.21 },
      status: null,
      link: null,
      looks: { x: W * 0.06, y: zt + 4 },
      works: { x: W * 0.06, y: y0 - 18 },
      hands: null,
      y1,
      map: y1 - y0 > 70,
    };
  }

  const zt = H * 0.125, zb = top - H * 0.035;
  const hs = Math.max(15, Math.min(22, W * 0.0145));
  /* the row under the headline stops short of the footer, and
     its parts keep their shape however tall the window is */
  const foot = env.at.foot || H * 0.92;
  const y0 = bot + H * 0.032, y1 = Math.min(H * 0.875, foot - hs * 1.7);
  const map = y1 - y0 > 44;
  const cy = (y0 + y1) / 2, h = Math.min(Math.max(y1 - y0, 1), W * 0.105);
  const th = zb - zt;
  const ui: Rect = { x: W * 0.135, y: cy - h / 2, w: W * 0.12, h };
  const tw = Math.min(W * 0.1, th * 0.78), ch = Math.min(H * 0.115, th * 0.56, W * 0.12);
  const xr = Math.min(W * 0.79, Math.max(aRight + W * 0.035, W * 0.72));
  const xl = ui.x + ui.w / 2;
  const linkOk = map && aRight + W * 0.02 < xr && xl + W * 0.025 < bLeft;
  return {
    hs,
    thumb: th > 104 ? { x: W * 0.43, y: zt, w: tw, h: Math.min(th, tw * 1.42) } : null,
    curve: { x: W * 0.565, y: zt + H * 0.008, w: W * 0.2, h: ch },
    pal: { x: W * 0.57, y: zb - H * 0.045, w: W * 0.19, h: H * 0.045 },
    glyph: { x: W * 0.82, y: zt, w: W * 0.14, h: mid - H * 0.05 - zt },
    person: { x: W * 0.075, y: cy, s: Math.min(h, W * 0.1) },
    ui,
    logic: { x: W * 0.335, y: cy, r: Math.min(h * 0.36, W * 0.04) },
    data: { x: W * 0.41, y: cy - h * 0.38, w: W * 0.058, h: h * 0.76 },
    status: { x: W * 0.515, y: cy - h * 0.3, w: W * 0.125, h: h * 0.6 },
    link: linkOk
      ? [{ x: xr, y: zb + H * 0.014 }, { x: xr, y: mid }, { x: xl, y: mid }, { x: xl, y: ui.y - 5 }]
      : null,
    looks: { x: W * 0.43, y: zt - H * 0.014 },
    works: { x: gut, y: cy - h / 2 - H * 0.02 },
    hands: linkOk ? { x: xr + W * 0.014, y: mid - H * 0.024 } : null,
    y1: cy + h / 2,
    map,
  };
}

/* ---------------- the letter ---------------- */
function glyphAt(c: Ctx, r: Rect) {
  const size = Math.min(r.w * 1.6, r.h * 1.15);
  const font = `600 ${size}px ${SANS}`;
  c.font = font;
  const m = c.measureText("a");
  const gw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const xh = m.actualBoundingBoxAscent;
  return {
    size, font, xh,
    ox: r.x + (r.w - gw) / 2 + m.actualBoundingBoxLeft,
    base: r.y + r.h / 2 + xh / 2,
  };
}

/* Where the outline of the letter turns: its highest, lowest,
   leftmost and rightmost points. That is where a type designer
   puts the points, so it is where the handles are drawn. Found
   by looking at the letter rather than by knowing the font. */
function extrema(font: string): { t: Pt; b: Pt; l: Pt; r: Pt } | null {
  const k = document.createElement("canvas");
  const kc = k.getContext("2d", { willReadFrequently: true });
  if (!kc) return null;
  kc.font = font;
  const m = kc.measureText("a");
  const L = Math.ceil(m.actualBoundingBoxLeft) + 2, A = Math.ceil(m.actualBoundingBoxAscent) + 2;
  const w = L + Math.ceil(m.actualBoundingBoxRight) + 2, h = A + Math.ceil(m.actualBoundingBoxDescent) + 2;
  if (w < 8 || h < 8 || w > 1200 || h > 1200) return null;
  k.width = w; k.height = h;
  kc.font = font; kc.fillStyle = "#000";
  kc.fillText("a", L, A);
  const d = kc.getImageData(0, 0, w, h).data;
  const on = (x: number, y: number) => d[(y * w + x) * 4 + 3] > 128;
  /* the middle of the first run of ink along a row or a column */
  const run = (len: number, at: (i: number) => boolean) => {
    let s = -1;
    for (let i = 0; i < len; i++) {
      if (at(i)) { if (s < 0) s = i; }
      else if (s >= 0) return (s + i - 1) / 2;
    }
    return s >= 0 ? (s + len - 1) / 2 : -1;
  };
  let t: Pt | null = null, b: Pt | null = null, l: Pt | null = null, r: Pt | null = null;
  for (let y = 0; y < h && !t; y++) { const x = run(w, (i) => on(i, y)); if (x >= 0) t = { x: x - L, y: y - A }; }
  for (let y = h - 1; y >= 0 && !b; y--) { const x = run(w, (i) => on(i, y)); if (x >= 0) b = { x: x - L, y: y - A }; }
  for (let x = 0; x < w && !l; x++) { const y = run(h, (i) => on(x, i)); if (y >= 0) l = { x: x - L, y: y - A }; }
  for (let x = w - 1; x >= 0 && !r; x--) { const y = run(h, (i) => on(x, i)); if (y >= 0) r = { x: x - L, y: y - A }; }
  return t && b && l && r ? { t, b, l, r } : null;
}

/* ---------------- the curve ---------------- */
function curveAt(r: Rect) {
  const A = { x: r.x + r.w * 0.02, y: r.y + r.h * 0.74 };
  const M = { x: r.x + r.w * 0.5, y: r.y + r.h * 0.5 };
  const B = { x: r.x + r.w * 0.98, y: r.y + r.h * 0.26 };
  const d = { x: r.w * 0.09, y: r.h * 0.62 };
  return {
    A, M, B,
    c1: { x: A.x + r.w * 0.15, y: A.y - r.h * 0.9 },
    c2: { x: M.x - d.x, y: M.y - d.y },
    c3: { x: M.x + d.x, y: M.y + d.y },
    c4: { x: B.x - r.w * 0.15, y: B.y + r.h * 0.9 },
  };
}
function curvePath(c: Ctx, r: Rect) {
  const k = curveAt(r);
  c.beginPath();
  c.moveTo(k.A.x, k.A.y);
  c.bezierCurveTo(k.c1.x, k.c1.y, k.c2.x, k.c2.y, k.M.x, k.M.y);
  c.bezierCurveTo(k.c3.x, k.c3.y, k.c4.x, k.c4.y, k.B.x, k.B.y);
}

const swatches = (r: Rect) => {
  const rad = Math.min(r.h / 2, r.w / 12);
  return [0, 1, 2, 3, 4].map((i) => ({ x: r.x + rad + (i * (r.w - rad * 2)) / 4, y: r.y + r.h / 2, r: rad }));
};

function cylinder(c: Ctx, r: Rect, fill: boolean) {
  const rx = r.w / 2, ry = r.w * 0.2, cx = r.x + rx;
  c.beginPath();
  c.moveTo(r.x, r.y + ry);
  c.lineTo(r.x, r.y + r.h - ry);
  c.ellipse(cx, r.y + r.h - ry, rx, ry, 0, Math.PI, 0, true);
  c.lineTo(r.x + r.w, r.y + ry);
  if (fill) { c.ellipse(cx, r.y + ry, rx, ry, 0, 0, Math.PI, true); c.closePath(); }
}

const polyline = (c: Ctx, p: Pt[]) => {
  c.beginPath();
  p.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
  c.stroke();
};

/* the parts of the system, and the gaps the arrows cross */
function gaps(L: Plan): [number, number][] {
  const p = L.person, u = L.ui, g = L.logic, d = L.data, s = L.status;
  const out: [number, number][] = [
    [p.x + p.s * 0.31, u.x - 9],
    [u.x + u.w + 9, g.x - g.r - 9],
    [g.x + g.r + 9, d.x - 9],
  ];
  if (s) out.push([d.x + d.w + 9, s.x - 9]);
  return out.filter(([a, b]) => b - a > 12);
}

export const heroScene: Scene = {
  lanes: [-0.27, 0.27, 0.0, -0.2, 0.3, -0.06, 0.2],
  tilts: [0.06, -0.05, 0.09, -0.08, 0.04, 0.08, -0.09],
  spread: 0.26,

  /* The crossings go where the page says the headline is: one
     over each cluster, one squarely over each line of the type.
     A line is then wholly on paint or wholly on paper, and the
     ragged edge of a stroke falls in the gap between lines. */
  course(env) {
    const { H, phone } = env;
    const { top, mid, bot } = env.at;
    if (!top || !mid || !bot) return null;
    const at = (y: number) => y / H - 0.5;
    const up = at((H * (phone ? 0.15 : 0.125) + top) / 2);
    const foot = env.at.foot || H * 0.92;
    const dn = at((bot + Math.min(H * 0.86, foot - 30)) / 2);
    if (phone) {
      /* two short lines: one stroke takes them both */
      const w = Math.min(0.9, ((bot - top) * 1.5) / (0.26 * 1.15 * H));
      return {
        lanes: [up, dn, at(mid), dn - 0.02, up + 0.02, at(mid)],
        tilts: [0.05, -0.04, 0.015, 0.04, -0.05, -0.015],
        widths: [0.8, 0.8, w, 0.8, 0.8, w],
        thirsts: [1, 1, 0.4, 1, 1, 0.4],
      };
    }
    /* just the height of the capitals and a margin, sat a touch
       low because capitals sit low in their line */
    const row = ((mid - top) * 1.16) / (0.26 * H);
    const low = (mid - top) * 0.05;
    /* Even crossings run left to right, odd ones back. A stroke
       is full where it starts and ragged where it ends, so each
       one starts on the side its subject is on: the first line
       of type and the system map sit left, the second line and
       the design sheet sit right. */
    return {
      lanes: [dn, up, at((top + mid) / 2 + low), up + 0.015, dn - 0.01, at((mid + bot) / 2 + low)],
      tilts: [0.05, 0.06, 0.006, 0.07, 0.05, 0.006],
      widths: [0.86, 1, row, 1, 0.86, row],
      thirsts: [1, 1, 0.55, 1, 1, 0.55],
    };
  },

  /* ========================== SKETCH ========================= */
  sketch(c, env) {
    reseed(11);
    const L = plan(c, env);
    const { W, H, phone } = env;
    paper(c, W, H, phone);
    const hs = L.hs;

    /* --- the line between the two --- */
    if (L.link) {
      c.strokeStyle = C.PENCIL; c.lineWidth = 1.2;
      c.setLineDash([5, 6]);
      polyline(c, L.link);
      c.setLineDash([]);
      [L.link[0], L.link[L.link.length - 1]].forEach((p) => {
        c.fillStyle = C.GROUND;
        c.beginPath(); c.arc(p.x, p.y, 3.6, 0, Math.PI * 2); c.fill(); c.stroke();
      });
    }
    if (L.hands) {
      hand(c, "same hands", L.hands.x + 16, L.hands.y, hs * 1.1, -0.03);
      arrow(c, L.hands.x + 12, L.hands.y - 5, L.hands.x + 2, L.hands.y + 4, L.hands.x - W * 0.008, L.hands.y + H * 0.016);
    }

    /* ---------------- how it looks ---------------- */
    hand(c, "how it looks", L.looks.x, L.looks.y, hs * 1.15, -0.02);

    if (L.thumb) {
      const t = L.thumb, p = t.w * 0.1;
      c.strokeStyle = C.PENCIL; c.lineWidth = 1.5;
      pbox(c, t);
      c.lineWidth = 1.2;
      cross(c, { x: t.x + p, y: t.y + p, w: t.w - p * 2, h: t.h * 0.46 });
      c.lineWidth = 2.6;
      scribble(c, t.x + p, t.y + t.h * 0.66, t.w * 0.62, 3.4);
      scribble(c, t.x + p, t.y + t.h * 0.76, t.w * 0.42, 3.4);
      c.strokeStyle = C.PENCIL_2; c.lineWidth = 1.2;
      scribble(c, t.x + p, t.y + t.h * 0.88, t.w * 0.5, 1.6);
    }

    {
      const k = curveAt(L.curve);
      c.strokeStyle = C.NOTE; c.lineWidth = 1.1;
      [[k.A, k.c1], [k.c2, k.c3], [k.c4, k.B]].forEach(([a, b]) => {
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
      });
      c.strokeStyle = C.PENCIL; c.lineWidth = 1.6;
      curvePath(c, L.curve); c.stroke();
      c.strokeStyle = C.NOTE; c.lineWidth = 1.2; c.fillStyle = C.GROUND;
      [k.c1, k.c2, k.c3, k.c4].forEach((p) => {
        c.beginPath(); c.arc(p.x, p.y, 2.8, 0, Math.PI * 2); c.fill(); c.stroke();
      });
      [k.A, k.M, k.B].forEach((p) => { c.fillRect(p.x - 3.5, p.y - 3.5, 7, 7); c.strokeRect(p.x - 3.5, p.y - 3.5, 7, 7); });
    }

    swatches(L.pal).forEach((s, i) => {
      c.strokeStyle = C.PENCIL; c.lineWidth = 1.3;
      c.beginPath(); c.arc(s.x, s.y, s.r, 0, Math.PI * 2); c.stroke();
      if (i === 0) {
        /* the first one is already being filled in */
        c.save();
        c.beginPath(); c.arc(s.x, s.y, s.r - 1, 0, Math.PI * 2); c.clip();
        c.strokeStyle = C.PENCIL_2; c.lineWidth = 1;
        for (let q = -s.r * 2; q < s.r * 2; q += 5) {
          c.beginPath(); c.moveTo(s.x + q, s.y + s.r); c.lineTo(s.x + q + s.r, s.y - s.r); c.stroke();
        }
        c.restore();
      }
    });

    {
      const g = glyphAt(c, L.glyph), r = L.glyph;
      c.strokeStyle = C.PENCIL_2; c.lineWidth = 1;
      [g.base, g.base - g.xh].forEach((y) => pline(c, r.x - r.w * 0.05, y, r.x + r.w, y));
      c.font = g.font;
      c.strokeStyle = C.PENCIL; c.lineWidth = 1.5; c.lineJoin = "round";
      c.strokeText("a", g.ox, g.base);
      const e = extrema(g.font);
      if (e) {
        const hl = g.size * 0.085;
        c.strokeStyle = C.NOTE; c.lineWidth = 1.2; c.fillStyle = C.GROUND;
        const node = (p: Pt, hx: number, hy: number) => {
          const x = g.ox + p.x, y = g.base + p.y;
          c.beginPath(); c.moveTo(x - hx, y - hy); c.lineTo(x + hx, y + hy); c.stroke();
          [-1, 1].forEach((s) => {
            c.beginPath(); c.arc(x + s * hx, y + s * hy, 2.7, 0, Math.PI * 2); c.fill(); c.stroke();
          });
          c.fillRect(x - 3.5, y - 3.5, 7, 7); c.strokeRect(x - 3.5, y - 3.5, 7, 7);
        };
        node(e.t, hl, 0); node(e.b, hl, 0); node(e.l, 0, hl); node(e.r, 0, hl);
      }
      if (!phone) {
        hand(c, "x-height", r.x - r.w * 0.05, g.base - g.xh - 6, hs * 0.82);
        hand(c, "baseline", r.x - r.w * 0.05, g.base + hs * 0.8, hs * 0.82);
      }
    }

    /* ---------------- how it works ---------------- */
    if (!L.map) return;
    hand(c, "how it works", L.works.x, L.works.y, hs * 1.15, -0.02);

    const cy = L.person.y;
    c.strokeStyle = C.PENCIL; c.lineWidth = 1.3;
    gaps(L).forEach(([a, b]) => flow(c, a, cy, b, cy, true));

    {
      const { x, y, s } = L.person;
      c.strokeStyle = C.PENCIL; c.lineWidth = 1.5;
      c.beginPath(); c.arc(x, y - s * 0.2, s * 0.13, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.arc(x, y + s * 0.38, s * 0.27, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    }
    {
      const u = L.ui, p = u.w * 0.11;
      c.fillStyle = C.GROUND; c.fillRect(u.x, u.y, u.w, u.h);
      c.strokeStyle = C.PENCIL; c.lineWidth = 1.5;
      pbox(c, u);
      c.lineWidth = 2.6;
      scribble(c, u.x + p, u.y + u.h * 0.3, u.w * 0.58, 3.4);
      c.strokeStyle = C.PENCIL_2; c.lineWidth = 1.2;
      scribble(c, u.x + p, u.y + u.h * 0.48, u.w * 0.7, 1.6);
      scribble(c, u.x + p, u.y + u.h * 0.58, u.w * 0.5, 1.6);
      c.strokeStyle = C.PENCIL; c.lineWidth = 1.3;
      rr(c, { x: u.x + p, y: u.y + u.h * 0.72, w: u.w * 0.46, h: u.h * 0.16 }, u.h * 0.08); c.stroke();
    }
    {
      const g = L.logic;
      c.strokeStyle = C.PENCIL; c.lineWidth = 1.5;
      c.beginPath(); c.arc(g.x, g.y, g.r, 0, Math.PI * 2); c.stroke();
      /* something turning over in there */
      c.lineWidth = 1.2;
      c.beginPath();
      for (let a = 0; a <= Math.PI * 4.6; a += 0.2) {
        const q = (a / (Math.PI * 4.6)) * g.r * 0.66;
        const px = g.x + Math.cos(a) * q, py = g.y + Math.sin(a) * q;
        if (a === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    }
    {
      const d = L.data, ry = d.w * 0.2;
      c.strokeStyle = C.PENCIL; c.lineWidth = 1.5;
      cylinder(c, d, false); c.stroke();
      c.beginPath(); c.ellipse(d.x + d.w / 2, d.y + ry, d.w / 2, ry, 0, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = C.PENCIL_2; c.lineWidth = 1.2;
      c.beginPath(); c.ellipse(d.x + d.w / 2, d.y + d.h * 0.5, d.w / 2, ry, 0, 0, Math.PI); c.stroke();
    }
    if (L.status) {
      const s = L.status;
      c.strokeStyle = C.PENCIL; c.lineWidth = 1.4;
      pline(c, s.x, s.y, s.x, s.y + s.h);
      pline(c, s.x, s.y + s.h, s.x + s.w, s.y + s.h);
      c.lineWidth = 1.5;
      c.beginPath();
      [0.72, 0.5, 0.6, 0.34, 0.44, 0.2, 0.28, 0.1].forEach((v, i) => {
        const px = s.x + s.w * (0.06 + i * 0.125), py = s.y + s.h * v;
        if (i) c.lineTo(px, py); else c.moveTo(px, py);
      });
      c.stroke();
    }

    /* what each part is, in the words a client would use */
    const ny = L.y1 + hs * 1.1;
    hand(c, "people", L.person.x, ny, hs, 0, "center");
    hand(c, phone ? "the screen" : "what they see", L.ui.x + L.ui.w / 2, ny, hs, 0, "center");
    hand(c, phone ? "thinks" : "the thinking", L.logic.x, ny, hs, 0, "center");
    hand(c, phone ? "remembers" : "the memory", L.data.x + L.data.w / 2, ny, hs, 0, "center");
    if (L.status) hand(c, "always on", L.status.x + L.status.w / 2, ny, hs, 0, "center");
  },

  /* ========================= FINISHED ======================== */
  done(c, env) {
    const L = plan(c, env);
    const { W, H, phone } = env;
    inkGround(c, W, H, 0.72, 0.24);

    if (L.link) {
      c.strokeStyle = C.LIME; c.lineWidth = 1.6;
      polyline(c, L.link);
      c.fillStyle = C.LIME;
      [L.link[0], L.link[L.link.length - 1]].forEach((p) => {
        c.beginPath(); c.arc(p.x, p.y, 3.6, 0, Math.PI * 2); c.fill();
      });
    }

    /* ---------------- how it looks, made ---------------- */
    if (L.thumb) {
      const t = L.thumb, p = t.w * 0.1;
      lifted(c, 30, 12, 0.5, () => { rr(c, t, 8); c.fillStyle = C.PAPER; c.fill(); });
      const art = { x: t.x + p, y: t.y + p, w: t.w - p * 2, h: t.h * 0.46 };
      c.save();
      rr(c, art, 5); c.clip();
      const g = c.createLinearGradient(art.x, art.y, art.x + art.w, art.y + art.h);
      g.addColorStop(0, C.PALE); g.addColorStop(1, "#E9E6C8");
      c.fillStyle = g; c.fillRect(art.x, art.y, art.w, art.h);
      c.fillStyle = C.OLIVE;
      c.beginPath(); c.ellipse(art.x + art.w * 0.3, art.y + art.h * 1.08, art.w * 0.7, art.h * 0.42, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = C.INK;
      c.beginPath(); c.arc(art.x + art.w * 0.66, art.y + art.h * 0.42, art.w * 0.2, 0, Math.PI * 2); c.fill();
      c.restore();
      c.fillStyle = C.INK;
      c.font = `600 ${t.w * 0.17}px ${SANS}`;
      track(c, -0.4);
      c.fillText("Open", t.x + p, t.y + t.h * 0.7);
      c.fillText("studio", t.x + p, t.y + t.h * 0.7 + t.w * 0.17);
      track(c, 0);
      c.fillStyle = C.SOFT;
      c.font = `500 ${Math.max(7, t.w * 0.07)}px ${MONO}`;
      c.fillText("SAT 12 — 6 PM", t.x + p, t.y + t.h * 0.92);
    }

    {
      const r = L.curve;
      const g = c.createLinearGradient(r.x, 0, r.x + r.w, 0);
      g.addColorStop(0, C.OLIVE); g.addColorStop(0.55, C.LIME); g.addColorStop(1, C.PALE);
      c.strokeStyle = g;
      c.lineWidth = Math.max(9, r.h * 0.2);
      c.lineCap = "round";
      curvePath(c, r); c.stroke();
    }

    {
      const fills = [C.INK_3, C.OLIVE, C.LIME, C.PALE, C.PAPER];
      swatches(L.pal).forEach((s, i) => {
        c.fillStyle = fills[i];
        c.beginPath(); c.arc(s.x, s.y, s.r, 0, Math.PI * 2); c.fill();
        if (i === 0) { c.strokeStyle = C.EDGE; c.lineWidth = 1; c.stroke(); }
      });
    }

    {
      const g = glyphAt(c, L.glyph);
      c.font = g.font;
      c.fillStyle = C.PAPER;
      c.fillText("a", g.ox, g.base);
    }

    /* ---------------- how it works, made ---------------- */
    if (!L.map) return;
    const cy = L.person.y;
    c.strokeStyle = C.LIME; c.lineWidth = 1.6;
    gaps(L).forEach(([a, b]) => flow(c, a, cy, b, cy, false));

    {
      const { x, y, s } = L.person;
      c.fillStyle = C.BONE;
      c.beginPath(); c.arc(x, y - s * 0.2, s * 0.13, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(x, y + s * 0.38, s * 0.27, Math.PI, Math.PI * 2); c.closePath(); c.fill();
    }
    {
      const u = L.ui, p = u.w * 0.11;
      lifted(c, 34, 14, 0.5, () => { rr(c, u, 12); c.fillStyle = C.PAPER; c.fill(); });
      c.fillStyle = C.SOFT;
      c.font = `500 ${Math.max(7, u.h * 0.075)}px ${MONO}`;
      c.fillText("TODAY", u.x + p, u.y + u.h * 0.2);
      c.fillStyle = C.INK;
      c.font = `600 ${Math.max(10, Math.min(u.h * 0.14, u.w * 0.105))}px ${SANS}`;
      c.fillText("Good morning", u.x + p, u.y + u.h * 0.38);
      c.fillStyle = "#D2CBBB";
      rr(c, { x: u.x + p, y: u.y + u.h * 0.47, w: u.w * 0.68, h: Math.max(3, u.h * 0.035) }, 2); c.fill();
      rr(c, { x: u.x + p, y: u.y + u.h * 0.57, w: u.w * 0.46, h: Math.max(3, u.h * 0.035) }, 2); c.fill();
      const b = { x: u.x + p, y: u.y + u.h * 0.72, w: u.w * 0.46, h: u.h * 0.16 };
      rr(c, b, b.h / 2); c.fillStyle = C.INK; c.fill();
      c.fillStyle = C.LIME; c.textAlign = "center";
      c.font = `600 ${Math.max(7, b.h * 0.42)}px ${SANS}`;
      c.fillText("Continue", b.x + b.w / 2, b.y + b.h * 0.65);
      c.textAlign = "left";
    }
    {
      const g = L.logic;
      c.fillStyle = C.LIME;
      c.beginPath(); c.arc(g.x, g.y, g.r, 0, Math.PI * 2); c.fill();
      /* a spark: four points, drawn in */
      const star = (x: number, y: number, a: number) => {
        c.beginPath();
        for (let i = 0; i < 8; i++) {
          const q = i % 2 ? a * 0.26 : a, an = (i / 8) * Math.PI * 2 - Math.PI / 2;
          const px = x + Math.cos(an) * q, py = y + Math.sin(an) * q;
          if (i) c.lineTo(px, py); else c.moveTo(px, py);
        }
        c.closePath(); c.fill();
      };
      c.fillStyle = C.INK;
      star(g.x - g.r * 0.08, g.y + g.r * 0.06, g.r * 0.52);
      star(g.x + g.r * 0.42, g.y - g.r * 0.4, g.r * 0.2);
    }
    {
      const d = L.data, ry = d.w * 0.2;
      cylinder(c, d, true);
      c.fillStyle = C.INK_3; c.fill();
      c.strokeStyle = C.EDGE; c.lineWidth = 1.2; c.stroke();
      c.beginPath(); c.ellipse(d.x + d.w / 2, d.y + d.h * 0.5, d.w / 2, ry, 0, 0, Math.PI); c.stroke();
      c.fillStyle = C.LIME;
      c.beginPath(); c.ellipse(d.x + d.w / 2, d.y + ry, d.w / 2, ry, 0, 0, Math.PI * 2); c.fill();
    }
    if (L.status) {
      const s = L.status;
      rr(c, s, 12); c.fillStyle = C.INK_2; c.fill();
      c.strokeStyle = C.EDGE; c.lineWidth = 1; rr(c, s, 12); c.stroke();
      const p = s.w * 0.09;
      c.fillStyle = C.LIME;
      c.beginPath(); c.arc(s.x + p + 3, s.y + s.h * 0.27, 3.4, 0, Math.PI * 2); c.fill();
      c.fillStyle = C.BONE;
      c.font = `500 ${Math.max(8, Math.min(s.h * 0.15, s.w * 0.072))}px ${SANS}`;
      c.fillText("All systems normal", s.x + p + 13, s.y + s.h * 0.32);
      c.strokeStyle = C.LIME; c.lineWidth = 1.8;
      c.beginPath();
      [0.72, 0.6, 0.66, 0.5, 0.56, 0.42, 0.48, 0.36].forEach((v, i) => {
        const px = s.x + p + (i / 7) * (s.w - p * 2), py = s.y + s.h * (0.26 + v * 0.6);
        if (i) c.lineTo(px, py); else c.moveTo(px, py);
      });
      c.stroke();
    }

    /* the same captions, set properly */
    const ny = L.y1 + L.hs * 0.95;
    c.fillStyle = C.MUTE; c.textAlign = "center";
    c.font = `500 ${phone ? 8 : 9.5}px ${MONO}`;
    track(c, 1.2);
    c.fillText("PEOPLE", L.person.x, ny);
    c.fillText("INTERFACE", L.ui.x + L.ui.w / 2, ny);
    c.fillText("LOGIC", L.logic.x, ny);
    c.fillText("DATA", L.data.x + L.data.w / 2, ny);
    if (L.status) c.fillText("UPTIME", L.status.x + L.status.w / 2, ny);
    track(c, 0);
    c.textAlign = "left";
  },
};
