"use client";
import { TIER_LABEL, tierOf, type Venture } from "@/lib/portfolio";
import { ACCENT_HEX } from "./marks";
import { SessionBrainDemo } from "./SessionBrainDemo";
import { ClinicalDemo } from "./ClinicalDemo";
import { AgriosDemo } from "./AgriosDemo";
import { WaterosDemo } from "./WaterosDemo";
import { AtomVrDemo } from "./AtomVrDemo";

/**
 * The demonstration stage — a full-width band beneath the portfolio grid that
 * belongs to whichever venture is open. Only ventures that genuinely have an
 * operable demo render one; the rest get an honest empty state instead of a
 * pretend console.
 */
export function DemoStage({ venture }: { venture: Venture }) {
  const hex = ACCENT_HEX[venture.accent];
  const demo = venture.world.demo;
  const tier = tierOf(venture);

  return (
    <section
      id="venture-demo"
      aria-labelledby="venture-demo-h"
      className="demo-stage"
      data-accent={venture.accent}
      style={{ ["--accent" as any]: hex }}
      data-testid="demo-stage"
    >
      <div className="demo-stage-head">
        <div className="min-w-0">
          <div className="mlabel">Demonstration stage</div>
          <h3 id="venture-demo-h" className="mt-2 font-display text-2xl text-ink-text">
            {venture.name}
          </h3>
          <p className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.14em]" style={{ color: hex }}>
            {TIER_LABEL[tier]}
          </p>
        </div>
        {venture.link && (
          <a
            className="demo-ext"
            href={venture.link.href}
            target="_blank"
            rel="noopener noreferrer"
            data-testid={`demo-ext-${venture.id}`}
          >
            Open {venture.link.label}
            <span aria-hidden> &#8599;</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </div>

      {venture.guardrails && venture.guardrails.length > 0 && (
        <ul className="demo-guardrails" data-testid={`guardrails-${venture.id}`}>
          {venture.guardrails.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      )}

      <div className="demo-stage-body">
        {demo === "sessionbrain" ? (
          <SessionBrainDemo />
        ) : demo === "clinical" ? (
          <ClinicalDemo />
        ) : demo === "agrios" ? (
          <AgriosDemo />
        ) : demo === "wateros" ? (
          <WaterosDemo />
        ) : demo === "atomvr" ? (
          <AtomVrDemo />
        ) : (
          <div className="demo-empty" data-testid="demo-empty">
            <p className="demo-empty-h">No operable demo for {venture.name}.</p>
            <p className="demo-empty-p">
              We do not build a fake console for a venture that has not earned one. What exists
              today is on the left: the dossier, the world, and how we talk about it honestly.
              Five entries currently carry a demonstration you can operate &mdash; SessionBrain, the
              ATOM Clinical Innovation Engine, AgriOS, WaterOS and the ATOM VR War Room.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
