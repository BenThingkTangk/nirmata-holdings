"use client";

/**
 * The winged Nirmata N — the proprietary signature, drawn as real geometry.
 *
 * The mark is nine ordered strokes: three teal wing feathers sweeping up-left,
 * the left upright, the diagonal spine, the right upright, then three iris
 * feathers sweeping out to the right, plus the core. Every stroke is normalised
 * to `pathLength={1}` so a single 0..1 `build` value can draw them in sequence
 * with `strokeDashoffset` — no keyframes, no library, and identical output on
 * the server, in the scroll film, in the impact constellation and in the
 * section transition. That is what makes the construction *the same mark* every
 * time it appears rather than three different illustrations.
 *
 * Stroke order is the story: the wings gather first, the spine resolves last.
 */

export type MarkStroke = {
  id: string;
  d: string;
  /** Start and end of this stroke's slice of the overall build. */
  from: number;
  to: number;
  accent: "teal" | "iris";
  width: number;
};

/* viewBox 0 0 220 250. Geometry traced to the masterbrand art: two feathered
   wing sweeps meeting a letterform N whose diagonal falls left-to-right. */
export const MARK_STROKES: MarkStroke[] = [
  { id: "lw3", d: "M64 122 C 52 112 40 105 26 100", from: 0.0, to: 0.13, accent: "teal", width: 3 },
  { id: "lw2", d: "M62 104 C 47 92 32 83 12 76", from: 0.08, to: 0.24, accent: "teal", width: 3.6 },
  { id: "lw1", d: "M62 86 C 44 66 27 55 6 47", from: 0.16, to: 0.34, accent: "teal", width: 4.6 },
  { id: "lu", d: "M66 212 C 60 172 59 130 62 84", from: 0.3, to: 0.5, accent: "teal", width: 7.5 },
  { id: "spine", d: "M64 90 C 94 128 124 166 154 208", from: 0.44, to: 0.72, accent: "iris", width: 8.5 },
  { id: "ru", d: "M156 212 C 162 172 163 130 160 84", from: 0.62, to: 0.8, accent: "iris", width: 7.5 },
  { id: "rw1", d: "M160 86 C 178 66 195 55 216 47", from: 0.74, to: 0.88, accent: "iris", width: 4.6 },
  { id: "rw2", d: "M160 104 C 175 92 190 83 210 76", from: 0.8, to: 0.94, accent: "iris", width: 3.6 },
  { id: "rw3", d: "M158 122 C 170 112 182 105 196 100", from: 0.86, to: 1.0, accent: "iris", width: 3 },
];

const HEX = { teal: "#00f0df", iris: "#c084fc" } as const;

function slice(build: number, from: number, to: number) {
  if (build <= from) return 0;
  if (build >= to) return 1;
  const t = (build - from) / (to - from);
  // ATOM easing, expressed as a scalar ease-out so strokes land softly.
  return 1 - Math.pow(1 - t, 3);
}

export function WingedN({
  build = 1,
  size = 220,
  glow = 0,
  showCore = true,
  testId = "winged-n",
  className = "",
  title = "Nirmata",
}: {
  /** 0 = nothing drawn, 1 = fully formed mark. */
  build?: number;
  size?: number;
  /** 0..1 extra bloom on the core and strokes. */
  glow?: number;
  showCore?: boolean;
  testId?: string;
  className?: string;
  title?: string;
}) {
  const b = Math.max(0, Math.min(1, build));
  const complete = b >= 0.995;
  const core = slice(b, 0.5, 0.9);

  return (
    <svg
      viewBox="0 0 220 250"
      width={size}
      height={(size * 250) / 220}
      fill="none"
      role="img"
      aria-label={title}
      className={`winged-n ${className}`}
      data-testid={testId}
      data-build={b.toFixed(3)}
      data-complete={complete ? "true" : "false"}
    >
      <title>{title}</title>
      <g strokeLinecap="round" strokeLinejoin="round">
        {MARK_STROKES.map((s) => {
          const drawn = slice(b, s.from, s.to);
          return (
            <path
              key={s.id}
              d={s.d}
              data-stroke={s.id}
              data-drawn={drawn.toFixed(3)}
              stroke={HEX[s.accent]}
              strokeWidth={s.width}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - drawn}
              opacity={0.55 + drawn * 0.45}
              style={{
                filter: `drop-shadow(0 0 ${(4 + glow * 14).toFixed(1)}px ${HEX[s.accent]}${
                  glow > 0.4 ? "88" : "55"
                })`,
              }}
            />
          );
        })}
        {showCore && (
          <g data-testid={`${testId}-core`} opacity={core}>
            <circle cx="110" cy="150" r={4 + glow * 2.5} fill="#eafffd" />
            <circle
              cx="110"
              cy="150"
              r={13 + glow * 9}
              stroke="#00f0df"
              strokeWidth="1"
              opacity={0.32 + glow * 0.3}
            />
          </g>
        )}
      </g>
    </svg>
  );
}

/** The six honest still frames used wherever motion is switched off. */
export const MARK_FRAME_BUILDS = [0.16, 0.36, 0.55, 0.74, 0.9, 1] as const;
