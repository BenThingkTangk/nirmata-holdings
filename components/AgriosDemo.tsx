"use client";
import { useMemo, useState } from "react";

/**
 * AgriOS — Earth Theater (bounded scenario exploration).
 *
 * A miniature of the AgriOS command surface: a slow Earth Theater with layer
 * switches, breadbasket and chokepoint markers, a mission inspector and a
 * synthetic signal feed. Everything is computed locally from a fixed table by a
 * deterministic function — no network, no feed, no model.
 *
 * The one rule this demo exists to demonstrate: AgriOS explores scenarios. It
 * does not forecast, and nothing here is a prediction about the real world.
 */

type Level = "stable" | "watch" | "elevated" | "critical";

const LEVEL_LABEL: Record<Level, string> = {
  stable: "STABLE",
  watch: "WATCH",
  elevated: "ELEVATED",
  critical: "CRITICAL",
};

const SCENARIOS = [
  {
    id: "baseline",
    label: "Baseline lens",
    line: "The bounded starting state. Nothing is stressed beyond its assumed range.",
    weights: { corridor: 0, moisture: 0, inputs: 0 },
  },
  {
    id: "chokepoint",
    label: "Chokepoint pressure",
    line: "A synthetic corridor constraint. Trade arcs narrow; inland routes take load.",
    weights: { corridor: 3, moisture: 0, inputs: 1 },
  },
  {
    id: "drought",
    label: "Drought stress",
    line: "A synthetic moisture deficit held across two illustrative breadbaskets.",
    weights: { corridor: 1, moisture: 3, inputs: 1 },
  },
  {
    id: "input",
    label: "Input shock",
    line: "A synthetic fertiliser and energy input shock propagating to yield assumptions.",
    weights: { corridor: 1, moisture: 1, inputs: 3 },
  },
] as const;

type ScenarioId = (typeof SCENARIOS)[number]["id"];

const LAYERS = [
  { id: "climate", label: "Climate & moisture", key: "moisture" as const },
  { id: "trade", label: "Trade flows & corridors", key: "corridor" as const },
  { id: "inputs", label: "Inputs & energy", key: "inputs" as const },
  { id: "policy", label: "Policy & readiness", key: "corridor" as const },
];

/** Illustrative nodes. Names are generic on purpose — no country claims. */
const NODES = [
  { id: "north-plains", label: "Northern plains breadbasket", kind: "breadbasket", x: 24, y: 34, base: 1, key: "moisture" as const },
  { id: "delta-basin", label: "Delta basin breadbasket", kind: "breadbasket", x: 62, y: 58, base: 1, key: "moisture" as const },
  { id: "equator-belt", label: "Equatorial growing belt", kind: "breadbasket", x: 47, y: 50, base: 0, key: "inputs" as const },
  { id: "narrow-strait", label: "Narrow strait corridor", kind: "chokepoint", x: 58, y: 40, base: 1, key: "corridor" as const },
  { id: "canal-gate", label: "Canal gate corridor", kind: "chokepoint", x: 52, y: 33, base: 0, key: "corridor" as const },
  { id: "port-cluster", label: "Southern port cluster", kind: "chokepoint", x: 33, y: 66, base: 0, key: "corridor" as const },
];

const FEED = [
  { id: "f1", label: "Corridor transit assumption revised", src: "SYNTHETIC · corridor model", key: "corridor" as const },
  { id: "f2", label: "Soil-moisture deficit widens in scenario", src: "SYNTHETIC · moisture layer", key: "moisture" as const },
  { id: "f3", label: "Input cost index steps up one band", src: "SYNTHETIC · input layer", key: "inputs" as const },
  { id: "f4", label: "Policy response velocity unchanged", src: "SYNTHETIC · readiness layer", key: "corridor" as const },
  { id: "f5", label: "Fallback mode: one layer marked unavailable", src: "SYNTHETIC · fallback demo", key: "inputs" as const },
];

