import type { Env, Scene } from "./engine";
import {
  C, SANS, MONO, type Ctx, type Rect,
  reseed, track, rr, pline, pbox, cross, scribble, hand, arrow, paper, inkGround, lifted, turned,
} from "./pencil";

/* ============================================================
   THE SECOND SCREEN'S SHEET

   What an idea can turn into, pinned across the whole width
   like sheets on a wall rather than sat in a column beside a
   paragraph: a homepage, the app that goes with it, the numbers
   behind it, an assistant that answers for it, and a customer
   getting in touch.

   The shop is invented. None of this is a project; it is a
   picture of the kinds of thing a rough idea becomes.
   ============================================================ */

type Plan = {
  hs: number;
  site: Rect; app: Rect; dash: Rect; chat: Rect; toast: Rect | null;
  rot: number[];
};

function plan(env: Env): Plan {
  const { W, H, phone } = env;
  const R = (x: number, y: number, w: number, h: number): Rect => ({ x: x * W, y: y * H, w: w * W, h: h * H });
  /* keep each sheet a believable shape whatever the window is */
  const fit = (r: Rect, ratio: number): Rect => {
    const h = Math.min(r.h, r.w * ratio);
    return { x: r.x, y: r.y + (r.h - h) / 2, w: r.w, h };
  };
  if (phone) {
    return {
      hs: 15,
      site: fit(R(0.05, 0.05, 0.74, 0.25), 0.7),
      app: fit(R(0.65, 0.2, 0.29, 0.4), 2.1),
      dash: fit(R(0.05, 0.37, 0.55, 0.25), 0.8),
      chat: fit(R(0.1, 0.68, 0.8, 0.26), 0.62),
      toast: null,
      rot: [-1.5, 3, 2, -2, 0],
    };
  }
  return {
    hs: Math.max(17, Math.min(22, W * 0.0145)),
    site: fit(R(0.05, 0.15, 0.36, 0.5), 0.66),
    app: fit(R(0.35, 0.33, 0.125, 0.57), 2.15),
    dash: fit(R(0.55, 0.08, 0.245, 0.4), 0.8),
    chat: fit(R(0.695, 0.43, 0.255, 0.4), 0.78),
    toast: fit(R(0.505, 0.665, 0.165, 0.115), 0.36),
    rot: [-2, 3, 2, -2.5, 1.5],
  };
}

/* ======================== the homepage ======================= */
function siteSketch(c: Ctx, s: Rect, phone: boolean, hs: number) {
  const p = s.w * 0.05, bar = s.h * 0.1;
  c.fillStyle = C.GROUND; c.fillRect(s.x, s.y, s.w, s.h);
  c.strokeStyle = C.PENCIL; c.lineWidth = 1.5;
  pbox(c, s);
  pline(c, s.x, s.y + bar, s.x + s.w, s.y + bar);
  c.lineWidth = 1.2;
  for (let k = 0; k < 3; k++) {
    c.beginPath(); c.arc(s.x + p * 0.6 + k * 12, s.y + bar / 2, 3.4, 0, Math.PI * 2); c.stroke();
  }
  c.strokeStyle = C.PENCIL_2;
  for (let k = 0; k < 3; k++) scribble(c, s.x + s.w * (0.66 + k * 0.1), s.y + bar / 2, s.w * 0.06, 1.6);
  c.strokeStyle = C.PENCIL; c.lineWidth = phone ? 2.4 : 3.2;
  scribble(c, s.x + p, s.y + s.h * 0.34, s.w * 0.4, phone ? 4 : 6);
  scribble(c, s.x + p, s.y + s.h * 0.47, s.w * 0.3, phone ? 4 : 6);
  c.strokeStyle = C.PENCIL_2; c.lineWidth = 1.2;
  scribble(c, s.x + p, s.y + s.h * 0.59, s.w * 0.36, 1.8);
  scribble(c, s.x + p, s.y + s.h * 0.65, s.w * 0.27, 1.8);
  c.strokeStyle = C.PENCIL; c.lineWidth = 1.4;
  const btn = { x: s.x + p, y: s.y + s.h * 0.74, w: s.w * 0.24, h: s.h * 0.11 };
  rr(c, btn, btn.h / 2); c.stroke();
  const img = { x: s.x + s.w * 0.52, y: s.y + bar + s.h * 0.08, w: s.w * 0.43, h: s.h * 0.68 };
  cross(c, img);
  hand(c, "a big photo", img.x + img.w * 0.2, img.y + img.h * 0.22, hs, -0.05);
  if (!phone) hand(c, "what you sell, in one line", s.x + p + s.w * 0.02, s.y + s.h * 0.24, hs, -0.03);
  hand(c, "a homepage", s.x + s.w * 0.3, s.y - 14, hs * 1.15, -0.02);
  arrow(c, s.x + s.w * 0.28, s.y - 20, s.x + s.w * 0.2, s.y - 26, s.x + s.w * 0.16, s.y - 4);
}

