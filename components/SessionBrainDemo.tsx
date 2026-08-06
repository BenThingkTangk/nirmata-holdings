"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/**
 * SessionBrain — miniature simulated session.
 *
 * Everything here is deterministic and local: the stems are drawn from fixed
 * geometry, the "analysis" is a scripted sequence of studio steps, and the
 * moves are a static list. Nothing is uploaded, nothing is processed, no email
 * or waitlist routing is implied. The honesty tag is always visible.
 */

type Stem = {
  id: string;
  name: string;
  readout: string;
  seed: number;
  gain: string;
  note?: string;
  reference?: boolean;
};

const STEMS: Stem[] = [
  { id: "vocal", name: "Vocal Lead", readout: "hook \u22122.0 dB", seed: 3, gain: "\u22122.0" },
  { id: "drums", name: "Drums", readout: "tight", seed: 7, gain: "0.0" },
  { id: "bass", name: "Bass", readout: "mask 60\u201390 Hz", seed: 11, gain: "\u22121.5" },
  { id: "pads", name: "Pads", readout: "narrow in chorus", seed: 5, gain: "+0.5" },
  { id: "ref", name: "Reference \u00b7 target", readout: "locked", seed: 13, gain: "ref", reference: true },
];

type Move = {
  id: string;
  title: string;
  detail: string;
  stem: string;
  health: number;
  match: number;
};

const MOVES: Move[] = [
  {
    id: "vocal-hook",
    title: "Lift the hook vocal 2 dB",
    detail: "Exports as a fader move on Vocal Lead, bars 33\u201348. Non-destructive.",
    stem: "vocal",
    health: 5,
    match: 6,
  },
  {
    id: "sidechain",
    title: "Sidechain bass to kick at 60 Hz",
    detail: "Suggested 3.5:1, 40 ms release. Clears the low-end mask without thinning the bass.",
    stem: "bass",
    health: 4,
    match: 5,
  },
  {
    id: "pad-width",
    title: "Widen the pad layer in the chorus",
    detail: "Stereo spread on Pads only, chorus sections. Keeps the verse intimate.",
    stem: "pads",
    health: 3,
    match: 3,
  },
  {
    id: "intro-trim",
    title: "Trim 4 bars from the intro",
    detail: "Arrangement edit \u2014 raises early energy without touching the mix.",
    stem: "arrangement",
    health: 3,
    match: 1,
  },
];

const STEPS = [
  "Mapping arrangement",
  "Identifying stems",
  "Checking gain staging",
  "Scanning tonal balance",
  "Reading reference intent",
];

const REF_KEYS = [
  { id: "energy", label: "Energy", base: 72 },
  { id: "lowend", label: "Low end", base: 64 },
  { id: "vocal", label: "Vocal presence", base: 81 },
  { id: "dynamics", label: "Dynamics", base: 69 },
  { id: "width", label: "Stereo width", base: 58 },
];

/** Deterministic waveform path — no randomness, identical on server and client. */
function stemPath(seed: number, width = 460, height = 34) {
  const mid = height / 2;
  const step = 4;
  let top = `M0 ${mid}`;
  for (let x = 0; x <= width; x += step) {
    const a =
      Math.sin((x + seed * 17) / 11) * 0.5 +
      Math.sin((x + seed * 5) / 29) * 0.35 +
      Math.sin((x + seed) / 61) * 0.28;
    const h = Math.abs(a) * (mid - 2) + 1.2;
    top += ` L${x} ${(mid - h).toFixed(1)}`;
  }
  for (let x = width; x >= 0; x -= step) {
    const a =
      Math.sin((x + seed * 17) / 11) * 0.5 +
      Math.sin((x + seed * 5) / 29) * 0.35 +
      Math.sin((x + seed) / 61) * 0.28;
    const h = Math.abs(a) * (mid - 2) + 1.2;
    top += ` L${x} ${(mid + h).toFixed(1)}`;
  }
  return top + " Z";
}

