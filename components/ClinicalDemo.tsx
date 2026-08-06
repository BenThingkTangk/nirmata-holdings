"use client";
import { useMemo, useState } from "react";

/**
 * ATOM Clinical Innovation Engine — miniature governed research demo.
 *
 * Deliberately synthetic. There is no patient, no case, no identifier and no
 * clinical content: the demo shows the *architecture* of the workspace —
 * facts separated from hypotheses, graded evidence, provenance tags, a
 * prior→posterior movement that only responds to sourced facts, a
 * falsification criterion per hypothesis, role-aware framing, and an audit
 * handoff that a human must initiate. Guardrails are never dismissible.
 */

type Grade = "established" | "supported" | "reported" | "unverified";

const GRADE_LABEL: Record<Grade, string> = {
  established: "Established",
  supported: "Supported",
  reported: "Reported",
  unverified: "Unverified",
};

type Fact = {
  id: string;
  text: string;
  grade: Grade;
  provenance: string;
  /** Weight applied to the posterior. Unverified facts carry none, by design. */
  weight: number;
  supports: string[];
};

const FACTS: Fact[] = [
  {
    id: "f1",
    text: "Published society guidance defines a normal range for the measure under review.",
    grade: "established",
    provenance: "Society guidance \u00b7 citation attached",
    weight: 0.14,
    supports: ["h1", "h2"],
  },
  {
    id: "f2",
    text: "The same guidance documents a substantial false-positive rate for a single reading.",
    grade: "established",
    provenance: "Society guidance \u00b7 citation attached",
    weight: 0.16,
    supports: ["h2"],
  },
  {
    id: "f3",
    text: "One revision cohort found the distal measurement site the most accurate of those compared.",
    grade: "supported",
    provenance: "Peer-reviewed cohort \u00b7 single study",
    weight: 0.1,
    supports: ["h1"],
  },
  {
    id: "f4",
    text: "The de-identified report field lists the measure outside the published range, with a prior reading inside it.",
    grade: "reported",
    provenance: "Report field \u00b7 synthetic example",
    weight: 0.18,
    supports: ["h1", "h3"],
  },
  {
    id: "f5",
    text: "Two earlier values were recalled from memory rather than read from a report.",
    grade: "unverified",
    provenance: "Recalled \u00b7 no source document",
    weight: 0,
    supports: ["h3"],
  },
];

type Hypothesis = {
  id: string;
  title: string;
  prior: number;
  falsifier: string;
  next: string;
};

const HYPOTHESES: Hypothesis[] = [
  {
    id: "h1",
    title: "Mechanical explanation \u2014 the measured pathway itself has changed.",
    prior: 0.3,
    falsifier:
      "Falsified if a repeat measurement at the same site returns inside the published range under identical conditions.",
    next: "Next information: a repeat measurement, same site, same protocol.",
  },
  {
    id: "h2",
    title: "Measurement artefact \u2014 the reading is a false positive of the method.",
    prior: 0.25,
    falsifier:
      "Falsified if two independent methods agree with the out-of-range reading.",
    next: "Next information: a second, methodologically independent measurement.",
  },
  {
    id: "h3",
    title: "Background drift \u2014 the underlying condition, not the pathway, moved.",
    prior: 0.2,
    falsifier:
      "Falsified if longitudinal sourced values show no drift across the same interval.",
    next: "Next information: sourced longitudinal values, provenance-tagged.",
  },
];

const ROLES = [
  {
    id: "clinician",
    label: "Clinician",
    framing:
      "This workspace produces no recommendation, no dose and no diagnosis. It organises what is sourced so your team can decide.",
  },
  {
    id: "researcher",
    label: "Researcher",
    framing:
      "Hypotheses are ranked by fit to admitted evidence only, and each one carries the observation that would kill it.",
  },
  {
    id: "auditor",
    label: "Auditor",
    framing:
      "Every admitted fact carries a provenance tag and an evidence grade. Unverified provenance cannot move a posterior.",
  },
  {
    id: "system",
    label: "System",
    framing:
      "The ledger is append-only in intent: facts enter graded, hypotheses stay separate, and handoff requires a human.",
  },
] as const;

type RoleId = (typeof ROLES)[number]["id"];

const AUDIT_STEPS = [
  "Fact admitted",
  "Provenance tagged",
  "Hypothesis re-ranked",
  "Falsifier attached",
  "Human review requested",
];

