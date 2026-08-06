"use client";
import { useEffect, useState } from "react";
import { Reveal } from "./Reveal";

/**
 * The governed mission window — the ATOM system standard applied to the
 * substrate chapter.
 *
 * Seven stages, in the order the substrate actually runs them:
 *   OBJECTIVE → BRAIN → PLAN → WORKERS → HUMAN APPROVAL → EVIDENCE → OUTCOME
 *
 * The approval stage is the dominant visual state on purpose: gold, wide, and
 * blocking. Nothing past it renders until a human decides, and the decision is
 * reversible here because *everything in this window is simulated*. No request
 * leaves the page, no external system is touched, and every value is written
 * for this preview.
 *
 * Window chrome (the three dots) is decorative. The meaningful state is the
 * labelled pill: NEEDS APPROVAL / APPROVED / DENIED.
 */

type Phase = "waiting" | "approved" | "denied";

const PRE = [
  {
    id: "objective",
    tag: "OBJECTIVE",
    verb: "mission.open",
    title: "Find the ventures whose evidence is thinnest.",
    line: "One outcome, stated before any work starts.",
    accent: "teal",
  },
  {
    id: "brain",
    tag: "BRAIN",
    verb: "brain.rank",
    title: "Reasoning layer",
    line: "Ranked the portfolio by how much of each claim is independently checkable.",
    accent: "azure",
  },
  {
    id: "plan",
    tag: "PLAN",
    verb: "plan.compose",
    title: "Proposed plan",
    line: "Three ventures to re-document, with the weakest claim named in each.",
    accent: "iris",
  },
  {
    id: "workers",
    tag: "WORKERS",
    verb: "workers.stage",
    title: "ATOM Workers",
    line: "Drafts staged and held. Nothing published, nothing sent, nothing external touched.",
    accent: "iris",
  },
] as const;

const POST = {
  approved: [
    {
      id: "evidence",
      tag: "EVIDENCE",
      verb: "evidence.seal",
      title: "Decision trail sealed",
      line: "Objective, plan, approver, timestamp and output recorded together — a simulated seal, in this page only.",
      accent: "gold",
    },
    {
      id: "outcome",
      tag: "OUTCOME",
      verb: "mission.close",
      title: "Three dossiers re-documented",
      line: "Each claim now says what it is: live and public, governed research, prototype or intention.",
      accent: "teal",
    },
  ],
  denied: [
    {
      id: "evidence",
      tag: "EVIDENCE",
      verb: "evidence.seal",
      title: "Denial recorded",
      line: "The refusal is part of the trail. Who said no, and when, is kept with the plan it stopped — simulated, in this page only.",
      accent: "gold",
    },
    {
      id: "outcome",
      tag: "OUTCOME",
      verb: "mission.halt",
      title: "Nothing executed",
      line: "The staged drafts are discarded. The substrate cannot route around a human no.",
      accent: "coral",
    },
  ],
} as const;

const HEX: Record<string, string> = {
  teal: "#00f0df",
  azure: "#74c0fc",
  iris: "#c084fc",
  gold: "#f5c842",
  coral: "#ff7b6b",
};

const PILL: Record<Phase, { label: string; hex: string }> = {
  waiting: { label: "NEEDS APPROVAL", hex: "#f5c842" },
  approved: { label: "APPROVED", hex: "#3fd18b" },
  denied: { label: "DENIED", hex: "#f0596b" },
};