function siteDone(c: Ctx, s: Rect, phone: boolean) {
  const p = s.w * 0.05, u = s.h, bar = u * 0.1;
  lifted(c, 50, 22, 0.55, () => { rr(c, s, 12); c.fillStyle = C.PAPER; c.fill(); });
  c.save();
  rr(c, s, 12); c.clip();
  c.fillStyle = "#E9E4D8"; c.fillRect(s.x, s.y, s.w, bar);
  for (let k = 0; k < 3; k++) {
    c.fillStyle = "#C9C2B2";
    c.beginPath(); c.arc(s.x + p * 0.6 + k * 12, s.y + bar / 2, 3.4, 0, Math.PI * 2); c.fill();
  }
  c.fillStyle = C.INK;
  c.font = `700 ${Math.max(9, u * 0.036)}px ${SANS}`;
  c.fillText("KILN STUDIO", s.x + p * 0.6 + 44, s.y + bar / 2 + u * 0.013);
  c.font = `500 ${Math.max(8, u * 0.03)}px ${SANS}`;
  c.fillStyle = C.SOFT;
  ["Shop", "Story", "Visit"].forEach((w, k) =>
    c.fillText(w, s.x + s.w * (0.68 + k * 0.1), s.y + bar / 2 + u * 0.011));
  c.fillStyle = C.OLIVE;
  c.font = `600 ${Math.max(8, u * 0.028)}px ${MONO}`;
  c.fillText("NEW COLLECTION", s.x + p, s.y + u * 0.26);
  c.fillStyle = C.INK;
  c.font = `600 ${Math.max(15, u * 0.105)}px ${SANS}`;
  track(c, -0.6);
  c.fillText("Made by hand,", s.x + p, s.y + u * 0.39);
  c.fillText("made to last.", s.x + p, s.y + u * 0.51);
  track(c, 0);
  if (!phone) {
    c.fillStyle = C.SOFT;
    c.font = `400 ${Math.max(9, u * 0.036)}px ${SANS}`;
    c.fillText("Stoneware thrown in small batches,", s.x + p, s.y + u * 0.6);
    c.fillText("glazed and fired in our own kiln.", s.x + p, s.y + u * 0.655);
  }
  const btn = { x: s.x + p, y: s.y + u * 0.74, w: s.w * 0.24, h: u * 0.11 };
  rr(c, btn, btn.h / 2); c.fillStyle = C.INK; c.fill();
  c.fillStyle = C.LIME;
  c.font = `600 ${Math.max(8, u * 0.034)}px ${SANS}`;
  c.textAlign = "center";
  c.fillText(phone ? "Shop" : "Shop the collection", btn.x + btn.w / 2, btn.y + btn.h / 2 + u * 0.012);
  c.textAlign = "left";

  /* the photo: a shelf of pots in soft light */
  const im = { x: s.x + s.w * 0.52, y: s.y + bar + u * 0.08, w: s.w * 0.43, h: u * 0.68 };
  c.save();
  rr(c, im, 10); c.clip();
  const sky = c.createLinearGradient(im.x, im.y, im.x + im.w, im.y + im.h);
  sky.addColorStop(0, C.PALE); sky.addColorStop(0.55, "#E9E6C8"); sky.addColorStop(1, "#D9D2BE");
  c.fillStyle = sky; c.fillRect(im.x, im.y, im.w, im.h);
  const sun = c.createRadialGradient(im.x + im.w * 0.72, im.y + im.h * 0.26, 0, im.x + im.w * 0.72, im.y + im.h * 0.26, im.w * 0.5);
  sun.addColorStop(0, "rgba(255,255,240,0.95)"); sun.addColorStop(1, "rgba(255,255,240,0)");
  c.fillStyle = sun; c.fillRect(im.x, im.y, im.w, im.h);
  const floor = im.y + im.h * 0.8;
  c.fillStyle = "#C7BFA8"; c.fillRect(im.x, floor, im.w, im.h);
  /* three vessels, each one closed curve */
  const pot = (cx: number, w: number, h: number, neck: number, col: string) => {
    const b = floor + im.h * 0.03, top = b - h;
    c.fillStyle = "rgba(20,18,15,0.16)";
    c.beginPath(); c.ellipse(cx + w * 0.12, b, w * 0.6, im.h * 0.022, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(cx - w * neck, top);
    c.bezierCurveTo(cx - w * neck, top + h * 0.22, cx - w * 0.56, top + h * 0.3, cx - w * 0.52, top + h * 0.62);
    c.bezierCurveTo(cx - w * 0.5, top + h * 0.9, cx - w * 0.3, b, cx - w * 0.24, b);
    c.lineTo(cx + w * 0.24, b);
    c.bezierCurveTo(cx + w * 0.3, b, cx + w * 0.5, top + h * 0.9, cx + w * 0.52, top + h * 0.62);
    c.bezierCurveTo(cx + w * 0.56, top + h * 0.3, cx + w * neck, top + h * 0.22, cx + w * neck, top);
    c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,0.16)";
    c.beginPath(); c.ellipse(cx + w * 0.22, top + h * 0.56, w * 0.09, h * 0.2, 0.12, 0, Math.PI * 2); c.fill();
  };
  pot(im.x + im.w * 0.26, im.w * 0.3, im.h * 0.5, 0.2, C.INK);
  pot(im.x + im.w * 0.56, im.w * 0.26, im.h * 0.34, 0.3, C.OLIVE);
  pot(im.x + im.w * 0.8, im.w * 0.2, im.h * 0.24, 0.34, "#8F8672");
  c.restore();
  c.restore();
}