export function ClinicalDemo() {
  const [role, setRole] = useState<RoleId>("clinician");
  const [admitted, setAdmitted] = useState<string[]>(["f1"]);
  const [review, setReview] = useState(false);

  const posteriors = useMemo(() => {
    const out: Record<string, number> = {};
    for (const h of HYPOTHESES) {
      const add = FACTS.filter((f) => admitted.includes(f.id) && f.supports.includes(h.id)).reduce(
        (n, f) => n + f.weight,
        0
      );
      out[h.id] = Math.min(0.88, h.prior + add);
    }
    return out;
  }, [admitted]);

  const ranked = useMemo(
    () => [...HYPOTHESES].sort((a, b) => posteriors[b.id] - posteriors[a.id]),
    [posteriors]
  );

  const unverifiedAdmitted = admitted.some(
    (id) => FACTS.find((f) => f.id === id)?.grade === "unverified"
  );

  const auditReached = review ? 5 : admitted.length > 0 ? 4 : 1;

  const toggle = (id: string) =>
    setAdmitted((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));

  return (
    <div className="ce-demo" data-testid="ce-demo">
      {/* research-only status rail */}
      <div className="ce-rail" data-testid="ce-rail">
        <span className="ce-rail-tag">Research ideation only</span>
        <span className="ce-rail-sep" aria-hidden />
        <span className="ce-rail-item">Evidence precedes hypothesis</span>
        <span className="ce-rail-sep" aria-hidden />
        <span className="ce-rail-item">Clinical decisions stay with the care team</span>
        <span className="ce-rail-sep" aria-hidden />
        <span className="ce-rail-item">Human review required</span>
      </div>

      <div className="ce-head">
        <div>
          <div className="font-mono text-[10.5px] font-bold uppercase tracking-[0.18em] text-azure">
            MISSION JOEL // ATOM
          </div>
          <h4 className="mt-1 font-display text-xl text-ink-text">Clinical Innovation Engine</h4>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
            Illustrative &middot; synthetic example &middot; no patient data
          </p>
        </div>
        <div className="ce-lock" data-testid="ce-target-lock">
          <span className="ce-lock-label">Target lock</span>
          <span className="ce-lock-value">TARGET CONFIRMED IN PATIENT: NO</span>
        </div>
      </div>

      {/* role selector */}
      <div className="ce-roles" role="group" aria-label="View this workspace as">
        {ROLES.map((r) => (
          <button
            key={r.id}
            type="button"
            className="ce-role"
            aria-pressed={role === r.id}
            onClick={() => setRole(r.id)}
            data-testid={`ce-role-${r.id}`}
          >
            {r.label}
          </button>
        ))}
      </div>
      <p className="ce-framing" role="status" aria-live="polite" data-testid="ce-framing">
        {ROLES.find((r) => r.id === role)!.framing}
      </p>

      <div className="ce-body">
        {/* facts */}
        <section className="ce-col" aria-labelledby="ce-facts-h">
          <h5 id="ce-facts-h" className="ce-col-h">
            Facts <span className="ce-col-sub">graded &middot; provenance-tagged</span>
          </h5>
          <ul className="ce-facts" data-testid="ce-facts">
            {FACTS.map((f) => {
              const on = admitted.includes(f.id);
              return (
                <li key={f.id} className="ce-fact" data-state={on ? "on" : "off"}>
                  <button
                    type="button"
                    className="ce-fact-btn"
                    aria-pressed={on}
                    onClick={() => toggle(f.id)}
                    data-testid={`ce-fact-${f.id}`}
                  >
                    <span className={`ce-grade ce-grade--${f.grade}`}>{GRADE_LABEL[f.grade]}</span>
                    <span className="ce-fact-text">{f.text}</span>
                    <span className="ce-prov">{f.provenance}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {unverifiedAdmitted && (
            <p className="ce-warn" role="status" data-testid="ce-unverified-warning">
              Unverified provenance admitted. It is visible in the ledger, but it carries no weight
              in any posterior.
            </p>
          )}
        </section>

        {/* hypotheses */}
        <section className="ce-col" aria-labelledby="ce-hyp-h">
          <h5 id="ce-hyp-h" className="ce-col-h">
            Hypotheses <span className="ce-col-sub">ranked by fit &middot; never a diagnosis</span>
          </h5>
          <ul className="ce-hyps" data-testid="ce-hypotheses">
            {ranked.map((h, i) => {
              const post = posteriors[h.id];
              return (
                <li key={h.id} className="ce-hyp" data-testid={`ce-hyp-${h.id}`}>
                  <div className="ce-hyp-top">
                    <span className="ce-rank">{String(i + 1).padStart(2, "0")}</span>
                    <span className="ce-hyp-title">{h.title}</span>
                  </div>

                  <div className="ce-bayes" data-testid={`ce-bayes-${h.id}`}>
                    <span className="ce-bayes-label">prior</span>
                    <span className="ce-bayes-track" aria-hidden>
                      <span className="ce-bayes-prior" style={{ width: `${h.prior * 100}%` }} />
                      <span
                        className="ce-bayes-post"
                        style={{ width: `${post * 100}%` }}
                        data-testid={`ce-posterior-${h.id}`}
                      />
                    </span>
                    <span className="ce-bayes-val">
                      {h.prior.toFixed(2)} <span aria-hidden>&rarr;</span> {post.toFixed(2)}
                    </span>
                  </div>

                  <p className="ce-falsify" data-testid={`ce-falsify-${h.id}`}>
                    {h.falsifier}
                  </p>
                  {role === "researcher" && <p className="ce-next">{h.next}</p>}
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* provenance / audit handoff */}
      <div className="ce-audit" data-testid="ce-audit">
        <div className="mlabel">Provenance &amp; audit handoff</div>
        <ol className="ce-chain">
          {AUDIT_STEPS.map((s, i) => (
            <li
              key={s}
              className="ce-chain-step"
              data-state={i + 1 < auditReached ? "done" : i + 1 === auditReached ? "active" : "idle"}
              data-testid={`ce-chain-${i + 1}`}
            >
              <span className="ce-chain-dot" aria-hidden />
              <span className="ce-chain-label">{s}</span>
            </li>
          ))}
        </ol>
        <div className="ce-audit-foot">
          <button
            type="button"
            className="ce-review"
            onClick={() => setReview(true)}
            aria-pressed={review}
            data-testid="ce-review"
          >
            {review ? "Handoff prepared" : "Request human review"}
          </button>
          <p className="ce-audit-note" role="status" aria-live="polite" data-testid="ce-audit-note">
            {review
              ? "Handoff prepared for a named human reviewer. Nothing advances further inside this workspace \u2014 and nothing here is clinical advice."
              : "No output leaves this workspace without a human requesting it. The workspace never closes the loop itself."}
          </p>
        </div>
      </div>
    </div>
  );
}
