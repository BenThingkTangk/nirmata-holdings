"use client";
import { useMemo, useState } from "react";
import {
  TIER_LABEL,
  TIER_MEANING,
  VENTURES,
  tierOf,
  type Tier,
  type Venture,
} from "@/lib/portfolio";
import { openVenture } from "@/lib/routing";
import { ACCENT_HEX } from "./marks";
import { Reveal } from "./Reveal";

/**
 * Proof architecture — "Evidence before spectacle".
 *
 * Every row states what a visitor can check *themselves*, and nothing else. No
 * metrics, no logos, no testimonials, no certifications, no partnerships, no
 * patents, no clinical claims. The only evidence referenced is an artifact in
 * this page or one of the two public URLs the portfolio links to.
 */

const TIER_ORDER: Tier[] = ["live-public", "prototype", "governed-research", "mission"];

/** What a visitor can verify without taking our word for it. */
const CHECKABLE: Record<string, string> = {
  sessionbrain:
    "Operate the simulated session on this page, then open sessionbrain.com and compare the vocabulary.",
  "atom-clinical":
    "Operate the governed research demo here, then open the public workspace and inspect its evidence grades and provenance tags.",
  "atom-workers":
    "Run the worker simulation on this page and try to reach an outcome without approving it. You cannot.",
  "atom-salesos":
    "Read the revenue operating model in the dossier and the voice-first surface described in its world.",
  evidenceos:
    "Read how the evidence trail is described, and watch the audit chain in the clinical demo behave the same way.",
  physiops:
    "Read the health surface in the ATOM interface on this page \u2014 it supports insight and says so, and never diagnoses.",
  "alc-bio":
    "Read the input framing in the dossier: a complement to conventional fertiliser, not a replacement claim.",
  mousington:
    "Read the accessibility decisions in the dossier \u2014 read-aloud, dyslexia-friendly type, inclusive casting.",
  "thingk-tangk":
    "Read the method, then look for it in the architecture of every other venture on this page.",
  "atom-console":
    "Read the category thesis. Nothing is claimed as built \u2014 it is labelled a mission opportunity area.",
  agrios:
    "Operate the Earth Theater on this page and watch every signal stay labelled synthetic. AgriOS explores scenarios \u2014 no forecast is offered anywhere.",
  wateros:
    "Move the sliders and read the assumptions panel: the whole arithmetic is on screen. The dossier also states plainly that WaterOS belongs to Electro-Aeration Inc., powered by MAGWATER \u2014 not to Nirmata.",
  "atom-vr":
    "Open any spatial module in the War Room preview: every value is labelled mock telemetry, and the ambient control changes cadence without changing a single number.",
  "atom-red-team":
    "Read the post-quantum posture as an intent, not a product. No deployment or certification is claimed.",
};

function checkable(v: Venture): string {
  return (
    CHECKABLE[v.id] ??
    (v.link
      ? "Open the public URL and read it for yourself."
      : "Read the dossier and the world on this page. We claim nothing beyond it.")
  );
}

const STAGES = [
  {
    id: "thesis",
    label: "Thesis",
    line: "The argument gets written before anything gets built.",
    artifacts: [
      "The Nirmata core scroll film in this page",
      "The founder manifesto and the failure modes we refuse",
      "\u201CA holding company for ideas too important to stay theoretical.\u201D",
    ],
  },
  {
    id: "substrate",
    label: "Shared substrate",
    line: "One operating spine, so the ecosystem is not a pile of unrelated startups.",
    artifacts: [
      "The NirmataOS substrate section",
      "The canonical ATOM orbit and the Brain \u00b7 Spine \u00b7 Worker line",
      "The Ethical AI Covenant every venture signs up to",
    ],
  },
  {
    id: "governed",
    label: "Governed prototypes",
    line: "Interactive systems you can operate here, with the guardrails switched on.",
    artifacts: [
      "The ATOM Worker simulation \u2014 no outcome without human approval",
      "The Ethical Decision Chamber",
      "The SessionBrain simulated session on this page",
      "The ATOM Clinical Innovation Engine research demo \u2014 synthetic, no patient data",
    ],
  },
  {
    id: "public",
    label: "Public experiences",
    line: "Things a stranger can open without us in the room.",
    artifacts: [
      "sessionbrain.com \u2014 SessionBrain's own public site and session demo",
      "mission-joel-atom.vercel.app \u2014 the governed, source-cited research workspace",
      "The ventures this page already describes as live",
    ],
  },
  {
    id: "mission",
    label: "Mission areas open",
    line: "Where we are building next, stated as an opportunity rather than a claim.",
    artifacts: [
      "The Impact Constellation \u2014 nine mission areas",
      "Ventures labelled Mission opportunity area, with no product claimed",
    ],
  },
];

