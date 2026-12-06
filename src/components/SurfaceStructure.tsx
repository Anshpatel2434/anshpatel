import { useEffect, useRef } from "react";

/* ============================================================
   WHAT HE IS, FOUND BY INK

   The page is bare paper until ink reaches it. Ink is injected
   at a fast-travelling source and carried on a curl field into
   a half-resolution buffer. That buffer's alpha is the reveal,
   read at two depths:

     thin ink   the STRUCTURE — outlines, the plan
     thick ink  the SURFACE — the finished, dark, designed thing

   Cubing the mask gives the second threshold for nothing.

   FOUR THINGS CHANGED FROM THE LAST BUILD

   1. SPEED. Nobody waits five seconds. The source now crosses
      the frame several times faster, pours more, and the ink
      clears quicker — so the whole composition is swept within
      about two seconds of landing, over and over.

   2. THESE ARE THINGS, NOT BLOBS. A GitHub mark, Claude's
      asterisk, a code editor, a terminal, braces, a slash-tag,
      a node graph, a neural net, a database, a branch graph, a
      laptop, a mug. Nothing abstract. The set is the portrait.

   3. THE CONTRAST IS INVERTED. Bright paper ground, and the
      revealed design is DARK — near-black panels with an amber
      accent. A dark thing surfacing out of a bright page is
      far more arresting than a pale thing on a pale page.

   4. ONE ACCENT, warm, on the dark side only.
   ============================================================ */

/* bright ground, dark reveal */
const GROUND = "#E8E3D9";
const S_LINE = "#B0A999";   /* structure outline */
const S_HAIR = "#C7C0B0";   /* structure hatch + detail */
const PANEL = "#14120F";    /* the dark, finished thing */
const PANEL_2 = "#221F19";
const P_TEXT = "#E8E3D9";
const P_MUTE = "#7A756A";
const ACC = "#CDF04B";      /* the one accent, inside the dark only */
const ACC_2 = "#8E8878";    /* status only, used three times */

type Kind =
  | "editor" | "terminal" | "browser" | "chart"
  | "github" | "claude" | "braces" | "slash" | "caret"
  | "graph" | "neural" | "db" | "branch" | "laptop" | "mug";
type Item = { k: Kind; x: number; y: number; w: number; h: number };

/* Placed around the copy: the name top-left, the claim across
   the middle, the sentence bottom-left, the scroll cue
   bottom-right. */
const WIDE: Item[] = [
  { k: "editor", x: 0.22, y: 0.05, w: 0.26, h: 0.19 },
  { k: "terminal", x: 0.51, y: 0.05, w: 0.17, h: 0.12 },
  { k: "github", x: 0.72, y: 0.055, w: 0.05, h: 0.085 },
  { k: "claude", x: 0.8, y: 0.05, w: 0.055, h: 0.095 },
  { k: "braces", x: 0.885, y: 0.07, w: 0.055, h: 0.07 },
  { k: "branch", x: 0.51, y: 0.19, w: 0.17, h: 0.07 },
  { k: "graph", x: 0.03, y: 0.33, w: 0.13, h: 0.16 },
  { k: "db", x: 0.04, y: 0.54, w: 0.065, h: 0.095 },
  { k: "neural", x: 0.86, y: 0.34, w: 0.1, h: 0.14 },
  { k: "slash", x: 0.885, y: 0.53, w: 0.07, h: 0.07 },
  { k: "laptop", x: 0.4, y: 0.7, w: 0.12, h: 0.12 },
  { k: "chart", x: 0.55, y: 0.7, w: 0.15, h: 0.14 },
  { k: "browser", x: 0.72, y: 0.68, w: 0.15, h: 0.14 },
  { k: "mug", x: 0.385, y: 0.865, w: 0.045, h: 0.06 },
  { k: "caret", x: 0.655, y: 0.875, w: 0.04, h: 0.05 },
];

