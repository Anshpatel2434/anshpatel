/* ============================================================
   THE BRUSH — one engine, any drawing

   A scene supplies two renders of the same composition: the
   pencil SKETCH and the FINISHED thing. The engine owns the
   brush that decides which one is seen.

   THE BRUSH is a row of bristles, each carrying its own ink and
   running out at its own rate, so a stroke lands wet and solid
   and leaves in dry streaks. It never stops: it crosses the
   sheet slowly, lifts at each end, loads, and comes back in a
   different lane.

   THE PAINT DRIES IN PATCHES. Every point of the sheet has its
   own grain, and paint lets go of the rough places first. So a
   stroke does not fade like a light being dimmed; it stays
   whole for a while and then wears back to pencil from the
   inside, in soft islands. Two reasons, one of look and one of
   use: it is what drying paint does, and at no moment is the
   sheet a flat grey that type on top of it could sink into —
   any point is either painted or it is not.

   The engine stops working while its canvas is off screen.
   ============================================================ */

export type Env = {
  W: number; H: number; dpr: number; phone: boolean;
  /* anything the page measured for the scene: where the type sits */
  at: Record<string, number>;
};
export type Scene = {
  sketch(c: CanvasRenderingContext2D, env: Env): void;
  done(c: CanvasRenderingContext2D, env: Env): void;
  /* where each crossing runs, as a share of the height either
     side of the middle, and how much it tilts */
  lanes: number[];
  tilts: number[];
  /* the spread of the brush, as a share of the height */
  spread: number;
  /* a scene that knows where its type sits can lay the crossings
     out round it: a stroke then takes a whole line of the type
     or none of it, never half the height of a word */
  course?(env: Env): Course | null;
};
export type Course = {
  lanes: number[]; tilts: number[]; widths?: number[];
  /* how fast each crossing runs out of paint, 1 being usual: a
     stroke laid under a line of type is loaded to last its length */
  thirsts?: number[];
};
export type Stage = { start(): void; destroy(): void };

const mk = () => document.createElement("canvas");
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const SWEEP = 0.64;   /* rad/s: one crossing every ~4.9 s */
const DRY_MS = 78;    /* one grey level per tick: ~20 s from wet to bare */
const GRAIN_LO = 0.22;
const GRAIN_HI = 0.6;
const EDGE = 28;      /* how soft the boundary of a dry patch is */

/* The tooth of the sheet, stored as its own complement. It runs
   WITH the brush: long and thin, along the stroke, so paint
   wears back into the streaks the bristles left rather than
   into holes. A slow swell under it decides which end of a
   stroke goes first. */
function makeGrain(W: number, H: number) {
  const w = Math.max(2, Math.ceil(W / 2)), h = Math.max(2, Math.ceil(H / 2));
  const small = mk(); small.width = w; small.height = h;
  const sc = small.getContext("2d")!;
  const img = sc.createImageData(w, h);
  const lattice = (cell: number, cellY = cell) => {
    const gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cellY) + 2;
    const v = new Float32Array(gw * gh);
    for (let i = 0; i < v.length; i++) v[i] = Math.random();
    return (x: number, y: number) => {
      const fx = x / cell, fy = y / cellY;
      const ix = Math.floor(fx), iy = Math.floor(fy);
      let tx = fx - ix, ty = fy - iy;
      tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
      const i = iy * gw + ix;
      const a = v[i], b = v[i + 1], c = v[i + gw], d = v[i + gw + 1];
      return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
    };
  };
  const swell = lattice(170, 60), streak = lattice(150, 8), fine = lattice(44, 3);
  const d = img.data;
  for (let y = 0, p = 0; y < h; y++) {
    for (let x = 0; x < w; x++, p += 4) {
      let v = 0.46 * swell(x, y) + 0.42 * streak(x, y) + 0.12 * fine(x, y);
      v = Math.min(1, Math.max(0, (v - 0.24) / 0.52));
      const n = GRAIN_LO + (GRAIN_HI - GRAIN_LO) * v;
      /* The threshold below multiplies this by nine, and a slow
         gradient in 256 steps then shows every step as a band.
         A little noise in the rounding turns the bands into tooth. */
      const g = Math.max(0, Math.min(255, Math.round(255 * (1 - n) + (Math.random() - 0.5) * 3.2)));
      d[p] = d[p + 1] = d[p + 2] = g; d[p + 3] = 255;
    }
  }
  sc.putImageData(img, 0, 0);
  const out = mk(); out.width = W; out.height = H;
  const oc = out.getContext("2d")!;
  oc.imageSmoothingQuality = "high";
  oc.drawImage(small, 0, 0, W, H);
  return out;
}

