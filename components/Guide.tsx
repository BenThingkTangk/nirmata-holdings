"use client";
import { useState } from "react";
import { VENTURES, TIER_LABEL, tierOf } from "@/lib/portfolio";
import { openVenture } from "@/lib/routing";
import { ACCENT_HEX } from "./marks";
import { Reveal } from "./Reveal";

/**
 * Guided portfolio path — Nirmata's intelligence layer, honestly labelled.
 *
 * This is deterministic routing, not inference: each problem maps to a fixed,
 * hand-authored sequence of ventures with a stated reason per stop. It says so
 * out loud. Progressive disclosure keeps one decision on screen at a time.
 */

type Step = { id: string; why: string };
type Path = { id: string; label: string; restated: string; steps: Step[] };

const PATHS: Path[] = [
  {
    id: "category",
    label: "Creating a category",
    restated: "You are trying to build something that does not have a shelf yet.",
    steps: [
      { id: "thingk-tangk", why: "Start where categories get drawn: translating frontier science into architecture." },
      { id: "atom-console", why: "See what a category challenge looks like when it aims at an entrenched model." },
      { id: "sessionbrain", why: "Then see the same instinct applied to a craft: co-production instead of generation." },
    ],
  },
  {
    id: "workers",
    label: "Autonomous workers",
    restated: "You want work to run itself without losing the human who is accountable for it.",
    steps: [
      { id: "atom-workers", why: "The spine: outcome-metered digital workers with a human gate by default." },
      { id: "atom-salesos", why: "The same spine pointed at revenue, voice-first and compliance-aware." },
      { id: "evidenceos", why: "And the receipt \u2014 what the worker did, hash-chained and auditable." },
    ],
  },
  {
    id: "cyber",
    label: "Cyber defence",
    restated: "You are planning for attackers who are automated, and maths that expires.",
    steps: [
      { id: "atom-red-team", why: "Post-quantum-first defence and continuous autonomous red-teaming." },
      { id: "evidenceos", why: "Then the evidence layer, so an incident can be proven rather than argued." },
    ],
  },
  {
    id: "health",
    label: "Human health",
    restated: "You want insight earlier, without pretending software is a clinician.",
    steps: [
      { id: "physiops", why: "Earlier physiological signal \u2014 supports insight, never diagnoses." },
      { id: "atom-clinical", why: "And the governed research workspace where the care team keeps the decision." },
    ],
  },
  {
    id: "agriculture",
    label: "Regenerative agriculture",
    restated: "You need land and livestock outcomes that improve the ground instead of mining it.",
    steps: [
      { id: "alc-bio", why: "Fulvic and humic inputs framed as a complement to fertiliser, not a replacement." },
      { id: "thingk-tangk", why: "Then the translation layer that turns soil science into an operating model." },
    ],
  },
  {
    id: "creative",
    label: "Creative production",
    restated: "You want leverage in the session without handing over authorship.",
    steps: [
      { id: "sessionbrain", why: "Stem-aware listening and editable moves \u2014 control, not replacement." },
      { id: "mousington", why: "Then story craft built accessibility-first, where the audience is the constraint." },
    ],
  },
  {
    id: "education",
    label: "Education & imagination",
    restated: "You care about the children who are usually designed around, not for.",
    steps: [
      { id: "mousington", why: "An accessibility-first storyworld: read-aloud, dyslexia-friendly, inclusive." },
      { id: "thingk-tangk", why: "And the human-factors method that keeps accessibility a first decision." },
    ],
  },
  {
    id: "food",
    label: "Food security",
    restated: "You need to see agricultural pressure early, without pretending anyone can predict it.",
    steps: [
      { id: "agrios", why: "Crisis intelligence as a bounded scenario theatre \u2014 exploration, explicitly not prediction." },
      { id: "alc-bio", why: "Then the ground itself: inputs that improve soil rather than mine it." },
      { id: "evidenceos", why: "And the trail, so a scenario and its assumptions can be re-read later." },
    ],
  },
  {
    id: "water",
    label: "Water security",
    restated: "You want to model water before a shortage makes the decision for you.",
    steps: [
      { id: "wateros", why: "Sense, model, recommend, prove \u2014 a connected ecosystem innovation, not a Nirmata subsidiary." },
      { id: "agrios", why: "Then the agricultural pressure that water scarcity turns into food pressure." },
    ],
  },
  {
    id: "spatial",
    label: "Spatial command",
    restated: "You want the whole revenue picture in a room instead of nineteen browser tabs.",
    steps: [
      { id: "atom-vr", why: "The pipeline as a walkable space, with every value labelled mock telemetry." },
      { id: "atom-salesos", why: "Then the governed revenue system the room is a surface for." },
      { id: "atom-workers", why: "And the worker layer underneath, still gated by a human." },
    ],
  },
  {
    id: "collaboration",
    label: "Collaboration",
    restated: "You need several disciplines to argue from the same evidence.",
    steps: [
      { id: "atom-clinical", why: "Facts and hypotheses held apart, graded, provenance-tagged, falsifiable." },
      { id: "evidenceos", why: "Then a tamper-evident trail so agreement survives the meeting." },
      { id: "atom-workers", why: "And the human gate that decides what actually ships." },
    ],
  },
];