const TALL: Item[] = [
  { k: "editor", x: 0.08, y: 0.1, w: 0.56, h: 0.13 },
  { k: "github", x: 0.72, y: 0.1, w: 0.1, h: 0.065 },
  { k: "claude", x: 0.86, y: 0.095, w: 0.1, h: 0.075 },
  { k: "terminal", x: 0.08, y: 0.25, w: 0.44, h: 0.08 },
  { k: "braces", x: 0.62, y: 0.25, w: 0.12, h: 0.055 },
  { k: "graph", x: 0.08, y: 0.42, w: 0.24, h: 0.1 },
  { k: "neural", x: 0.7, y: 0.42, w: 0.22, h: 0.1 },
  { k: "chart", x: 0.08, y: 0.6, w: 0.4, h: 0.1 },
  { k: "laptop", x: 0.58, y: 0.6, w: 0.24, h: 0.1 },
  { k: "mug", x: 0.72, y: 0.86, w: 0.1, h: 0.055 },
];

export default function SurfaceStructure({ motion }: { motion: boolean }) {
  const host = useRef<HTMLCanvasElement | null>(null);
  const running = useRef(motion);
  useEffect(() => { running.current = motion; }, [motion]);

  useEffect(() => {
    const cv = host.current;
    if (!cv) return;
    const ctx = cv.getContext("2d", { alpha: false });
    if (!ctx) return;

    const mk = () => document.createElement("canvas");
    const structC = mk(), surfC = mk(), maskC = mk(), tmpC = mk(), inkC = mk();
    let W = 0, H = 0, dpr = 1, phone = false;
    const MS = 0.5;
    let items: Item[] = [];
    let raf = 0, t = 0;

    const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
    };

    /* ============ the two renderers ============
       Same geometry both times. `S` is true for the outline
       pass and false for the finished pass, so each object is
       described once and drawn twice. */
    function draw(c: CanvasRenderingContext2D, it: Item, S: boolean) {
      const x = it.x * W, y = it.y * H, w = it.w * W, h = it.h * H;
      const u = Math.min(w, h);
      const line = S ? S_LINE : PANEL;
      c.lineJoin = "round";
      c.lineCap = "round";

      const pane = () => {
        if (S) {
          c.strokeStyle = S_LINE; c.lineWidth = 1.2;
          rr(c, x, y, w, h, 6); c.stroke();
        } else {
          c.save();
          c.shadowColor = "rgba(10,12,18,0.22)";
          c.shadowBlur = 26; c.shadowOffsetY = 9;
          rr(c, x, y, w, h, 7); c.fillStyle = PANEL; c.fill();
          c.restore();
        }
      };
      const bar = (bx: number, by: number, bw: number, bh: number, col: string) => {
        if (S) { c.strokeStyle = S_HAIR; c.lineWidth = 1; c.strokeRect(bx, by, Math.max(2, bw), Math.max(2, bh)); }
        else { c.fillStyle = col; rr(c, bx, by, Math.max(2, bw), Math.max(2, bh), 2); c.fill(); }
      };
      /* a filled silhouette in the finished pass, an outline in
         the structural one — one path, both readings */
      const shape = (path: () => void, col = line, lw = 1.6) => {
        path();
        if (S) { c.strokeStyle = S_LINE; c.lineWidth = lw; c.stroke(); }
        else { c.fillStyle = col; c.fill(); }
      };

      switch (it.k) {
        case "editor": {
          pane();
          const sw = w * 0.26;
          if (!S) { c.fillStyle = PANEL_2; rr(c, x + 1, y + 1, sw, h - 2, 6); c.fill(); }
          else { c.strokeStyle = S_HAIR; c.lineWidth = 1; c.strokeRect(x + 2, y + 2, sw, h - 4); }
          for (let k = 0; k < 5; k++)
            bar(x + 10, y + 14 + k * 13, sw * (0.62 - k * 0.07), 5, k === 1 ? ACC : P_MUTE);
          for (let k = 0; k < 6; k++) {
            const ly = y + 14 + k * ((h - 24) / 6);
            const ind = (k % 3) * 11;
            bar(x + sw + 12 + ind, ly, w * 0.06, 5, ACC);
            bar(x + sw + 12 + ind + w * 0.08, ly, (w - sw) * (0.22 + ((k * 5) % 6) / 12), 5, P_TEXT);
            if (k % 2) bar(x + sw + 12 + ind + w * 0.08 + (w - sw) * 0.3, ly, w * 0.07, 5, ACC_2);
          }
          return;
        }
        case "terminal": {
          pane();
          if (!S) { c.fillStyle = PANEL_2; rr(c, x + 1, y + 1, w - 2, 13, 6); c.fill(); }
          else { c.strokeStyle = S_HAIR; c.lineWidth = 1; c.strokeRect(x + 2, y + 2, w - 4, 11); }
          for (let k = 0; k < 3; k++) {
            bar(x + 11, y + 22 + k * 13, 7, 5, ACC_2);
            bar(x + 22, y + 22 + k * 13, w * (0.42 - k * 0.09), 5, P_TEXT);
          }
          return;
        }
        case "browser": {
          pane();
          if (!S) { c.fillStyle = PANEL_2; rr(c, x + 1, y + 1, w - 2, 15, 6); c.fill(); }
          else { c.strokeStyle = S_HAIR; c.lineWidth = 1; c.strokeRect(x + 2, y + 2, w - 4, 13); }
          [0, 1, 2].forEach((k) => {
            c.beginPath(); c.arc(x + 12 + k * 9, y + 8.5, 2.8, 0, Math.PI * 2);
            if (S) { c.strokeStyle = S_HAIR; c.lineWidth = 1; c.stroke(); }
            else { c.fillStyle = k === 0 ? ACC : P_MUTE; c.fill(); }
          });
          bar(x + 12, y + 24, w - 24, h * 0.3, ACC);
          bar(x + 18, y + 24 + h * 0.1, w * 0.4, 6, PANEL);
          for (let k = 0; k < 3; k++)
            bar(x + 12 + k * ((w - 24) / 3), y + h * 0.66, (w - 24) / 3 - 6, h * 0.22, k === 1 ? ACC_2 : PANEL_2);
          return;
        }
        case "chart": {
          pane();
          bar(x + 12, y + 12, w * 0.32, 6, P_TEXT);
          const n = 7, bw = (w - 24) / n - 4;
          for (let k = 0; k < n; k++) {
            const bh = (h - 36) * (0.28 + ((k * 7) % 5) / 6);
            bar(x + 12 + k * (bw + 4), y + h - 12 - bh, bw, bh, k === n - 2 ? ACC : PANEL_2);
          }
          return;
        }
        case "github": {
          /* Hand-built from overlapping primitives rather than
             one long bezier: head, two ears, two legs and a
             tail, all in a single path so the nonzero winding
             unions them. The bezier version came out a
             crescent. */
          const cx = x + w / 2, cy = y + h * 0.5, r = u * 0.4;
          shape(() => {
            c.beginPath();
            c.arc(cx, cy, r, 0, Math.PI * 2);
            c.moveTo(cx - r * 0.95, cy - r * 0.55);
            c.arc(cx - r * 0.62, cy - r * 0.82, r * 0.34, 0, Math.PI * 2);
            c.moveTo(cx + r * 0.3, cy - r * 0.82);
            c.arc(cx + r * 0.62, cy - r * 0.82, r * 0.34, 0, Math.PI * 2);
            c.moveTo(cx - r * 0.52, cy + r * 0.6);
            c.rect(cx - r * 0.52, cy + r * 0.6, r * 0.34, r * 0.78);
            c.rect(cx + r * 0.18, cy + r * 0.6, r * 0.34, r * 0.78);
          }, PANEL, 1.4);
          /* the tail, drawn as a stroke in both passes */
          c.strokeStyle = S ? S_LINE : PANEL;
          c.lineWidth = u * 0.1;
          c.beginPath();
          c.moveTo(cx - r * 0.95, cy + r * 0.1);
          c.quadraticCurveTo(cx - r * 1.5, cy + r * 0.5, cx - r * 1.2, cy + r * 1.25);
          c.stroke();
          if (!S) {
            c.fillStyle = GROUND;
            c.beginPath();
            c.arc(cx - r * 0.33, cy - r * 0.12, r * 0.15, 0, Math.PI * 2);
            c.arc(cx + r * 0.33, cy - r * 0.12, r * 0.15, 0, Math.PI * 2);
            c.fill();
          }
          return;
        }
        case "claude": {
          /* the asterisk: twelve tapered rays from one centre */
          const cx = x + w / 2, cy = y + h / 2, r = u * 0.5;
          for (let k = 0; k < 12; k++) {
            const a = (k / 12) * Math.PI * 2;
            const wd = r * (k % 3 === 0 ? 0.17 : 0.11);
            shape(() => {
              c.beginPath();
              c.moveTo(cx + Math.cos(a - 0.5) * wd, cy + Math.sin(a - 0.5) * wd);
              c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
              c.lineTo(cx + Math.cos(a + 0.5) * wd, cy + Math.sin(a + 0.5) * wd);
              c.closePath();
            }, S ? line : (k % 3 === 0 ? ACC : PANEL), 1.1);
          }
          return;
        }
        case "braces": {
          c.lineWidth = u * 0.14;
          c.strokeStyle = S ? S_LINE : PANEL;
          [-1, 1].forEach((d) => {
            const bx = x + w / 2 + d * w * 0.3;
            c.beginPath();
            c.moveTo(bx + d * w * 0.16, y + h * 0.08);
            c.quadraticCurveTo(bx, y + h * 0.12, bx, y + h * 0.38);
            c.quadraticCurveTo(bx, y + h * 0.5, bx - d * w * 0.12, y + h * 0.5);
            c.quadraticCurveTo(bx, y + h * 0.5, bx, y + h * 0.62);
            c.quadraticCurveTo(bx, y + h * 0.88, bx + d * w * 0.16, y + h * 0.92);
            c.stroke();
          });
          if (!S) {
            c.strokeStyle = ACC; c.lineWidth = u * 0.05;
            c.beginPath();
            c.moveTo(x + w * 0.42, y + h * 0.5); c.lineTo(x + w * 0.58, y + h * 0.5);
            c.stroke();
          }
          return;
        }
        case "slash": {
          c.lineWidth = u * 0.13;
          c.strokeStyle = S ? S_LINE : PANEL;
          c.beginPath();
          c.moveTo(x + w * 0.3, y + h * 0.18); c.lineTo(x + w * 0.08, y + h * 0.5);
          c.lineTo(x + w * 0.3, y + h * 0.82);
          c.moveTo(x + w * 0.7, y + h * 0.18); c.lineTo(x + w * 0.92, y + h * 0.5);
          c.lineTo(x + w * 0.7, y + h * 0.82);
          c.stroke();
          c.strokeStyle = S ? S_HAIR : ACC;
          c.beginPath();
          c.moveTo(x + w * 0.58, y + h * 0.14); c.lineTo(x + w * 0.42, y + h * 0.86);
          c.stroke();
          return;
        }
        case "caret": {
          shape(() => { rr(c, x + w * 0.1, y, w * 0.14, h, 1); }, ACC);
          bar(x + w * 0.34, y + h * 0.3, w * 0.6, h * 0.16, P_MUTE);
          return;
        }
        case "graph": {
          /* architecture: tiers, orthogonal routes, shaped nodes */
          const pts: [number, number][] = [
            [0.12, 0.2], [0.12, 0.78], [0.5, 0.5], [0.88, 0.22], [0.88, 0.76],
          ];
          c.strokeStyle = S ? S_HAIR : P_MUTE;
          c.lineWidth = 1.4;
          c.beginPath();
          [[0, 2], [1, 2], [2, 3], [2, 4]].forEach(([a, b2]) => {
            const ax = x + pts[a][0] * w, ay = y + pts[a][1] * h;
            const bx = x + pts[b2][0] * w, by = y + pts[b2][1] * h;
            const mx = (ax + bx) / 2;
            c.moveTo(ax, ay); c.lineTo(mx, ay); c.lineTo(mx, by); c.lineTo(bx, by);
          });
          c.stroke();
          pts.forEach((p, k) => {
            const px = x + p[0] * w, py = y + p[1] * h, r = u * 0.1;
            shape(() => {
              c.beginPath();
              if (k === 2) c.arc(px, py, r, 0, Math.PI * 2);
              else if (k < 2) c.rect(px - r, py - r, r * 2, r * 2);
              else { c.moveTo(px, py - r); c.lineTo(px + r, py); c.lineTo(px, py + r); c.lineTo(px - r, py); c.closePath(); }
            }, k === 2 ? ACC : PANEL, 1.4);
          });
          return;
        }
        case "neural": {
          const cols = [3, 4, 2];
          const pos: [number, number][][] = cols.map((n, ci) =>
            Array.from({ length: n }, (_, ri) => [
              x + w * (0.12 + ci * 0.38),
              y + h * ((ri + 1) / (n + 1)),
            ] as [number, number]));
          c.strokeStyle = S ? S_HAIR : P_MUTE;
          c.lineWidth = 0.9;
          c.beginPath();
          for (let ci = 0; ci < pos.length - 1; ci++)
            pos[ci].forEach((a) => pos[ci + 1].forEach((b2) => {
              c.moveTo(a[0], a[1]); c.lineTo(b2[0], b2[1]);
            }));
          c.stroke();
          pos.flat().forEach((p, k) => {
            shape(() => { c.beginPath(); c.arc(p[0], p[1], u * 0.075, 0, Math.PI * 2); },
              k % 4 === 1 ? ACC : PANEL, 1.3);
          });
          return;
        }
        case "db": {
          const r = w * 0.5, cy = y + h * 0.18, gap = h * 0.3;
          for (let k = 2; k >= 0; k--) {
            shape(() => {
              c.beginPath();
              c.ellipse(x + r, cy + k * gap, r, h * 0.16, 0, 0, Math.PI * 2);
            }, k === 0 ? ACC : PANEL, 1.3);
          }
          c.strokeStyle = S ? S_LINE : PANEL;
          c.lineWidth = S ? 1.3 : 2.4;
          c.beginPath();
          c.moveTo(x, cy); c.lineTo(x, cy + 2 * gap);
          c.moveTo(x + w, cy); c.lineTo(x + w, cy + 2 * gap);
          c.stroke();
          return;
        }
        case "branch": {
          c.strokeStyle = S ? S_HAIR : P_MUTE;
          c.lineWidth = 1.6;
          c.beginPath();
          c.moveTo(x + w * 0.06, y + h * 0.3); c.lineTo(x + w * 0.94, y + h * 0.3);
          c.moveTo(x + w * 0.35, y + h * 0.3);
          c.bezierCurveTo(x + w * 0.5, y + h * 0.3, x + w * 0.52, y + h * 0.8, x + w * 0.7, y + h * 0.8);
          c.lineTo(x + w * 0.94, y + h * 0.8);
          c.stroke();
          [[0.06, 0.3], [0.35, 0.3], [0.64, 0.3], [0.94, 0.3], [0.7, 0.8], [0.94, 0.8]]
            .forEach(([px, py], k) => {
              shape(() => { c.beginPath(); c.arc(x + px * w, y + py * h, u * 0.11, 0, Math.PI * 2); },
                k === 3 ? ACC : PANEL, 1.3);
            });
          return;
        }
        case "laptop": {
          shape(() => { rr(c, x + w * 0.1, y + h * 0.1, w * 0.8, h * 0.58, 4); }, PANEL, 1.5);
          if (!S) {
            c.fillStyle = PANEL_2;
            rr(c, x + w * 0.14, y + h * 0.15, w * 0.72, h * 0.48, 2); c.fill();
            c.fillStyle = ACC;
            c.fillRect(x + w * 0.19, y + h * 0.24, w * 0.3, h * 0.05);
            c.fillStyle = P_TEXT;
            c.fillRect(x + w * 0.19, y + h * 0.36, w * 0.44, h * 0.05);
            c.fillRect(x + w * 0.19, y + h * 0.48, w * 0.26, h * 0.05);
          }
          shape(() => { rr(c, x, y + h * 0.72, w, h * 0.12, 3); }, PANEL_2, 1.5);
          return;
        }
        default: {
          /* mug */
          shape(() => { rr(c, x, y + h * 0.22, w * 0.76, h * 0.7, 3); }, PANEL, 1.4);
          shape(() => {
            c.beginPath();
            c.arc(x + w * 0.8, y + h * 0.5, w * 0.2, -1.2, 1.2);
            c.closePath();
          }, PANEL_2, 1.4);
          if (!S) { c.fillStyle = ACC; rr(c, x + w * 0.08, y + h * 0.3, w * 0.6, h * 0.1, 2); c.fill(); }
          c.strokeStyle = S ? S_HAIR : P_MUTE;
          c.lineWidth = 1.2;
          for (let k = 0; k < 2; k++) {
            c.beginPath();
            c.moveTo(x + w * (0.22 + k * 0.3), y + h * 0.16);
            c.quadraticCurveTo(x + w * (0.34 + k * 0.3), y + h * 0.06, x + w * (0.22 + k * 0.3), y);
            c.stroke();
          }
          return;
        }
      }
    }

    function paintLayer(target: HTMLCanvasElement, S: boolean) {
      const c = target.getContext("2d")!;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      items.forEach((it) => draw(c, it, S));
    }

    /* ========================= THE INK ======================== */
    type Drop = { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number };
    let drops: Drop[] = [];
    const src = { x: 0, y: 0, vx: 0, vy: 0 };
    const ptr = { x: 0, y: 0, on: false };
    let dab: HTMLCanvasElement;

    function makeDab() {
      dab = mk();
      dab.width = dab.height = 64;
      const d = dab.getContext("2d")!;
      const g = d.createRadialGradient(32, 32, 0, 32, 32, 32);
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        g.addColorStop(u, `rgba(255,255,255,${Math.exp(-3.6 * u * u) * (1 - u)})`);
      }
      d.fillStyle = g;
      d.fillRect(0, 0, 64, 64);
    }

    function curl(x: number, y: number): [number, number] {
      const k = 0.009;
      const u = Math.sin(x * k + t * 0.13) + Math.sin(y * k * 1.31 - t * 0.1) * 0.9;
      const v = Math.cos(y * k * 0.88 - t * 0.085) + Math.cos(x * k * 1.19 + t * 0.115) * 0.9;
      const an = Math.atan2(u, v);
      return [Math.cos(an), Math.sin(an)];
    }

    function emit(n: number) {
      for (let i = 0; i < n; i++) {
        const a2 = Math.random() * Math.PI * 2;
        const d2 = Math.random() * 12;
        drops.push({
          x: src.x + Math.cos(a2) * d2,
          y: src.y + Math.sin(a2) * d2,
          vx: src.vx * 0.5 + Math.cos(a2) * (0.15 + Math.random() * 0.4),
          vy: src.vy * 0.5 + Math.sin(a2) * (0.15 + Math.random() * 0.4),
          r: 14 + Math.random() * 26,
          life: 0,
          max: 110 + Math.random() * 120,
        });
      }
    }

    function build() {
      const rect = cv!.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = Math.max(1, Math.round(rect.width));
      H = Math.max(1, Math.round(rect.height));
      phone = W < 760;
      items = phone ? TALL : WIDE;
      [cv!, structC, surfC, tmpC].forEach((k) => {
        k.width = Math.round(W * dpr); k.height = Math.round(H * dpr);
      });
      [maskC, inkC].forEach((k) => {
        k.width = Math.round(W * MS); k.height = Math.round(H * MS);
      });
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      drops = [];
      makeDab();
      src.x = inkC.width * 0.5;
      src.y = inkC.height * 0.3;
      paintLayer(structC, true);
      paintLayer(surfC, false);
    }

    function step() {
      t += 0.016;
      const iw = inkC.width, ih = inkC.height;

      const px = src.x, py = src.y;
      if (ptr.on) {
        src.x += (ptr.x * MS - src.x) * 0.22;
        src.y += (ptr.y * MS - src.y) * 0.22;
      } else {
        /* Three fast, incommensurable frequencies. It crosses
           the whole frame in a couple of seconds instead of
           drifting, which is the difference between a page that
           looks alive and one nobody waits for. */
        /* Slow. Watching hers, the premium feeling comes
           from a large soft mass moving CALMLY and never
           stopping — not from speed. The last build swept fast
           and read as flicker. */
        src.x = iw * (0.5 + 0.46 * Math.sin(t * 0.23) * Math.cos(t * 0.082));
        src.y = ih * (0.5 + 0.44 * Math.sin(t * 0.167 + 1.1) * Math.cos(t * 0.058));
      }
      src.vx = src.x - px;
      src.vy = src.y - py;

      const ic = inkC.getContext("2d")!;
      ic.globalCompositeOperation = "destination-out";
      ic.fillStyle = "rgba(0,0,0,0.0085)";
      ic.fillRect(0, 0, iw, ih);
      ic.globalCompositeOperation = "source-over";

      emit(4);
      if (drops.length > 560) drops.splice(0, drops.length - 560);

      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        const [cx, cy] = curl(d.x, d.y);
        d.vx = d.vx * 0.965 + cx * 0.17;
        d.vy = d.vy * 0.965 + cy * 0.17;
        d.x += d.vx; d.y += d.vy;
        d.life++;
        const age = d.life / d.max;
        if (age >= 1 || d.x < -70 || d.x > iw + 70 || d.y < -70 || d.y > ih + 70) {
          drops.splice(i, 1);
          continue;
        }
        const env = age < 0.16 ? age / 0.16 : age > 0.56 ? (1 - age) / 0.44 : 1;
        const r = d.r * (0.6 + env * 0.65);
        ic.globalAlpha = 0.075 * env;
        ic.drawImage(dab, d.x - r, d.y - r, r * 2, r * 2);
      }
      ic.globalAlpha = 1;

      /* the dense threshold, alpha cubed */
      const bc = maskC.getContext("2d")!;
      bc.setTransform(1, 0, 0, 1, 0, 0);
      bc.clearRect(0, 0, iw, ih);
      bc.drawImage(inkC, 0, 0);
      bc.globalCompositeOperation = "destination-in";
      bc.drawImage(inkC, 0, 0);
      bc.drawImage(inkC, 0, 0);
      bc.globalCompositeOperation = "source-over";

      const tc = tmpC.getContext("2d")!;
      const tw = tmpC.width, th = tmpC.height;
      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.fillStyle = GROUND;
      ctx!.fillRect(0, 0, tw, th);

      /* The plan is ALWAYS on, quietly. Masking it too meant
         whole regions blinked in and out, which is the opposite
         of premium — hers never flickers, it just moves. Only
         the finished, dark version is found by the ink. */
      ctx!.globalAlpha = 0.52;
      ctx!.drawImage(structC, 0, 0);
      ctx!.globalAlpha = 1;

      tc.setTransform(1, 0, 0, 1, 0, 0);
      tc.clearRect(0, 0, tw, th);
      tc.drawImage(surfC, 0, 0);
      tc.globalCompositeOperation = "destination-in";
      tc.drawImage(maskC, 0, 0, tw, th);
      tc.globalCompositeOperation = "source-over";
      ctx!.drawImage(tmpC, 0, 0);

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function loop() {
      raf = requestAnimationFrame(loop);
      if (running.current) step();
    }

    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true;
    };
    const leave = () => { ptr.on = false; };

    build();
    for (let i = 0; i < 260; i++) step();
    const ro = new ResizeObserver(() => build());
    ro.observe(cv);
    window.addEventListener("pointermove", move, { passive: true });
    cv.addEventListener("pointerleave", leave, { passive: true });
    loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={host} className="hn-ink" aria-hidden="true" />;
}