type Bristle = { off: number; w: number; ink: number; thirst: number; px: number; py: number; skip: number; lead: number };
type Brush = { b: Bristle[]; x: number; y: number; nx: number; ny: number; down: boolean };
const newBrush = (): Brush => ({ b: [], x: 0, y: 0, nx: 0, ny: 1, down: false });

function load(br: Brush, width: number) {
  const n = Math.max(24, Math.round(width / 3.2));
  br.b = Array.from({ length: n }, (_, i) => {
    const off = (i / (n - 1)) * 2 - 1;
    const edge = Math.abs(off);
    return {
      off: off + (Math.random() - 0.5) * (1.4 / n),
      w: (width / n) * (1.5 + Math.random() * 1.1),
      /* the edges of a brush carry less than the belly */
      ink: 1 - edge * edge * 0.35 - Math.random() * 0.12,
      thirst: 0.55 + Math.random() * 1.5 + edge * 0.9,
      px: 0, py: 0,
      /* the belly of a brush runs ahead of its edges: the front
         of a stroke is a rounded, ragged tip, never a ruled line */
      lead: (1 - edge * edge) * 0.2 + (Math.random() - 0.5) * 0.07,
      skip: Math.random() < 0.07 ? 0.25 + Math.random() * 0.4 : 1,
    };
  });
  br.down = false;
}

