"use client";
import { useState } from "react";
import { NirmataOsMark } from "./marks";
import { Reveal } from "./Reveal";

/**
 * Chapter A — "One holding company. One substrate. Many makers."
 *
 * The film earns the emotion; this chapter gives the architecture, and nothing
 * else. No taxonomy wall, no venture grid, no legend: five layers, one at a
 * time, with room to read. Selecting a layer opens its detail below rather than
 * revealing five paragraphs at once.
 *
 * The five-layer language (Masterbrand → Operating layer → Reasoning → Workers
 * → Governance) is the ATOM system standard applied to the holdings narrative.
 */

type LayerId = "masterbrand" | "operating" | "reasoning" | "workers" | "governance";

const LAYERS: {
  id: LayerId;
  index: string;
  label: string;
  title: string;
  line: string;
  detail: string;
  verb: string;
}[] = [
  {
    id: "masterbrand",
    index: "01",
    label: "Masterbrand",
    title: "Nirmata Holdings",
    line: "Owns the thesis, the covenant and the capital.",
    detail:
      "Nirmata is Sanskrit for maker. The holding company exists to take ideas that are too important to stay theoretical and give them a company, a substrate and a set of rules they cannot quietly break.",
    verb: "holds",
  },
  {
    id: "operating",
    index: "02",
    label: "Operating layer",
    title: "NirmataOS",
    line: "The shared plumbing every venture inherits on day one.",
    detail:
      "Identity, data movement, deployment, observability and the human gate. A venture does not rebuild the boring, dangerous parts — it inherits them, and inherits their guardrails with them.",
    verb: "carries",
  },
  {
    id: "reasoning",
    index: "03",
    label: "Reasoning",
    title: "\u0394TOM \u00b7 Brain",
    line: "One reasoning layer, pointed at different jobs.",
    detail:
      "Retrieval, ranking and planning that a venture can call instead of inventing. The Brain proposes; it never executes on its own authority, and every plan it produces is inspectable before anything happens.",
    verb: "reasons",
  },
  {
    id: "workers",
    index: "04",
    label: "Workers",
    title: "ATOM Workers",
    line: "Autonomous execution, metered on outcomes.",
    detail:
      "Workers do the work a plan describes — research, drafting, enrichment, monitoring. They are scoped, logged and interruptible, and they stop at the approval gate whether or not anyone is watching.",
    verb: "executes",
  },
  {
    id: "governance",
    index: "05",
    label: "Governance",
    title: "The Ethical AI Covenant",
    line: "A human gate the system cannot route around.",
    detail:
      "Human approval before consequence, evidence before claim, and a decision trail that survives the enthusiasm of the people who built it. Governance is a layer here, not a policy page.",
    verb: "governs",
  },
];

export function Architecture() {
  const [active, setActive] = useState<LayerId>("masterbrand");
  const open = LAYERS.find((l) => l.id === active)!;

  return (
    <section
      id="architecture"
      className="section arch"
      data-testid="architecture"
      aria-labelledby="arch-h"
      data-active-layer={active}
    >
      <div className="container">
        <Reveal className="arch-head">
          <span className="eyebrow eyebrow--teal">
            <span className="dot dot--pulse" /> The architecture
          </span>
          <h2 id="arch-h" className="h-section mt-7">
            One holding company. One{" "}
            <span className="grad-tealiris">substrate</span>. Many makers.
          </h2>
          <p className="lead arch-lead">
            Five layers, top to bottom. The masterbrand holds the thesis, the operating layer
            carries the signal, the reasoning layer proposes, the workers execute, and governance
            decides what is allowed to leave the building.
          </p>
        </Reveal>

        <div className="arch-stack" data-testid="arch-stack">
          {LAYERS.map((l, i) => {
            const on = active === l.id;
            return (
              <div key={l.id} className="arch-row">
                <button
                  type="button"
                  className="arch-layer"
                  data-on={on}
                  aria-pressed={on}
                  aria-controls="arch-detail"
                  onClick={() => setActive(l.id)}
                  data-testid={`arch-layer-${l.id}`}
                >
                  <span className="arch-index">{l.index}</span>
                  <span className="arch-body">
                    <span className="arch-label">{l.label}</span>
                    <span className="arch-title">{l.title}</span>
                    <span className="arch-line">{l.line}</span>
                  </span>
                  <span className="arch-verb" aria-hidden>
                    {l.verb}
                  </span>
                </button>
                {i === 1 && (
                  <span className="arch-emblem" aria-hidden>
                    <NirmataOsMark size={54} />
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div
          id="arch-detail"
          className="arch-detail"
          aria-live="polite"
          data-testid="arch-detail"
        >
          <span className="mlabel">
            {open.index} · {open.label}
          </span>
          <p>{open.detail}</p>
        </div>
      </div>
    </section>
  );
}
