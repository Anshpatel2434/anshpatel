/* ============================================================
   PENCIL — the shared hand

   Everything a sketch is drawn with, and the handful of colours
   the finished version is made from. Both scenes draw through
   this, so a line on the first screen and a line on the second
   are visibly from the same pencil.
   ============================================================ */

export type Ctx = CanvasRenderingContext2D;
export type Rect = { x: number; y: number; w: number; h: number };
export type Pt = { x: number; y: number };

export const C = {
  GROUND: "#E8E3D9",
  INK: "#14120F",
  INK_2: "#221F19",
  INK_3: "#2E2A22",
  PAPER: "#F3EFE6",
  BONE: "#E8E3D9",
  MUTE: "#8D877A",
  SOFT: "#5E584C",
  LIME: "#CDF04B",
  PALE: "#DDEB9C",
  OLIVE: "#6F8A1E",
  PENCIL: "rgba(20,18,15,0.58)",
  PENCIL_2: "rgba(20,18,15,0.3)",
  NOTE: "rgba(84,104,18,0.98)",
  EDGE: "rgba(232,227,217,0.2)",
};

export const SANS = '"Archivo", ui-sans-serif, system-ui, sans-serif';
export const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
export const HAND = '"Caveat", "Segoe Print", cursive';

/* a small seeded generator, so a sketch is the same sketch
   every time it is redrawn */
let seed = 7;
export const reseed = (n: number) => { seed = n; };
export const rnd = () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const track = (c: Ctx, px: number) => {
  (c as unknown as { letterSpacing: string }).letterSpacing = px + "px";
};

export const rr = (c: Ctx, r: Rect, rad: number) => {
  c.beginPath();
  c.roundRect(r.x, r.y, r.w, r.h, Math.max(0, Math.min(rad, r.w / 2, r.h / 2)));
};

/* a ruled line never drawn with a ruler: it bows a little and
   overshoots its corner */
export function pline(c: Ctx, x0: number, y0: number, x1: number, y1: number) {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l, ny = dx / l;
  const o = Math.min(l * 0.06, 3 + rnd() * 3);
  const ax = x0 - (dx / l) * o, ay = y0 - (dy / l) * o;
  const bx = x1 + (dx / l) * o, by = y1 + (dy / l) * o;
  const bow = (rnd() - 0.5) * Math.min(5, l * 0.014);
  c.beginPath();
  c.moveTo(ax + (rnd() - 0.5), ay + (rnd() - 0.5));
  c.quadraticCurveTo((ax + bx) / 2 + nx * bow, (ay + by) / 2 + ny * bow, bx, by);
  c.stroke();
}
export function pbox(c: Ctx, r: Rect) {
  pline(c, r.x, r.y, r.x + r.w, r.y);
  pline(c, r.x + r.w, r.y, r.x + r.w, r.y + r.h);
  pline(c, r.x + r.w, r.y + r.h, r.x, r.y + r.h);
  pline(c, r.x, r.y + r.h, r.x, r.y);
}
/* the box that stands in for a picture that does not exist yet */
export function cross(c: Ctx, r: Rect) {
  pbox(c, r);
  pline(c, r.x, r.y, r.x + r.w, r.y + r.h);
  pline(c, r.x + r.w, r.y, r.x, r.y + r.h);
}
/* words that have not been written yet */
export function scribble(c: Ctx, x: number, y: number, w: number, amp: number) {
  c.beginPath();
  c.moveTo(x, y);
  const step = Math.max(5, amp * 1.7);
  for (let px = x + step, k = 0; px < x + w; px += step * (0.8 + rnd() * 0.4), k++)
    c.lineTo(px, y + (k % 2 ? -amp : amp) * (0.6 + rnd() * 0.5));
  c.stroke();
}
/* a note in the margin */
export function hand(c: Ctx, s: string, x: number, y: number, size: number, rot = 0, align: CanvasTextAlign = "left") {
  c.save();
  c.translate(x, y); c.rotate(rot);
  c.font = `400 ${size}px ${HAND}`;
  c.fillStyle = C.NOTE;
  c.textAlign = align;
  c.textBaseline = "alphabetic";
  c.fillText(s, 0, 0);
  c.restore();
}
function head(c: Ctx, x1: number, y1: number, a: number, n: number) {
  c.beginPath();
  c.moveTo(x1 - Math.cos(a - 0.45) * n, y1 - Math.sin(a - 0.45) * n);
  c.lineTo(x1, y1);
  c.lineTo(x1 - Math.cos(a + 0.45) * n, y1 - Math.sin(a + 0.45) * n);
  c.stroke();
}
/* a curved pointer from a note to the thing it is about */
export function arrow(c: Ctx, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, col = C.NOTE) {
  c.strokeStyle = col; c.lineWidth = 1.3;
  c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); c.stroke();
  head(c, x1, y1, Math.atan2(y1 - cy, x1 - cx), 8);
}
/* a straight one, between two parts; `drawn` gives it the pencil's wobble */
export function flow(c: Ctx, x0: number, y0: number, x1: number, y1: number, drawn: boolean) {
  if (drawn) pline(c, x0, y0, x1, y1);
  else { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
  head(c, x1, y1, Math.atan2(y1 - y0, x1 - x0), drawn ? 7 : 6);
}

/* sketchbook paper: the ground and a dot grid */
export function paper(c: Ctx, W: number, H: number, phone: boolean) {
  c.fillStyle = C.GROUND;
  c.fillRect(0, 0, W, H);
  const g = phone ? 20 : 26;
  c.fillStyle = "rgba(20,18,15,0.13)";
  for (let y = g / 2; y < H; y += g)
    for (let x = g / 2; x < W; x += g) c.fillRect(Math.round(x), Math.round(y), 1, 1);
  c.lineCap = "round"; c.lineJoin = "round";
}
/* ink is never one flat value: a slow pool of warmth in it */
export function inkGround(c: Ctx, W: number, H: number, px = 0.62, py = 0.3) {
  c.fillStyle = C.INK;
  c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(W * px, H * py, 0, W * px, H * py, Math.max(W, H) * 0.85);
  g.addColorStop(0, "rgba(64,58,44,0.6)");
  g.addColorStop(1, "rgba(20,18,15,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.textBaseline = "alphabetic";
  c.lineCap = "round"; c.lineJoin = "round";
}
/* lift a finished thing off the ink */
export function lifted(c: Ctx, blur: number, dy: number, alpha: number, draw: () => void) {
  c.save();
  c.shadowColor = `rgba(0,0,0,${alpha})`; c.shadowBlur = blur; c.shadowOffsetY = dy;
  draw();
  c.restore();
}
/* draw something turned a few degrees about its own middle, the
   way a sheet pinned to a board is never quite square */
export function turned(c: Ctx, r: Rect, deg: number, draw: () => void) {
  c.save();
  c.translate(r.x + r.w / 2, r.y + r.h / 2);
  c.rotate((deg * Math.PI) / 180);
  c.translate(-(r.x + r.w / 2), -(r.y + r.h / 2));
  draw();
  c.restore();
}