export function createStage(
  cv: HTMLCanvasElement,
  scene: Scene,
  measure: () => Record<string, number> = () => ({}),
): Stage {
  const ctx = cv.getContext("2d", { alpha: false });
  if (!ctx) return { start() {}, destroy() {} };

  /* sketch, finished; the record of wet paint; working sheets */
  const sketchC = mk(), doneC = mk(), wetC = mk(), eC = mk(), fC = mk(), aC = mk(), bC = mk();
  let grainC: HTMLCanvasElement = mk();
  let W = 0, H = 0, dpr = 1, phone = false;
  let raf = 0, alive = true, dirty = true;
  let started = false, seen = true;
  let env: Env = { W: 1, H: 1, dpr: 1, phone: false, at: {} };
  let course: Course = { lanes: scene.lanes, tilts: scene.tilts };

  /* The record of wet paint is kept as darkness on a white
     sheet, not as transparency. Drying is then one grey level
     ADDED per tick, which clamps at white and leaves nothing
     behind; fading transparency by multiplication never quite
     reaches zero and leaves a stain. */
  function drag(br: Brush, x: number, y: number, width: number, drain: number) {
    const m = wetC.getContext("2d")!;
    const dx = x - br.x, dy = y - br.y;
    const d = Math.hypot(dx, dy);
    if (br.down && d < 0.6) return;
    if (br.down && d > 0) {
      /* the brush turns slower than the hand */
      const tx = -dy / d, ty = dx / d;
      br.nx += (tx - br.nx) * 0.3; br.ny += (ty - br.ny) * 0.3;
      const nl = Math.hypot(br.nx, br.ny) || 1; br.nx /= nl; br.ny /= nl;
    }
    m.globalCompositeOperation = "source-over";
    m.lineCap = "round";
    for (const b of br.b) {
      const qx = x + br.nx * b.off * width * 0.5 + br.ny * b.lead * width;
      const qy = y + br.ny * b.off * width * 0.5 - br.nx * b.lead * width;
      if (br.down) {
        b.ink = Math.max(0, b.ink - d * drain * b.thirst);
        /* below a third of a load a bristle stops laying a
           film and starts dragging: that is the dry streak */
        const a = (b.ink > 0.34 ? 1 : Math.pow(b.ink / 0.34, 1.6)) * b.skip;
        if (a > 0.015) {
          m.strokeStyle = `rgba(0,0,0,${a})`;
          m.lineWidth = b.w * (0.55 + 0.45 * Math.min(1, b.ink * 2));
          m.beginPath(); m.moveTo(b.px, b.py); m.lineTo(qx, qy); m.stroke();
        }
      }
      b.px = qx; b.py = qy;
    }
    br.x = x; br.y = y; br.down = true;
    dirty = true;
  }

  /* ---------------- the brush that never stops ---------------- */
  const auto = newBrush();
  let clock = 0;
  let wasUp = true;
  let dryAcc = 0;

  /* where the brush is, and how hard it is pressed, at time t.
     Each crossing takes its own lane and its own slight tilt, so
     the next stroke lands where the last one did not, and the
     change of lane happens while the brush is off the sheet. */
  function pose(t: number) {
    const a = t * SWEEP - Math.PI / 2;
    const sx = Math.sin(a);
    const turns = (t * SWEEP) / Math.PI;
    const n = Math.floor(turns), u = turns - n;
    const lane = course.lanes[n % course.lanes.length];
    const tilt = course.tilts[n % course.tilts.length];
    const wide = course.widths ? course.widths[n % course.widths.length] : 1;
    const thirst = course.thirsts ? course.thirsts[n % course.thirsts.length] : 1;
    const x = W * (0.5 + 0.56 * sx);
    const y = H * (0.5 + lane + (u - 0.5) * tilt);
    /* it leaves the sheet well before it turns round: a brush
       dragged through its own turn draws a hook */
    const c = Math.abs(Math.cos(a));
    const k = Math.min(1, Math.max(0, (c - 0.3) / 0.38));
    return { x, y, wide, thirst, press: k * k * (3 - 2 * k) };
  }

  function advance(dt: number) {
    const full = scene.spread * (phone ? 1.15 : 1) * H;
    /* sub-step so the stroke is continuous at any frame rate */
    const n = Math.max(1, Math.ceil(dt / 0.012));
    for (let i = 0; i < n; i++) {
      clock += dt / n;
      const p = pose(clock);
      if (p.press < 0.02) { wasUp = true; continue; }
      const width = full * p.wide;
      if (wasUp) { load(auto, width); auto.x = p.x; auto.y = p.y; wasUp = false; }
      drag(auto, p.x, p.y, width * (0.32 + 0.68 * p.press), (0.7 * p.thirst) / W);
    }
  }

  function dry(dt: number) {
    dryAcc += dt * 1000;
    if (dryAcc < DRY_MS) return;
    const m = wetC.getContext("2d")!;
    m.globalCompositeOperation = "lighter";
    m.fillStyle = "rgb(1,1,1)";
    while (dryAcc >= DRY_MS) { m.fillRect(0, 0, W, H); dryAcc -= DRY_MS; }
    m.globalCompositeOperation = "source-over";
    dirty = true;
  }

  /* ---------------- putting it on the page ---------------- */
  function render() {
    const tw = cv.width, th = cv.height;
    /* E: whether each point is painted. The wetness, plus what
       the grain at that point will still hold, burned down to a
       yes or a no with a soft edge between. */
    const e = eC.getContext("2d")!;
    e.globalCompositeOperation = "source-over";
    e.fillStyle = "#fff"; e.fillRect(0, 0, W, H);
    e.globalCompositeOperation = "difference";
    e.drawImage(wetC, 0, 0);
    e.globalCompositeOperation = "lighter";
    e.drawImage(grainC, 0, 0);
    e.globalCompositeOperation = "color-burn";
    e.fillStyle = `rgb(${EDGE},${EDGE},${EDGE})`;
    e.fillRect(0, 0, W, H);
    /* F: whether it is bare */
    const f = fC.getContext("2d")!;
    f.globalCompositeOperation = "source-over";
    f.fillStyle = "#fff"; f.fillRect(0, 0, W, H);
    f.globalCompositeOperation = "difference";
    f.drawImage(eC, 0, 0);

    const a = aC.getContext("2d")!;
    a.globalCompositeOperation = "source-over";
    a.drawImage(doneC, 0, 0);
    a.globalCompositeOperation = "multiply";
    a.drawImage(eC, 0, 0, tw, th);
    const b = bC.getContext("2d")!;
    b.globalCompositeOperation = "source-over";
    b.drawImage(sketchC, 0, 0);
    b.globalCompositeOperation = "multiply";
    b.drawImage(fC, 0, 0, tw, th);

    ctx!.setTransform(1, 0, 0, 1, 0, 0);
    ctx!.globalCompositeOperation = "source-over";
    ctx!.drawImage(aC, 0, 0);
    ctx!.globalCompositeOperation = "lighter";
    ctx!.drawImage(bC, 0, 0);
    ctx!.globalCompositeOperation = "source-over";
    dirty = false;
  }

  function layers() {
    env = { W, H, dpr, phone, at: measure() };
    course = scene.course?.(env) ?? { lanes: scene.lanes, tilts: scene.tilts };
    const s = sketchC.getContext("2d")!;
    s.setTransform(dpr, 0, 0, dpr, 0, 0);
    scene.sketch(s, env);
    const d = doneC.getContext("2d")!;
    d.setTransform(dpr, 0, 0, dpr, 0, 0);
    scene.done(d, env);
    dirty = true;
  }

  function build() {
    const rect = cv.getBoundingClientRect();
    W = Math.max(1, Math.round(rect.width));
    H = Math.max(1, Math.round(rect.height));
    /* sharp where it can afford to be: a very large sheet is
       drawn a little coarser rather than slower */
    dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(5.2e6 / (W * H)));
    dpr = Math.max(1, dpr);
    phone = W < 760;
    [cv, sketchC, doneC, aC, bC].forEach((k) => {
      k.width = Math.round(W * dpr); k.height = Math.round(H * dpr);
    });
    /* the paint record is kept in CSS pixels: bristles are a
       few px wide and blur away at anything coarser */
    [wetC, eC, fC].forEach((k) => { k.width = W; k.height = H; });
    const m = wetC.getContext("2d")!;
    m.fillStyle = "#fff"; m.fillRect(0, 0, W, H);
    grainC = makeGrain(W, H);
    layers();
    wasUp = true;
    clock = 0;
    if (still()) {
      /* no motion: three finished strokes, set down and left */
      for (let k = 0; k < 3; k++) { wasUp = true; advance(Math.PI / SWEEP); }
    }
    dirty = true;
    /* always leave a picture behind, moving or not */
    render();
  }

  let last = 0;
  function loop(now: number) {
    if (!alive) return;
    raf = requestAnimationFrame(loop);
    if (!seen) { last = 0; return; }
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (started && !still()) { advance(dt); dry(dt); }
    if (dirty) render();
  }

  /* ---------------- the hand ---------------- */
  const mine = newBrush();
  let lastMove = 0, wide = false, lastScroll = -1, run = 0;
  const move = (ev: PointerEvent) => {
    if (!started || !seen || still()) return;
    const r = cv.getBoundingClientRect();
    const x = ev.clientX - r.left, y = ev.clientY - r.top;
    if (x < -30 || x > r.width + 30 || y < -30 || y > r.height + 30) { mine.b = []; return; }
    const now = performance.now();
    const wdt = phone ? 70 : wide ? 170 : 104;
    /* The page moving under a resting cursor is not a stroke.
       A browser reports it as a move all the same, and dragging
       the brush through it rules a straight band down the sheet:
       so a scroll lifts the brush, and it comes down where it is. */
    const sc = window.scrollY;
    const slid = sc !== lastScroll;
    lastScroll = sc;
    /* a pause is the brush going back to the pot */
    if (slid || !mine.b.length || now - lastMove > 420) { load(mine, wdt); mine.x = x; mine.y = y; run = 0; }
    const sx = mine.x, sy = mine.y;
    const len = Math.hypot(x - sx, y - sy);
    const n = Math.max(1, Math.ceil(len / 6));
    for (let i = 1; i <= n; i++) {
      /* it comes down on its tip and spreads as it is pressed */
      run += len / n;
      const k = Math.min(1, run / 110);
      drag(mine, sx + ((x - sx) * i) / n, sy + ((y - sy) * i) / n, wdt * (0.22 + 0.78 * k * (2 - k)), 0.0009);
    }
    lastMove = now;
  };
  const press = () => { wide = true; mine.b = []; };
  const lift = () => { wide = false; mine.b = []; };

  build();
  const ro = new ResizeObserver(() => {
    const r = cv.getBoundingClientRect();
    const w = Math.round(r.width), h = Math.round(r.height);
    /* A rebuild regenerates the grain and clears the sheet, so
       it throws away whatever has been painted. Width has to be
       honoured, but a small change in height is usually a
       phone's address bar sliding away, and losing the drawing
       for that is worse than a few pixels of stretch. */
    if (w !== W || Math.abs(h - H) > 120) build();
  });
  ro.observe(cv);
  const io = new IntersectionObserver(([en]) => { seen = en.isIntersecting; }, { rootMargin: "60px" });
  io.observe(cv);
  /* canvas text needs its faces to exist before it is drawn, and
     the page's own type moves when they arrive */
  Promise.all([
    document.fonts?.load(`400 20px "Caveat"`),
    document.fonts?.load(`500 20px "Archivo"`),
    document.fonts?.load(`600 20px "Archivo"`),
    document.fonts?.ready,
  ]).then(() => { if (alive) layers(); }).catch(() => {});
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerdown", press, { passive: true });
  window.addEventListener("pointerup", lift, { passive: true });
  raf = requestAnimationFrame(loop);

  return {
    start() { started = true; },
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", lift);
    },
  };
}