/* =========================== the app ========================= */
function appSketch(c: Ctx, a: Rect, phone: boolean, hs: number) {
  const p = a.w * 0.12;
  c.fillStyle = C.GROUND; rr(c, a, a.w * 0.14); c.fill();
  c.strokeStyle = C.PENCIL; c.lineWidth = 1.5;
  rr(c, a, a.w * 0.14); c.stroke();
  c.lineWidth = 1.2;
  pline(c, a.x + a.w * 0.36, a.y + a.h * 0.035, a.x + a.w * 0.64, a.y + a.h * 0.035);
  c.lineWidth = 2.4;
  scribble(c, a.x + p, a.y + a.h * 0.14, a.w * 0.5, 3.4);
  c.lineWidth = 1.3;
  c.beginPath(); c.arc(a.x + a.w / 2, a.y + a.h * 0.38, a.w * 0.24, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = C.PENCIL_2;
  for (let k = 0; k < 3; k++) {
    const y = a.y + a.h * (0.62 + k * 0.09);
    c.strokeRect(a.x + p, y - 6, 12, 12);
    scribble(c, a.x + p + 22, y, a.w * (0.5 - k * 0.08), 1.6);
  }
  c.strokeStyle = C.PENCIL;
  for (let k = 0; k < 4; k++) {
    c.beginPath(); c.arc(a.x + a.w * (0.2 + k * 0.2), a.y + a.h * 0.94, 3, 0, Math.PI * 2); c.stroke();
  }
  if (!phone) {
    hand(c, "its app", a.x + a.w * 0.25, a.y + a.h + hs * 1.2, hs * 1.15, -0.03);
    hand(c, "where is my order?", a.x + a.w * 0.1, a.y + a.h * 0.535, hs * 0.86, -0.02);
  }
}

function appDone(c: Ctx, a: Rect) {
  const p = a.w * 0.12, rad = a.w * 0.14;
  lifted(c, 44, 20, 0.6, () => { rr(c, a, rad); c.fillStyle = C.INK_2; c.fill(); });
  c.strokeStyle = C.EDGE; c.lineWidth = 1.5; rr(c, a, rad); c.stroke();
  c.fillStyle = "rgba(232,227,217,0.3)";
  rr(c, { x: a.x + a.w * 0.36, y: a.y + a.h * 0.03, w: a.w * 0.28, h: 4 }, 2); c.fill();
  c.fillStyle = C.MUTE;
  c.font = `500 ${Math.max(7, a.w * 0.058)}px ${SANS}`;
  c.fillText("Good morning", a.x + p, a.y + a.h * 0.115);
  c.fillStyle = C.BONE;
  c.font = `600 ${Math.max(9, a.w * 0.092)}px ${SANS}`;
  c.fillText("It is on its way", a.x + p, a.y + a.h * 0.17);
  const cx = a.x + a.w / 2, cy = a.y + a.h * 0.38, r = a.w * 0.24;
  c.lineCap = "round";
  c.strokeStyle = C.INK_3; c.lineWidth = a.w * 0.055;
  c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = C.LIME;
  c.beginPath(); c.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.74); c.stroke();
  c.fillStyle = C.BONE; c.textAlign = "center";
  c.font = `600 ${Math.max(11, a.w * 0.15)}px ${SANS}`;
  c.fillText("74%", cx, cy + a.w * 0.035);
  c.fillStyle = C.MUTE;
  c.font = `500 ${Math.max(6, a.w * 0.05)}px ${SANS}`;
  c.fillText("arrives today", cx, cy + a.w * 0.105);
  c.textAlign = "left";
  const steps: [string, boolean][] = [["Packed", true], ["On the road", true], ["At your door", false]];
  steps.forEach(([w, ok], k) => {
    const y = a.y + a.h * (0.62 + k * 0.09);
    c.fillStyle = ok ? C.LIME : C.INK_3;
    c.beginPath(); c.arc(a.x + p + 6, y, 6, 0, Math.PI * 2); c.fill();
    c.fillStyle = ok ? C.BONE : C.MUTE;
    c.font = `500 ${Math.max(7, a.w * 0.064)}px ${SANS}`;
    c.fillText(w, a.x + p + 22, y + a.w * 0.022);
  });
  for (let k = 0; k < 4; k++) {
    c.fillStyle = k === 0 ? C.LIME : "rgba(232,227,217,0.28)";
    c.beginPath(); c.arc(a.x + a.w * (0.2 + k * 0.2), a.y + a.h * 0.94, 3, 0, Math.PI * 2); c.fill();
  }
}

