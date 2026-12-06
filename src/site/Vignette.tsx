import type { CSSProperties, ReactNode } from "react";

/* ============================================================
   A PRODUCT, DRAWN AND THEN BUILT

   Not a screenshot. Each of the two is drawn here in the page's
   own paper, ink and green, in two layers: the pencil wireframe
   it started as, and the finished screen that replaced it. One
   number, --draw, set from the scroll, runs both: the pencil
   draws itself in first, then the wavy stand-in lines give way
   to the real words, the fills arrive and the bars grow. Scroll
   back up and it is un-built in the same order.

   The copy inside is the product's own, read off its screens.
   ============================================================ */

const d = (v: number) => ({ "--d": v } as CSSProperties);

/* a line of wavy pencil: what a wireframe says before anyone has
   written anything */
function wave(x: number, y: number, w: number) {
  let p = `M${x} ${y}`;
  for (let i = 0; i < Math.floor(w / 10); i++) p += ` q5 ${i % 2 ? 5 : -5} 10 0`;
  return p;
}

function Pin({ n, x, y, lit }: { n: number; x: number; y: number; lit: boolean }) {
  return (
    <g className={"vg-pin rl" + (lit ? " lit" : "")} style={d(0.72 + n * 0.04)}>
      <circle cx={x} cy={y} r="13" />
      <text x={x} y={y + 6.5} textAnchor="middle">{n}</text>
    </g>
  );
}

function Frame({ id, url, label, children }: { id: string; url: string; label: string; children: ReactNode }) {
  return (
    <svg className="vg" viewBox="0 0 520 340" role="img" aria-label={label}>
      <defs>
        {/* a hand is never quite straight */}
        <filter id={id} x="-4%" y="-4%" width="108%" height="108%">
          <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="11" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <rect className="rl vg-card" x="10" y="10" width="500" height="320" rx="10" style={d(0.42)} />
      <g className="pen" filter={`url(#${id})`}>
        <rect className="pl" pathLength={1} x="10" y="10" width="500" height="320" rx="10" style={d(0)} />
        <path className="pl" pathLength={1} d="M10 46H510" style={d(0.06)} />
        {[30, 45, 60].map((cx) => (
          <circle key={cx} className="pl" pathLength={1} cx={cx} cy="28" r="4.5" style={d(0.1)} />
        ))}
      </g>
      <text className="rl vg-k" x="82" y="32" style={d(0.5)}>{url}</text>
      {children}
    </svg>
  );
}

function PrepToDo({ lit }: { lit: number }) {
  const tiles = [
    { k: "Elimination", v: 0, say: "0%" },
    { k: "Evidence", v: 0.73, say: "73%" },
    { k: "Tone & intent", v: 0.92, say: "92%" },
  ];
  return (
    <Frame id="wob-p" url="preptodo.in" label="PrepToDo: every wrong answer has a pattern. Three reasoning skills scored apart: elimination 0%, evidence 73%, tone and intent 92%.">
      <g className="pen wf" filter="url(#wob-p)">
        <path d={wave(34, 84, 230)} />
        <path d={wave(34, 114, 170)} />
      </g>
      <rect className="vg-hl" x="30" y="100" width="186" height="28" style={d(0.6)} />
      <text className="rl vg-h" x="34" y="92" style={d(0.46)}>Every wrong answer</text>
      <text className="rl vg-h" x="34" y="123" style={d(0.5)}>has a pattern.</text>

      {tiles.map((t, i) => {
        const x = 34 + i * 158;
        return (
          <g key={t.k}>
            <g className="pen" filter="url(#wob-p)">
              <rect className="pl" pathLength={1} x={x} y="150" width="136" height="112" rx="8" style={d(0.16 + i * 0.07)} />
              <path className="pl" pathLength={1} d={`M${x + 14} 238h108`} style={d(0.3 + i * 0.07)} />
            </g>
            <g className="pen wf" filter="url(#wob-p)"><path d={wave(x + 14, 176, 70)} /></g>
            <text className="rl vg-k" x={x + 14} y="178" style={d(0.5 + i * 0.05)}>{t.k}</text>
            <text className="rl vg-num" x={x + 13} y="218" style={d(0.54 + i * 0.05)}>{t.say}</text>
            <rect className="vg-bar" x={x + 14} y="232" width={Math.max(108 * t.v, 0.01)} height="12" rx="2" style={d(0.58 + i * 0.06)} />
          </g>
        );
      })}

      {/* the reading of it, in the margin */}
      <g className="rl" style={d(0.74)}>
        <path className="vg-arrow" d="M58 300C50 290 48 280 52 268M46 276l6-9 7 8" />
        <text className="vg-note" x="68" y="304">your weakest skill, and that is the answer</text>
      </g>

      <Pin n={1} x={304} y={84} lit={lit === 0} />
      <Pin n={2} x={150} y={170} lit={lit === 1} />
      <Pin n={3} x={488} y={150} lit={lit === 2} />
    </Frame>
  );
}