export function MissionWindow() {
  const [phase, setPhase] = useState<Phase>("waiting");
  const [revealed, setRevealed] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  /* Interface-construction motion: the stages assemble rather than appearing. */
  useEffect(() => {
    if (reduced) {
      setRevealed(PRE.length);
      return;
    }
    setRevealed(0);
    let n = 0;
    const t = window.setInterval(() => {
      n += 1;
      setRevealed(n);
      if (n >= PRE.length) window.clearInterval(t);
    }, 340);
    return () => window.clearInterval(t);
  }, [reduced]);

  const stages = phase === "waiting" ? [] : POST[phase];
  const total = PRE.length + 1 + (phase === "waiting" ? 0 : 2);
  const done = phase === "waiting" ? PRE.length : total;

  return (
    <section
      id="governed"
      className="section gov"
      data-testid="governed"
      aria-labelledby="gov-h"
      data-phase={phase}
    >
      <div className="container container-narrow">
        <Reveal className="gov-head">
          <span className="eyebrow eyebrow--gold">
            <span className="dot" /> The human gate
          </span>
          <h2 id="gov-h" className="h-sub mt-6">
            A governed mission, start to finish.
          </h2>
          <p className="lead gov-lead">
            This is how a mission actually runs on the substrate: an objective, a reasoning step, a
            plan, staged workers — and then a stop. The gold stage is the point of the whole
            architecture.
          </p>
        </Reveal>

        <div className="cmd-window gov-window" data-testid="gov-window">
          <div className="cmd-bar">
            <span className="cmd-chrome" aria-hidden>
              <i /> <i /> <i />
            </span>
            <span className="cmd-title">nirmata · governed mission</span>
            <span
              className="gov-pill"
              data-testid="gov-state-pill"
              style={{ ["--pill" as string]: PILL[phase].hex }}
            >
              <span className="gov-pill-dot" />
              {PILL[phase].label}
            </span>
          </div>

          <div className="gov-body">
            <p className="gov-sim" data-testid="gov-sim">
              Simulated end to end. Every value below was written for this preview; approving or
              denying changes only what this page shows, and takes no action anywhere.
            </p>

            {PRE.map((s, i) => (
              <div
                key={s.id}
                className="gov-stage"
                data-on={i < revealed}
                data-testid={`gov-stage-${s.id}`}
                style={{ ["--edge" as string]: HEX[s.accent] }}
              >
                <div className="gov-stage-top">
                  <span className="gov-tag">
                    <span className="gov-tag-dot" />
                    {s.tag}
                  </span>
                  <span className="gov-stage-title">{s.title}</span>
                  <span className="gov-verb">{s.verb}</span>
                </div>
                <p className="gov-stage-line">{s.line}</p>
              </div>
            ))}

            {/* -------------------------------------------------- the approval gate */}
            <div
              className="gov-gate"
              data-state={phase}
              data-testid="gov-gate"
              aria-live="polite"
            >
              <div className="gov-stage-top">
                <span className="gov-tag gov-tag--gold">
                  <span className="gov-tag-dot" />
                  APPROVAL
                </span>
                <span className="gov-stage-title">Human authority</span>
                <span className="gov-verb">gate.hold</span>
              </div>
              <p className="gov-gate-line">
                Review the plan before anything runs. You choose whether these drafts are ever
                written — the substrate will not decide this for you.
              </p>

              {phase === "waiting" ? (
                <div className="gov-actions">
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => setPhase("approved")}
                    data-testid="gov-approve"
                  >
                    Approve &amp; execute
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => setPhase("denied")}
                    data-testid="gov-deny"
                  >
                    Deny
                  </button>
                  <span className="gov-actions-note">Simulated — nothing leaves this page.</span>
                </div>
              ) : (
                <div className="gov-actions">
                  <span className="gov-decided" data-testid="gov-decided">
                    {phase === "approved"
                      ? "Approved by you, in this preview."
                      : "Denied by you, in this preview."}
                  </span>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => setPhase("waiting")}
                    data-testid="gov-reset"
                  >
                    Reset the gate
                  </button>
                </div>
              )}
            </div>

            {stages.map((s) => (
              <div
                key={s.id}
                className="gov-stage"
                data-on
                data-testid={`gov-stage-${s.id}`}
                style={{ ["--edge" as string]: HEX[s.accent] }}
              >
                <div className="gov-stage-top">
                  <span className="gov-tag">
                    <span className="gov-tag-dot" />
                    {s.tag}
                  </span>
                  <span className="gov-stage-title">{s.title}</span>
                  <span className="gov-verb">{s.verb}</span>
                </div>
                <p className="gov-stage-line">{s.line}</p>
                {s.id === "evidence" && (
                  <span className="gov-seal" data-testid="gov-seal">
                    EVIDENCE SEAL · SIMULATED
                  </span>
                )}
              </div>
            ))}

            <div className="gov-foot">
              <span className="gov-progress" aria-hidden>
                <span style={{ width: `${(done / total) * 100}%` }} />
              </span>
              <span className="gov-count" data-testid="gov-count">
                {done} / {total} stages
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