/* ========================= the numbers ======================= */
const BARS = [0.34, 0.5, 0.42, 0.66, 0.58, 0.9, 0.74];
function dashSketch(c: Ctx, d: Rect, hs: number) {
  const p = d.w * 0.07;
  c.fillStyle = C.GROUND; c.fillRect(d.x, d.y, d.w, d.h);
  c.strokeStyle = C.PENCIL; c.lineWidth = 1.5;
  pbox(c, d);
  c.lineWidth = 2.6;
  scribble(c, d.x + p, d.y + d.h * 0.14, d.w * 0.3, 3.4);
  c.lineWidth = 1.3;
  for (let k = 0; k < 2; k++) {
    const b = { x: d.x + p + k * d.w * 0.3, y: d.y + d.h * 0.24, w: d.w * 0.25, h: d.h * 0.2 };
    pbox(c, b);
    hand(c, "?", b.x + b.w * 0.4, b.y + b.h * 0.78, hs * 1.3);
  }
  /* the chart, as axes and empty bars */
  const x0 = d.x + p, y1 = d.y + d.h * 0.9, cw = d.w - p * 2, ch = d.h * 0.36;
  pline(c, x0, y1 - ch, x0, y1);
  pline(c, x0, y1, x0 + cw, y1);
  c.strokeStyle = C.PENCIL_2; c.lineWidth = 1.2;
  BARS.forEach((v, k) => {
    const bw = cw / BARS.length;
    pbox(c, { x: x0 + bw * (k + 0.24), y: y1 - ch * v, w: bw * 0.52, h: ch * v });
  });
  hand(c, "the numbers, live", d.x + d.w * 0.42, d.y - 12, hs * 1.15, -0.02);
}