export function Guide() {
  const [pathId, setPathId] = useState<string | null>(null);
  const [index, setIndex] = useState(-1);
  const path = PATHS.find((p) => p.id === pathId) ?? null;

  const choose = (id: string) => {
    setPathId(id);
    setIndex(-1);
  };

  const goto = (i: number) => {
    if (!path) return;
    const clamped = Math.max(0, Math.min(path.steps.length - 1, i));
    setIndex(clamped);
    openVenture(path.steps[clamped].id, "world");
  };

  return (
    <section id="guide" className="section" data-testid="guide" aria-labelledby="guide-h">
      <div className="container">
        <div className="guide-shell">
          <Reveal>
            <span className="eyebrow eyebrow--teal">
              <span className="dot dot--pulse" /> Guided portfolio path
            </span>
            <h2 id="guide-h" className="h-section mt-7">
              What problem are you
              <br />
              trying to <span className="grad-tealiris">solve</span>?
            </h2>
            <p className="lead mt-6 max-w-xl">
              Tell us the shape of the problem and we will assemble a short route through the
              portfolio &mdash; the ventures that actually touch it, in the order that makes sense.
            </p>
            <p className="guide-honesty" data-testid="guide-honesty">
              Deterministic routing, hand-authored. No model is inferring anything about you, and
              nothing you select is stored or sent.
            </p>
          </Reveal>

          <Reveal delay={90} className="guide-choices">
            <div role="group" aria-label="Choose the problem you are solving" className="guide-chips">
              {PATHS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="guide-chip"
                  aria-pressed={pathId === p.id}
                  onClick={() => choose(p.id)}
                  data-testid={`guide-path-${p.id}`}
                >
                  {p.label}
                  <span aria-hidden className="guide-chip-go">
                    &rarr;
                  </span>
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        {/* progressive disclosure: the route only exists once a problem is named */}
        {path ? (
          <div className="guide-route" data-testid="guide-route" aria-live="polite">
            <div className="guide-route-head">
              <div>
                <div className="mlabel">Your route &middot; {path.steps.length} stops</div>
                <p className="mt-2 max-w-xl font-display text-xl leading-snug text-ink-text">
                  {path.restated}
                </p>
              </div>
              <button
                type="button"
                className="btn btn--primary guide-launch"
                onClick={() => goto(0)}
                data-testid="guide-launch"
              >
                Launch this route
              </button>
            </div>

            <ol className="guide-steps">
              {path.steps.map((s, i) => {
                const v = VENTURES.find((x) => x.id === s.id);
                if (!v) return null;
                const hex = ACCENT_HEX[v.accent];
                return (
                  <li
                    key={s.id}
                    className="guide-step"
                    data-state={i === index ? "current" : i < index ? "past" : "ahead"}
                    style={{ ["--chip" as any]: hex }}
                    data-testid={`guide-step-${s.id}`}
                  >
                    <span className="guide-step-n">{String(i + 1).padStart(2, "0")}</span>
                    <div className="min-w-0">
                      <button
                        type="button"
                        className="guide-step-name"
                        onClick={() => goto(i)}
                        data-testid={`guide-goto-${s.id}`}
                      >
                        {v.name}
                      </button>
                      <div className="guide-step-tier">{TIER_LABEL[tierOf(v)]}</div>
                      <p className="guide-step-why">{s.why}</p>
                    </div>
                  </li>
                );
              })}
            </ol>

            {index >= 0 && (
              <div className="guide-transport" data-testid="guide-transport">
                <button
                  type="button"
                  className="act"
                  onClick={() => goto(index - 1)}
                  aria-disabled={index === 0}
                  data-testid="guide-prev"
                >
                  &larr; Previous stop
                </button>
                <span className="guide-progress" data-testid="guide-progress">
                  Stop {index + 1} of {path.steps.length}
                </span>
                <button
                  type="button"
                  className="act act--primary"
                  onClick={() => goto(index + 1)}
                  aria-disabled={index === path.steps.length - 1}
                  data-testid="guide-next"
                >
                  Next stop &rarr;
                </button>
              </div>
            )}
          </div>
        ) : (
          <p className="guide-empty" data-testid="guide-empty">
            Nothing is assembled yet. Name a problem above and the route appears here.
          </p>
        )}
      </div>
    </section>
  );
}
