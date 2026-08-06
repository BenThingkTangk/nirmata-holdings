"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { MISSIONS, type Mission } from "@/lib/missions";
import { KIND_LABEL, VENTURES, signalOf } from "@/lib/portfolio";
import { openVenture } from "@/lib/routing";
import { ACCENT_HEX } from "./marks";
import { Signal } from "./Signal";
import { WingedN } from "./WingedMark";
import { Reveal } from "./Reveal";

/**
 * The Impact Constellation — the replacement for the globe atlas.
 *
 * Deliberately not a map. There is no geography here because we have no
 * geographic claim to make. The composition is the mark's own geometry: the
 * fully formed winged N sits at the source, and nine human missions orbit it on
 * two rings, each joined to the core by a signal path drawn with the same curve
 * language as the mark's wings.
 *
 * Selecting a mission spotlights one path and dims everything else, then walks
 * it in four editorial steps: human problem → the ventures answering it → the
 * shared substrate they stand on → the outcome we are aiming at. The inspector
 * is prose, not a dashboard: no counters, no latency, no coverage, nothing
 * quantified.
 */

const W = 900;
const H = 620;
const CX = W / 2;
const CY = H / 2 + 6;

/** Nine seats: five on the outer ring, four on the inner, spaced by hand. */
const SEATS: { rx: number; ry: number; deg: number }[] = [
  { rx: 352, ry: 232, deg: 200 },
  { rx: 352, ry: 232, deg: 250 },
  { rx: 352, ry: 232, deg: 300 },
  { rx: 352, ry: 232, deg: 340 },
  { rx: 352, ry: 232, deg: 20 },
  { rx: 236, ry: 158, deg: 60 },
  { rx: 236, ry: 158, deg: 110 },
  { rx: 236, ry: 158, deg: 160 },
  { rx: 352, ry: 232, deg: 140 },
];

function seatPoint(i: number) {
  const s = SEATS[i % SEATS.length];
  const r = (s.deg * Math.PI) / 180;
  return { x: CX + Math.cos(r) * s.rx, y: CY + Math.sin(r) * s.ry };
}