export function SessionBrainDemo() {
  const [phase, setPhase] = useState<"idle" | "analyzing" | "ready">("idle");
  const [step, setStep] = useState(-1);
  const [applied, setApplied] = useState<string[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const reduce = useCallback(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    []
  );

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  const analyze = () => {
    if (phase === "analyzing") return;
    setApplied([]);
    if (reduce()) {
      setStep(STEPS.length - 1);
      setPhase("ready");
      return;
    }
    setPhase("analyzing");
    setStep(0);
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => {
      setStep((s) => {
        if (s >= STEPS.length - 1) {
          if (timer.current) clearInterval(timer.current);
          setPhase("ready");
          return s;
        }
        return s + 1;
      });
    }, 520);
  };

  const toggle = (id: string) =>
    setApplied((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));

  const health = useMemo(() => {
    if (phase === "idle") return null;
    const base = 78;
    const gain = MOVES.filter((m) => applied.includes(m.id)).reduce((n, m) => n + m.health, 0);
    return Math.min(94, base + gain);
  }, [applied, phase]);

  const matchGain = useMemo(
    () => MOVES.filter((m) => applied.includes(m.id)).reduce((n, m) => n + m.match, 0),
    [applied]
  );

  const activeStems = useMemo(
    () => new Set(MOVES.filter((m) => applied.includes(m.id)).map((m) => m.stem)),
    [applied]
  );

  const status =
    phase === "idle"
      ? "Session loaded. Nothing analysed yet."
      : phase === "analyzing"
      ? `${STEPS[Math.max(0, step)]}\u2026`
      : `Analysis complete \u00b7 ${MOVES.length} moves suggested \u00b7 ${applied.length} applied`;

  return (
    <div className="sb-demo" data-testid="sb-demo">
      {/* transport */}
      <div className="sb-transport">
        <div className="flex min-w-0 items-center gap-3">
          <span className="sb-led" aria-hidden />
          <span className="truncate font-mono text-[11px] font-bold tracking-[0.12em] text-ink-text">
            nirmata_session_v04
          </span>
          <span className="hidden font-mono text-[10px] tracking-[0.14em] text-ink-faint sm:inline">
            112 BPM &middot; D minor &middot; 3:24
          </span>
        </div>
        <span className="sb-sim" data-testid="sb-sim-label">
          Simulated &middot; no upload, no processing
        </span>
      </div>

      <div className="sb-body">
        {/* stem lanes */}
        <div className="sb-lanes" role="group" aria-label="Simulated stem lanes">
          {STEMS.map((s) => {
            const touched = activeStems.has(s.id);
            return (
              <div
                key={s.id}
                className="sb-lane"
                data-state={
                  phase === "idle" ? "idle" : touched ? "moved" : s.reference ? "ref" : "read"
                }
                data-testid={`sb-stem-${s.id}`}
              >
                <div className="sb-lane-head">
                  <span className="sb-lane-name">{s.name}</span>
                  <span className="sb-lane-gain">{s.gain}</span>
                </div>
                <div className="sb-lane-wave">
                  <svg viewBox="0 0 460 34" preserveAspectRatio="none" aria-hidden>
                    <path d={stemPath(s.seed)} />
                  </svg>
                  {phase !== "idle" && <span className="sb-playhead" aria-hidden />}
                </div>
                <span className="sb-lane-read">
                  {phase === "idle" ? "\u2014" : touched ? "move applied" : s.readout}
                </span>
              </div>
            );
          })}
          <p className="sb-caption">
            Stem-aware listening, drawn from fixed geometry. Reference lane is the target sound,
            not a generated one.
          </p>
        </div>

        {/* meter bridge */}
        <div className="sb-bridge">
          <div className="sb-health">
            <div className="mlabel">Session health</div>
            <div
              className="sb-health-figure"
              data-empty={health === null ? "true" : "false"}
              data-testid="sb-health"
            >
              {health === null ? "\u2014\u2014" : health}
            </div>
            <div className="sb-health-note">
              {health === null
                ? "Run the simulated analysis"
                : `arrangement \u00b7 mix \u00b7 reference \u00b7 energy`}
            </div>
          </div>

          <div className="sb-refs" data-testid="sb-refs">
            <div className="mlabel">Reference match &middot; deltas</div>
            {REF_KEYS.map((r) => {
              const val =
                phase === "idle" ? 0 : Math.min(97, r.base + Math.round(matchGain * 0.6));
              return (
                <div key={r.id} className="sb-ref" data-testid={`sb-ref-${r.id}`}>
                  <span className="sb-ref-label">{r.label}</span>
                  <span className="sb-ref-track" aria-hidden>
                    <span className="sb-ref-fill" style={{ width: `${val}%` }} />
                    <span className="sb-ref-target" />
                  </span>
                  <span className="sb-ref-val">{phase === "idle" ? "\u2014" : `${val}%`}</span>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="sb-analyze"
            onClick={analyze}
            aria-disabled={phase === "analyzing"}
            data-testid="sb-analyze"
          >
            {phase === "analyzing"
              ? "Listening\u2026"
              : phase === "ready"
              ? "Re-run analysis"
              : "Analyze session"}
          </button>

          <p className="sb-status" role="status" aria-live="polite" data-testid="sb-status">
            {status}
          </p>
        </div>
      </div>

      {/* suggested moves */}
      <div className="sb-moves">
        <div className="sb-moves-head">
          <div className="mlabel">Suggested moves</div>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
            editable &middot; non-destructive &middot; ignorable
          </span>
        </div>
        {phase === "idle" ? (
          <p className="sb-empty" data-testid="sb-moves-empty">
            No moves yet. SessionBrain reads the session before it says anything — that is the
            whole point.
          </p>
        ) : (
          <ul className="sb-move-list" data-testid="sb-moves">
            {MOVES.map((m) => {
              const on = applied.includes(m.id);
              return (
                <li key={m.id} className="sb-move" data-state={on ? "on" : "off"} data-testid={`sb-move-${m.id}`}>
                  <div className="min-w-0">
                    <div className="sb-move-title">{m.title}</div>
                    <p className="sb-move-detail">{m.detail}</p>
                  </div>
                  <button
                    type="button"
                    className="sb-apply"
                    aria-pressed={on}
                    onClick={() => toggle(m.id)}
                    data-testid={`sb-apply-${m.id}`}
                  >
                    {on ? "Undo" : "Apply"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
