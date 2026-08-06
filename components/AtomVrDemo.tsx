"use client";
import { useEffect, useRef, useState } from "react";
import { AtomMark } from "./marks";
import { INTENSITIES, type Intensity } from "@/lib/intensity";

/**
 * ATOM VR War Room — a spatial command surface that runs in a normal browser.
 *
 * No WebXR session is started and no headset is required: the room is CSS 3D,
 * headset-safe (dark field, low-contrast motion, slow drift), and every value
 * inside it is labelled mock telemetry. The ambient control changes cadence and
 * density only — it never changes a number and never changes a status.
 */

const MODULES = [
  {
    id: "pipeline",
    name: "Spatial Pipeline",
    line: "The pipeline as a room: stages have depth, thin spots are visible from across the floor.",
    telemetry: [
      ["Stages in view", "6"],
      ["Panels rendered", "24"],
      ["Guardrail holds", "2"],
    ],
  },
  {
    id: "atlas",
    name: "Prospect Atlas",
    line: "Accounts arranged as a walkable field. Proximity encodes fit, not geography.",
    telemetry: [
      ["Clusters", "5"],
      ["Fit bands", "3"],
      ["Unqualified held back", "yes"],
    ],
  },
  {
    id: "dojo",
    name: "Objection Dojo",
    line: "Rehearsal against the objection you actually keep losing to, at conversation speed.",
    telemetry: [
      ["Drill lanes", "4"],
      ["Reps per lane", "8"],
      ["Scored by", "human coach"],
    ],
  },
  {
    id: "ghost",
    name: "Live Call Ghost",
    line: "A quiet in-call surface: the next move at the edge of vision, never in the customer's ear.",
    telemetry: [
      ["Surface latency band", "conversational"],
      ["Rep override", "always available"],
      ["Auto-speak", "off"],
    ],
  },
  {
    id: "boardroom",
    name: "Boardroom Demo Mode",
    line: "The room, projected for people who are not wearing anything on their heads.",
    telemetry: [
      ["Presenter view", "flat mirror"],
      ["Audience controls", "read-only"],
      ["Recording", "off"],
    ],
  },
  {
    id: "training",
    name: "MR Training Surfaces",
    line: "Mixed-reality drills that put the whole team in the same room from three time zones.",
    telemetry: [
      ["Seats", "6"],
      ["Shared objects", "12"],
      ["Session log", "human-reviewed"],
    ],
  },
];

export function AtomVrDemo() {
  const [open, setOpen] = useState<string | null>(null);
  const [intensity, setLocal] = useState<Intensity>("live");
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      lastTrigger.current?.focus();
    };
  }, [open]);

  const mod = MODULES.find((m) => m.id === open);

  return (
    <div className="vr" data-testid="vr-demo" data-intensity-local={intensity}>
      <div className="cmd-bar cmd-bar--vr">
        <span className="cmd-chrome" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className="cmd-title">ATOM VR &middot; WAR ROOM</span>
        <span className="cmd-status cmd-status--vr">
          <span className="sig sig--pulse" style={{ ["--sig" as string]: "#c084fc" }} /> SPATIAL
          PREVIEW &middot; NO HEADSET
        </span>
      </div>

      <p className="vr-rail" data-testid="vr-rail">
        Mock telemetry throughout &mdash; every value in this room is synthetic and labelled. The
        ambient control below changes visual cadence and density only: it never changes a number, a
        status or a guardrail.
      </p>

      {/* the room */}
      <div className="vr-room" aria-hidden>
        <div className="vr-floor" />
        <div className="vr-core">
          <AtomMark size={64} accent="iris" title="ATOM" />
        </div>
        {MODULES.map((m, i) => (
          <span
            key={m.id}
            className="vr-orbit-panel"
            style={{
              ["--i" as string]: i,
              ["--n" as string]: MODULES.length,
            }}
          >
            {m.name}
          </span>
        ))}
        <span className="vr-grid" />
      </div>

      <div className="vr-ambient" role="group" aria-label="Ambient intensity">
        <span className="mlabel">Ambient intensity</span>
        {INTENSITIES.map((i) => (
          <button
            key={i.id}
            type="button"
            className="vr-amb"
            aria-pressed={intensity === i.id}
            onClick={() => setLocal(i.id)}
            data-testid={`vr-intensity-${i.id}`}
          >
            {i.label}
          </button>
        ))}
        <span className="vr-amb-note" data-testid="vr-intensity-note">
          {INTENSITIES.find((i) => i.id === intensity)?.note}
        </span>
      </div>

      <ul className="vr-modules" data-testid="vr-modules">
        {MODULES.map((m) => (
          <li key={m.id}>
            <button
              type="button"
              className="vr-module"
              onClick={(e) => {
                lastTrigger.current = e.currentTarget;
                setOpen(m.id);
              }}
              data-testid={`vr-module-${m.id}`}
              aria-haspopup="dialog"
            >
              <span className="vr-module-name">{m.name}</span>
              <span className="vr-module-line">{m.line}</span>
              <span className="vr-module-go" aria-hidden>
                Open preview &rarr;
              </span>
            </button>
          </li>
        ))}
      </ul>

      {mod && (
        <div className="vr-modal-scrim" onClick={() => setOpen(null)}>
          <div
            className="vr-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vr-modal-h"
            data-testid="vr-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="vr-modal-head">
              <div>
                <div className="mlabel">Spatial module preview</div>
                <h4 id="vr-modal-h">{mod.name}</h4>
              </div>
              <button
                ref={closeRef}
                type="button"
                className="vr-modal-close"
                onClick={() => setOpen(null)}
                data-testid="vr-modal-close"
                aria-label="Close preview"
              >
                &times;
              </button>
            </div>
            <p className="vr-modal-line">{mod.line}</p>
            <p className="vr-modal-label" data-testid="vr-modal-telemetry-label">
              Mock telemetry &mdash; synthetic values, written for this preview. Nothing is measured,
              connected or recorded.
            </p>
            <dl className="vr-modal-tel" data-testid="vr-modal-telemetry">
              {mod.telemetry.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