/** A wing-shaped path from the core out to a mission seat. */
function signalPath(i: number) {
  const p = seatPoint(i);
  const mx = CX + (p.x - CX) * 0.5;
  const my = CY + (p.y - CY) * 0.42;
  return `M${CX} ${CY} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
}

const STEP_LABELS = ["Human problem", "Ventures answering it", "Shared substrate", "Intended outcome"];

/** One honest outcome sentence per mission — an aim, never a measured result. */
const OUTCOME: Record<string, string> = {
  food: "Land that feeds more people while getting healthier, and pressure seen before it becomes shortage.",
  water: "A water plan whose assumptions are visible, so the decision survives the dry year.",
  health: "Insight early enough to act on, with the clinical decision still belonging to the care team.",
  cyber: "Defence that assumes an autonomous attacker, and evidence that survives the argument afterwards.",
  education: "A first story no child is locked out of, on the first page rather than in a later edition.",
  automation: "Autonomous work that stays accountable to a named human at the moment of consequence.",
  enterprise: "Frontier science that ships as architecture instead of stopping at the slide deck.",
  agency: "A tool that leaves the person larger than it found them, with authorship intact.",
  creative: "Leverage for the maker, and the record still owned by the person who made it.",
};

export function ImpactConstellation() {
  const [selected, setSelected] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [reduced, setReduced] = useState(false);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  /** Walk the four steps once a mission is chosen. Cadence only — no data. */
  useEffect(() => {
    if (!selected) {
      setStep(0);
      return;
    }
    if (reduced) {
      setStep(3);
      return;
    }
    setStep(0);
    let s = 0;
    const t = window.setInterval(() => {
      s += 1;
      setStep(s);
      if (s >= 3) window.clearInterval(t);
    }, 520);
    return () => window.clearInterval(t);
  }, [selected, reduced]);

  const mission = useMemo(() => MISSIONS.find((m) => m.id === selected) ?? null, [selected]);
  const ventures = useMemo(
    () => (mission ? mission.ventures.map((id) => VENTURES.find((v) => v.id === id)).filter(Boolean) : []),
    [mission]
  ) as (typeof VENTURES)[number][];

  const onChipKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (i + (e.key === "ArrowRight" ? 1 : MISSIONS.length - 1)) % MISSIONS.length;
    chipRefs.current[next]?.focus();
  };

  return (
    <section
      id="impact"
      className="section impact"
      data-testid="impact"
      aria-labelledby="impact-h"
      data-selected={selected ?? "none"}
    >
      <div className="container">
        <Reveal className="impact-head">
          <span className="eyebrow eyebrow--teal">
            <span className="dot dot--pulse" /> Impact Constellation
          </span>
          <h2 id="impact-h" className="h-section mt-7">
            Nine human problems, drawn from the{" "}
            <span className="grad-tealiris">mark outward</span>.
          </h2>
          <p className="lead impact-lead">
            The winged N is the source. Every mission is a signal path leaving it, and every path
            ends at a person. Choose a mission to follow one path from the human problem to the
            ventures answering it.
          </p>
        </Reveal>

        <div className="impact-body">
          {/* --------------------------------------------- mission chips (first on mobile) */}
          <div className="impact-chips" data-testid="impact-chips" role="group" aria-label="Choose a mission area">
            {MISSIONS.map((m, i) => (
              <button
                key={m.id}
                ref={(el) => {
                  chipRefs.current[i] = el;
                }}
                type="button"
                className="impact-chip"
                aria-pressed={selected === m.id}
                onKeyDown={(e) => onChipKey(e, i)}
                onClick={() => setSelected(selected === m.id ? null : m.id)}
                data-testid={`impact-mission-${m.id}`}
                style={{ ["--chip" as string]: ACCENT_HEX[m.accent] }}
              >
                <span className="impact-chip-dot" />
                {m.label}
              </button>
            ))}
          </div>

          {/* -------------------------------------------------------- the constellation */}
          <figure className="impact-stage" data-testid="impact-stage">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="impact-svg"
              role="img"
              aria-label="The Nirmata mark at the centre of nine mission signal paths"
              data-testid="impact-svg"
            >
              <defs>
                <radialGradient id="imp-core" cx="50%" cy="50%" r="50%">
                  <stop offset="0" stopColor="#00f0df" stopOpacity="0.16" />
                  <stop offset="1" stopColor="#00f0df" stopOpacity="0" />
                </radialGradient>
              </defs>

              <circle cx={CX} cy={CY} r="250" fill="url(#imp-core)" />

              {/* the two orbits the missions are seated on */}
              <ellipse cx={CX} cy={CY} rx="352" ry="232" className="imp-orbit" />
              <ellipse cx={CX} cy={CY} rx="236" ry="158" className="imp-orbit" />

              {/* signal paths */}
              {MISSIONS.map((m, i) => {
                const on = selected === m.id;
                const dim = selected !== null && !on;
                return (
                  <path
                    key={`p-${m.id}`}
                    d={signalPath(i)}
                    className="imp-path"
                    data-on={on}
                    data-dim={dim}
                    data-testid={`impact-path-${m.id}`}
                    stroke={ACCENT_HEX[m.accent]}
                  />
                );
              })}

              {/* mission nodes */}
              {MISSIONS.map((m, i) => {
                const p = seatPoint(i);
                const on = selected === m.id;
                const dim = selected !== null && !on;
                return (
                  <g
                    key={`n-${m.id}`}
                    className="imp-node"
                    data-on={on}
                    data-dim={dim}
                    transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}
                  >
                    <circle r={on ? 13 : 8} fill={ACCENT_HEX[m.accent]} opacity={on ? 1 : 0.72} />
                    <circle
                      r={on ? 26 : 16}
                      fill="none"
                      stroke={ACCENT_HEX[m.accent]}
                      strokeWidth="1"
                      opacity={on ? 0.5 : 0.2}
                    />
                    <text
                      className="imp-node-label"
                      y={p.y > CY ? 44 : -30}
                      textAnchor="middle"
                      fill={on ? "#eef4f5" : "#9aa6a9"}
                    >
                      {m.short}
                    </text>
                  </g>
                );
              })}

              {/* the source: the fully formed mark */}
              <g transform={`translate(${CX - 79} ${CY - 94}) scale(0.72)`}>
                <WingedN build={1} glow={selected ? 0.8 : 0.32} size={220} testId="impact-mark" title="" />
              </g>
            </svg>

            <figcaption className="impact-disclaimer" data-testid="impact-disclaimer">
              These are mission areas — the human problems we are building toward. They are not
              deployments, customers, market presence, geography or quantified impact, and nothing
              on this page should be read as any of those.
            </figcaption>
          </figure>

          {/* ------------------------------------------------------------- inspector */}
          <div className="impact-inspector" aria-live="polite" data-testid="impact-inspector">
            {!mission ? (
              <div className="impact-empty" data-testid="impact-empty">
                <span className="mlabel">Nothing selected</span>
                <p>
                  Nine paths leave the mark. Choose one and it will be the only one lit — the rest
                  step back so a single human problem can be read on its own.
                </p>
              </div>
            ) : (
              <>
                <div className="impact-steps" data-testid="impact-steps">
                  {STEP_LABELS.map((l, i) => (
                    <span key={l} className="impact-step" data-on={i <= step}>
                      {l}
                    </span>
                  ))}
                </div>

                <span className="mlabel" style={{ color: ACCENT_HEX[mission.accent] }}>
                  Mission area
                </span>
                <h3 className="impact-q" data-testid="impact-question">
                  {mission.question}
                </h3>
                <p className="impact-reading">{mission.reading}</p>

                <div className="impact-block" data-on={step >= 1}>
                  <span className="mlabel">Ventures answering it</span>
                  <ul className="impact-ventures" data-testid="impact-ventures">
                    {ventures.map((v) => (
                      <li key={v.id}>
                        <button
                          type="button"
                          className="impact-venture"
                          onClick={() => openVenture(v.id, "world")}
                          data-testid={`impact-venture-${v.id}`}
                        >
                          <Signal id={signalOf(v)} pulse />
                          <span className="impact-venture-name">{v.name}</span>
                          <span className="impact-venture-kind">{KIND_LABEL[v.kind]}</span>
                          <span className="impact-venture-go" aria-hidden>
                            Enter world &rarr;
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="impact-block" data-on={step >= 2}>
                  <span className="mlabel">Shared substrate</span>
                  <p className="impact-sub">
                    All of them stand on NirmataOS and ΔTOM, and inherit the same human gate. That
                    is the difference between an ecosystem and a list of startups.
                  </p>
                </div>

                <div className="impact-block" data-on={step >= 3}>
                  <span className="mlabel">Intended outcome</span>
                  <p className="impact-outcome" data-testid="impact-outcome">
                    {OUTCOME[mission.id]}
                  </p>
                </div>

                <button
                  type="button"
                  className="impact-clear"
                  onClick={() => setSelected(null)}
                  data-testid="impact-clear"
                >
                  Clear selection
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export type { Mission };