function dashDone(c: Ctx, d: Rect) {
  const p = d.w * 0.07;
  lifted(c, 44, 18, 0.55, () => { rr(c, d, 14); c.fillStyle = C.INK_2; c.fill(); });
  c.strokeStyle = C.EDGE; c.lineWidth = 1; rr(c, d, 14); c.stroke();
  c.fillStyle = C.BONE;
  c.font = `600 ${Math.max(10, d.h * 0.07)}px ${SANS}`;
  c.fillText("This week", d.x + p, d.y + d.h * 0.16);
  c.fillStyle = C.LIME;
  c.beginPath(); c.arc(d.x + d.w - p - 34, d.y + d.h * 0.14, 3.2, 0, Math.PI * 2); c.fill();
  c.fillStyle = C.MUTE;
  c.font = `500 ${Math.max(8, d.h * 0.045)}px ${MONO}`;
  c.fillText("LIVE", d.x + d.w - p - 26, d.y + d.h * 0.155);
  const kpi: [string, string][] = [["1,284", "orders"], ["4.9", "rating"]];
  kpi.forEach(([n, l], k) => {
    const b = { x: d.x + p + k * d.w * 0.3, y: d.y + d.h * 0.24, w: d.w * 0.25, h: d.h * 0.2 };
    rr(c, b, 9); c.fillStyle = C.INK_3; c.fill();
    c.fillStyle = C.BONE;
    c.font = `600 ${Math.max(11, b.h * 0.36)}px ${SANS}`;
    c.fillText(n, b.x + b.w * 0.12, b.y + b.h * 0.52);
    c.fillStyle = C.MUTE;
    c.font = `500 ${Math.max(7, b.h * 0.18)}px ${SANS}`;
    c.fillText(l, b.x + b.w * 0.12, b.y + b.h * 0.8);
  });
  const x0 = d.x + p, y1 = d.y + d.h * 0.9, cw = d.w - p * 2, ch = d.h * 0.36;
  BARS.forEach((v, k) => {
    const bw = cw / BARS.length;
    rr(c, { x: x0 + bw * (k + 0.24), y: y1 - ch * v, w: bw * 0.52, h: ch * v }, 4);
    c.fillStyle = k === 5 ? C.LIME : C.INK_3; c.fill();
  });
}

/* ======================== the assistant ====================== */
function chatSketch(c: Ctx, q: Rect, phone: boolean, hs: number) {
  const p = q.w * 0.06;
  c.fillStyle = C.GROUND; c.fillRect(q.x, q.y, q.w, q.h);
  c.strokeStyle = C.PENCIL; c.lineWidth = 1.5;
  pbox(c, q);
  c.lineWidth = 1.4;
  const ask = { x: q.x + q.w * 0.4, y: q.y + q.h * 0.12, w: q.w * 0.54, h: q.h * 0.2 };
  rr(c, ask, ask.h * 0.4); c.stroke();
  const ans = { x: q.x + p, y: q.y + q.h * 0.42, w: q.w * 0.66, h: q.h * 0.26 };
  rr(c, ans, ans.h * 0.3); c.stroke();
  c.strokeStyle = C.PENCIL_2; c.lineWidth = 1.2;
  scribble(c, ask.x + ask.w * 0.1, ask.y + ask.h * 0.52, ask.w * 0.72, 1.8);
  scribble(c, ans.x + ans.w * 0.08, ans.y + ans.h * 0.38, ans.w * 0.76, 1.8);
  scribble(c, ans.x + ans.w * 0.08, ans.y + ans.h * 0.68, ans.w * 0.5, 1.8);
  c.strokeStyle = C.PENCIL; c.lineWidth = 1.2;
  for (let k = 0; k < 2; k++) {
    const chip = { x: q.x + p + k * q.w * 0.31, y: q.y + q.h * 0.77, w: q.w * 0.28, h: q.h * 0.12 };
    rr(c, chip, chip.h / 2); c.stroke();
  }
  hand(c, phone ? "an assistant" : "an assistant that shows its sources", q.x + q.w * 0.04, q.y + q.h + hs * 1.25, hs * 1.1, -0.02);
}

function chatDone(c: Ctx, q: Rect) {
  const p = q.w * 0.06;
  lifted(c, 44, 18, 0.55, () => { rr(c, q, 14); c.fillStyle = C.PAPER; c.fill(); });
  const ask = { x: q.x + q.w * 0.4, y: q.y + q.h * 0.12, w: q.w * 0.54, h: q.h * 0.2 };
  rr(c, ask, ask.h * 0.4); c.fillStyle = C.INK; c.fill();
  c.fillStyle = C.BONE;
  const f = Math.max(8, Math.min(q.h * 0.068, q.w * 0.044));
  c.font = `500 ${f}px ${SANS}`;
  c.fillText("Is this glaze food-safe?", ask.x + ask.w * 0.09, ask.y + ask.h * 0.62);
  const ans = { x: q.x + p, y: q.y + q.h * 0.42, w: q.w * 0.66, h: q.h * 0.26 };
  rr(c, ans, ans.h * 0.3); c.fillStyle = C.LIME; c.fill();
  c.fillStyle = C.INK;
  c.font = `600 ${f}px ${SANS}`;
  c.fillText("Yes — tested and certified.", ans.x + ans.w * 0.07, ans.y + ans.h * 0.43);
  c.font = `400 ${f * 0.92}px ${SANS}`;
  c.fillText("Safe for food, oven and dishwasher.", ans.x + ans.w * 0.07, ans.y + ans.h * 0.74);
  ["Care guide, p.2", "Lab report"].forEach((w, k) => {
    const chip = { x: q.x + p + k * q.w * 0.31, y: q.y + q.h * 0.77, w: q.w * 0.28, h: q.h * 0.12 };
    rr(c, chip, chip.h / 2);
    c.strokeStyle = "#BDB5A3"; c.lineWidth = 1; c.stroke();
    c.fillStyle = C.SOFT; c.textAlign = "center";
    c.font = `500 ${Math.max(7, f * 0.84)}px ${SANS}`;
    c.fillText(w, chip.x + chip.w / 2, chip.y + chip.h * 0.64);
    c.textAlign = "left";
  });
}