function UniAsk({ lit }: { lit: number }) {
  const people = [164, 191, 218, 245, 272];
  return (
    <Frame id="wob-u" url="uni-ask.vercel.app" label="UniAsk: ask at eleven at night, someone answers. A doubt goes out to everyone on the thread in one broadcast and is answered in four minutes.">
      <g className="pen wf" filter="url(#wob-u)">
        <path d={wave(34, 84, 260)} />
        <path d={wave(34, 114, 200)} />
      </g>
      <rect className="vg-hl" x="30" y="100" width="222" height="28" style={d(0.6)} />
      <text className="rl vg-h" x="34" y="92" style={d(0.46)}>Ask at eleven at night.</text>
      <text className="rl vg-h" x="34" y="123" style={d(0.5)}>Someone answers.</text>

      {/* the doubt */}
      <rect className="rl vg-fill" x="34" y="170" width="196" height="84" rx="10" style={d(0.5)} />
      <g className="pen" filter="url(#wob-u)">
        <path className="pl" pathLength={1} d="M44 170h176a10 10 0 0 1 10 10v64a10 10 0 0 1-10 10H62l-16 14 3-14h-5a10 10 0 0 1-10-10v-64a10 10 0 0 1 10-10z" style={d(0.16)} />
      </g>
      <g className="pen wf" filter="url(#wob-u)">
        <path d={wave(48, 208, 150)} />
        <path d={wave(48, 230, 100)} />
      </g>
      <text className="rl vg-k" x="48" y="192" style={d(0.5)}>A doubt · 23:04</text>
      <text className="rl vg-b" x="48" y="215" style={d(0.54)}>Why is this inference</text>
      <text className="rl vg-b" x="48" y="235" style={d(0.56)}>unsupported?</text>

      {/* one broadcast, everyone on the thread */}
      <g className="pen" filter="url(#wob-u)">
        {people.map((y, i) => (
          <g key={y}>
            <path className="pl vg-dash" pathLength={1} d={`M236 212L306 ${y}`} style={d(0.3 + i * 0.03)} />
            <circle className="pl" pathLength={1} cx="318" cy={y} r="10" style={d(0.36 + i * 0.03)} />
          </g>
        ))}
        <path className="pl" pathLength={1} d="M332 218h28m-8-6 8 6-8 6" style={d(0.5)} />
        <rect className="pl" pathLength={1} x="368" y="188" width="126" height="60" rx="10" style={d(0.44)} />
      </g>
      <circle className="rl vg-dot" cx="318" cy="218" r="10" style={d(0.62)} />
      <rect className="rl vg-fill" x="368" y="188" width="126" height="60" rx="10" style={d(0.56)} />
      <g className="pen wf" filter="url(#wob-u)"><path d={wave(382, 222, 90)} /></g>
      <text className="rl vg-k" x="382" y="211" style={d(0.6)}>Answered in</text>
      <text className="rl vg-b big" x="382" y="234" style={d(0.64)}>4 minutes</text>

      <g className="rl" style={d(0.74)} transform="translate(-30 0)">
        <path className="vg-arrow" d="M270 302c-8-6-10-14-6-24m-6 8 7-9 6 9" />
        <text className="vg-note" x="282" y="306">everyone on the thread, at once</text>
      </g>

      <Pin n={1} x={342} y={84} lit={lit === 0} />
      <Pin n={2} x={494} y={186} lit={lit === 1} />
      <Pin n={3} x={276} y={160} lit={lit === 2} />
    </Frame>
  );
}

export default function Vignette({ slug, lit = -1 }: { slug: string; lit?: number }) {
  if (slug === "preptodo") return <PrepToDo lit={lit} />;
  if (slug === "uniask") return <UniAsk lit={lit} />;
  return null;
}