export function Proof() {
  const [tier, setTier] = useState<Tier | "all">("all");
  const [stage, setStage] = useState(2);

  const rows = useMemo(
    () =>
      TIER_ORDER.flatMap((t) =>
        VENTURES.filter((v) => tierOf(v) === t).map((v) => ({ v, t }))
      ).filter((r) => tier === "all" || r.t === tier),
    [tier]
  );

  return (
    <section id="proof" className="section" data-testid="proof" aria-labelledby="proof-h">
      <div className="container container-wide">
        <div className="proof-head">
          <Reveal>
            <span className="eyebrow eyebrow--teal">
              <span className="dot dot--pulse" /> Proof architecture
            </span>
            <h2 id="proof-h" className="h-section mt-7">
              Evidence before
              <br />
              <span className="grad-tealiris">spectacle</span>.
            </h2>
          </Reveal>
          <Reveal delay={90}>
            <p className="lead">
              Cinema is easy. Proof is the hard part. So every venture carries one of four status
              labels, and each label says exactly what kind of artifact exists today &mdash; nothing
              about customers, revenue, deployments or outcomes.
            </p>
            <p className="proof-note" data-testid="proof-note">
              No metrics, logos, testimonials, certifications, partnerships or patents appear
              anywhere on this page. If you cannot check it here or at a public URL we link, we do
              not say it.
            </p>
          </Reveal>
        </div>

        {/* legend */}
        <Reveal className="proof-legend" delay={60}>
          <div className="mlabel">Status language</div>
          <div className="proof-legend-grid" role="group" aria-label="Filter by status label">
            <button
              type="button"
              className="proof-legend-item"
              aria-pressed={tier === "all"}
              onClick={() => setTier("all")}
              data-testid="proof-tier-all"
            >
              <span className="proof-legend-label">All ventures</span>
              <span className="proof-legend-meaning">
                Every entry in the portfolio, grouped by what actually exists.
              </span>
            </button>
            {TIER_ORDER.map((t) => (
              <button
                key={t}
                type="button"
                className={`proof-legend-item tier-border--${t}`}
                aria-pressed={tier === t}
                onClick={() => setTier(t)}
                data-testid={`proof-tier-${t}`}
              >
                <span className={`tier tier--${t}`}>{TIER_LABEL[t]}</span>
                <span className="proof-legend-meaning">{TIER_MEANING[t]}</span>
              </button>
            ))}
          </div>
        </Reveal>

        {/* ledger */}
        <Reveal className="proof-ledger" delay={80}>
          <ul data-testid="proof-ledger">
            {rows.map(({ v, t }) => (
              <li key={v.id} className="proof-row" style={{ ["--chip" as any]: ACCENT_HEX[v.accent] }}>
                <div className="proof-row-main">
                  <button
                    type="button"
                    className="proof-row-name"
                    onClick={() => openVenture(v.id, "world")}
                    data-testid={`proof-open-${v.id}`}
                  >
                    {v.name}
                  </button>
                  <span className={`tier tier--${t}`} data-testid={`proof-tier-label-${v.id}`}>
                    {TIER_LABEL[t]}
                  </span>
                </div>
                <p className="proof-row-check">{checkable(v)}</p>
                {v.link ? (
                  <a
                    className="proof-row-link"
                    href={v.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid={`proof-ext-${v.id}`}
                  >
                    {v.link.label}
                    <span aria-hidden> &#8599;</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <span className="proof-row-link proof-row-link--none">in this page</span>
                )}
              </li>
            ))}
          </ul>
        </Reveal>

        {/* development timeline — stages, not dates */}
        <Reveal className="proof-timeline" delay={100}>
          <div className="proof-timeline-head">
            <div className="mlabel">Development timeline</div>
            <p className="proof-timeline-note">
              Stages, not dates. We publish a date when there is an artifact to date.
            </p>
          </div>

          <div className="proof-stages" role="tablist" aria-label="Development stages">
            {STAGES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                id={`stage-tab-${s.id}`}
                aria-selected={stage === i}
                aria-controls={`stage-panel-${s.id}`}
                tabIndex={stage === i ? 0 : -1}
                className="proof-stage"
                onClick={() => setStage(i)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") setStage((n) => Math.min(STAGES.length - 1, n + 1));
                  if (e.key === "ArrowLeft") setStage((n) => Math.max(0, n - 1));
                }}
                data-testid={`proof-stage-${s.id}`}
              >
                <span className="proof-stage-n">{String(i + 1).padStart(2, "0")}</span>
                <span className="proof-stage-label">{s.label}</span>
              </button>
            ))}
          </div>

          <div
            className="proof-stage-panel"
            role="tabpanel"
            id={`stage-panel-${STAGES[stage].id}`}
            aria-labelledby={`stage-tab-${STAGES[stage].id}`}
            data-testid="proof-stage-panel"
          >
            <p className="proof-stage-line">{STAGES[stage].line}</p>
            <ul className="proof-stage-artifacts">
              {STAGES[stage].artifacts.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