/* ==================== a customer writing in ================== */
function toastSketch(c: Ctx, t: Rect, hs: number) {
  c.fillStyle = C.GROUND; c.fillRect(t.x, t.y, t.w, t.h);
  c.strokeStyle = C.PENCIL; c.lineWidth = 1.4;
  pbox(c, t);
  c.beginPath(); c.arc(t.x + t.h * 0.5, t.y + t.h * 0.5, t.h * 0.2, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 2.2;
  scribble(c, t.x + t.h, t.y + t.h * 0.38, t.w * 0.34, 3);
  c.strokeStyle = C.PENCIL_2; c.lineWidth = 1.2;
  scribble(c, t.x + t.h, t.y + t.h * 0.68, t.w * 0.5, 1.6);
  hand(c, "a customer writes in", t.x + t.w * 0.08, t.y + t.h + hs * 1.25, hs, -0.02);
}

function toastDone(c: Ctx, t: Rect) {
  lifted(c, 34, 14, 0.5, () => { rr(c, t, 14); c.fillStyle = C.PAPER; c.fill(); });
  c.fillStyle = C.LIME;
  c.beginPath(); c.arc(t.x + t.h * 0.5, t.y + t.h * 0.5, t.h * 0.2, 0, Math.PI * 2); c.fill();
  c.fillStyle = C.INK;
  c.beginPath(); c.arc(t.x + t.h * 0.5, t.y + t.h * 0.5, t.h * 0.07, 0, Math.PI * 2); c.fill();
  c.font = `600 ${Math.max(10, t.h * 0.2)}px ${SANS}`;
  c.fillText("New enquiry", t.x + t.h, t.y + t.h * 0.46);
  c.fillStyle = C.SOFT;
  c.font = `400 ${Math.max(8, t.h * 0.155)}px ${SANS}`;
  c.fillText("Priya wants a quote", t.x + t.h, t.y + t.h * 0.73);
}

export const makeScene: Scene = {
  lanes: [-0.22, 0.2, -0.02, 0.3, -0.3, 0.1],
  tilts: [0.08, -0.06, 0.1, -0.05, 0.05, -0.1],
  spread: 0.3,

  sketch(c, env) {
    reseed(23);
    const L = plan(env);
    paper(c, env.W, env.H, env.phone);
    turned(c, L.dash, L.rot[2], () => dashSketch(c, L.dash, L.hs));
    turned(c, L.site, L.rot[0], () => siteSketch(c, L.site, env.phone, L.hs));
    turned(c, L.chat, L.rot[3], () => chatSketch(c, L.chat, env.phone, L.hs));
    turned(c, L.app, L.rot[1], () => appSketch(c, L.app, env.phone, L.hs));
    if (L.toast) { const t = L.toast; turned(c, t, L.rot[4], () => toastSketch(c, t, L.hs)); }
  },

  done(c, env) {
    const L = plan(env);
    inkGround(c, env.W, env.H, 0.5, 0.35);
    turned(c, L.dash, L.rot[2], () => dashDone(c, L.dash));
    turned(c, L.site, L.rot[0], () => siteDone(c, L.site, env.phone));
    turned(c, L.chat, L.rot[3], () => chatDone(c, L.chat));
    turned(c, L.app, L.rot[1], () => appDone(c, L.app));
    if (L.toast) { const t = L.toast; turned(c, t, L.rot[4], () => toastDone(c, t)); }
  },
};