function level(score: number): Level {
  if (score >= 4) return "critical";
  if (score >= 3) return "elevated";
  if (score >= 2) return "watch";
  return "stable";
}

export function AgriosDemo() {
  const [scenario, setScenario] = useState<ScenarioId>("baseline");
  const [layers, setLayers] = useState<Record<string, boolean>>({
    climate: true,
    trade: true,
    inputs: true,
    policy: false,
  });
  const [nodeId, setNodeId] = useState(NODES[3].id);

  const s = SCENARIOS.find((x) => x.id === scenario)!;
  const node = NODES.find((n) => n.id === nodeId)!;

  const scored = useMemo(
    () =>
      NODES.map((n) => {
        const w = s.weights[n.key];
        return { ...n, score: n.base + w, level: level(n.base + w) };
      }),
    [s]
  );
  const activeNode = scored.find((n) => n.id === nodeId)!;

  const feed = useMemo(
    () => FEED.map((f) => ({ ...f, level: level(1 + s.weights[f.key]) })),
    [s]
  );

  const layerOn = (key: "moisture" | "corridor" | "inputs") =>
    LAYERS.some((l) => l.key === key && layers[l.id]);

  return (
    <div className="agri" data-testid="agri-demo" data-scenario={scenario}>
      <div className="cmd-bar cmd-bar--agri">
        <span className="cmd-chrome" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className="cmd-title">AGRIOS &middot; EARTH THEATER</span>
        <span className="cmd-status cmd-status--agri" data-testid="agri-mode">
          <span className="sig sig--pulse" style={{ ["--sig" as string]: "#f5c842" }} /> SCENARIO
          MODE &middot; SYNTHETIC SIGNALS
        </span>
      </div>

      <p className="agri-rail" data-testid="agri-rail">
        Illustrative scenario, not a forecast. AgriOS explores scenarios &mdash; it does not predict.
        Every signal below is synthetic and bounded, no live feed is connected in this preview, and
        the assumptions stay on screen.
      </p>

      <div className="agri-body">
        {/* layer panel */}
        <div className="agri-layers">
          <div className="mlabel">Layers</div>
          <ul>
            {LAYERS.map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  className="agri-layer"
                  aria-pressed={layers[l.id]}
                  onClick={() => setLayers((p) => ({ ...p, [l.id]: !p[l.id] }))}
                  data-testid={`agri-layer-${l.id}`}
                >
                  <span className="agri-layer-dot" data-on={layers[l.id]} aria-hidden />
                  {l.label}
                </button>
              </li>
            ))}
          </ul>

          <div className="mlabel mt-5">Scenario lens</div>
          <ul className="agri-scenarios">
            {SCENARIOS.map((x) => (
              <li key={x.id}>
                <button
                  type="button"
                  className="agri-scenario"
                  aria-pressed={scenario === x.id}
                  onClick={() => setScenario(x.id)}
                  data-testid={`agri-scenario-${x.id}`}
                >
                  {x.label}
                </button>
              </li>
            ))}
          </ul>
          <p className="agri-scenario-line" data-testid="agri-scenario-line">
            {s.line}
          </p>
        </div>

        {/* earth theater */}
        <div className="agri-theater">
          <svg viewBox="0 0 100 100" className="agri-globe" role="img" aria-labelledby="agri-globe-t">
            <title id="agri-globe-t">
              An abstract Earth Theater with illustrative breadbasket and corridor markers. The
              same markers are operable as buttons.
            </title>
            <defs>
              <radialGradient id="agri-body-g" cx="38%" cy="30%" r="78%">
                <stop offset="0%" stopColor="#12210f" />
                <stop offset="100%" stopColor="#050806" />
              </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="46" fill="url(#agri-body-g)" stroke="rgba(140,200,120,0.3)" strokeWidth="0.4" />
            {[-30, 0, 30].map((lat) => (
              <ellipse key={lat} cx="50" cy={50 - lat * 0.42} rx={Math.cos((lat * Math.PI) / 180) * 46} ry="2.6" fill="none" stroke="rgba(140,200,120,0.16)" strokeWidth="0.3" />
            ))}
            {[-60, 0, 60].map((lon) => (
              <ellipse key={lon} cx="50" cy="50" rx={Math.max(2, Math.abs(Math.sin((lon * Math.PI) / 180)) * 46)} ry="46" fill="none" stroke="rgba(140,200,120,0.13)" strokeWidth="0.3" />
            ))}

            {/* corridor arcs — only when their layer is on */}
            {layerOn("corridor") &&
              scored
                .filter((n) => n.kind === "chokepoint")
                .map((n) => (
                  <path
                    key={n.id}
                    d={`M50 50 Q ${(50 + n.x) / 2} ${Math.min(50, n.y) - 14} ${n.x} ${n.y}`}
                    fill="none"
                    stroke={n.level === "critical" ? "#ff7b6b" : n.level === "elevated" ? "#f5c842" : "#8ccb78"}
                    strokeWidth="0.5"
                    opacity="0.75"
                    className="agri-arc"
                  />
                ))}

            {scored.map((n) => {
              const visible =
                (n.key === "moisture" && layerOn("moisture")) ||
                (n.key === "corridor" && layerOn("corridor")) ||
                (n.key === "inputs" && layerOn("inputs"));
              if (!visible) return null;
              const c =
                n.level === "critical" ? "#ff7b6b" : n.level === "elevated" ? "#f5c842" : n.level === "watch" ? "#e8dc84" : "#8ccb78";
              const on = n.id === nodeId;
              return (
                <g key={n.id} opacity={on ? 1 : 0.72}>
                  {n.kind === "chokepoint" ? (
                    <rect x={n.x - 1.4} y={n.y - 1.4} width="2.8" height="2.8" fill={c} />
                  ) : (
                    <circle cx={n.x} cy={n.y} r="1.6" fill={c} />
                  )}
                  <circle cx={n.x} cy={n.y} r={on ? 6 : 4} fill="none" stroke={c} strokeWidth="0.3" opacity="0.6" className={on ? "wm-pulse" : undefined} />
                </g>
              );
            })}
          </svg>

          <div className="agri-markers">
            {scored.map((n) => (
              <button
                key={n.id}
                type="button"
                className="agri-marker"
                style={{ left: `${n.x}%`, top: `${n.y}%` }}
                aria-pressed={n.id === nodeId}
                onClick={() => setNodeId(n.id)}
                data-level={n.level}
                data-testid={`agri-marker-${n.id}`}
              >
                <span className="sr-only">{n.label}</span>
                <span aria-hidden className="agri-marker-label">
                  {n.kind === "chokepoint" ? "Corridor" : "Breadbasket"}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* inspector + feed */}
        <div className="agri-side">
          <div className="agri-inspector" aria-live="polite" data-testid="agri-inspector">
            <div className="mlabel">Mission inspector</div>
            <h4>{activeNode.label}</h4>
            <p className="agri-kind">
              {activeNode.kind === "chokepoint" ? "Corridor / chokepoint" : "Breadbasket"} &middot;
              scenario pressure{" "}
              <b data-testid="agri-level">{LEVEL_LABEL[activeNode.level]}</b>
            </p>
            <p className="agri-note">
              Pressure is a bounded score computed on this page from the selected lens. It is an
              exploration of one assumed state, not an assessment of any real place.
            </p>
          </div>

          <div className="agri-feed" data-testid="agri-signals">
            <div className="mlabel">Signal feed &middot; synthetic</div>
            <ul>
              {feed.map((f) => (
                <li key={f.id} data-level={f.level} data-testid={`agri-signal-${f.id}`}>
                  <span className="agri-feed-dot" aria-hidden />
                  <span className="agri-feed-main">
                    <b>{f.label}</b>
                    <span>{f.src}</span>
                  </span>
                  <span className="agri-feed-level">{LEVEL_LABEL[f.level]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
