"use client";
import { useState } from "react";
import { KIND_LABEL, KIND_MEANING, KIND_ORDER } from "@/lib/portfolio";
import { SignalLegend } from "./Signal";
import { Reveal } from "./Reveal";

/**
 * Chapter C — "How to read what you're seeing".
 *
 * The honest taxonomy and the status lights, deliberately separated from the
 * ecosystem grid and deliberately closed by default. A visitor who already
 * understands the difference between a platform and a portfolio company should
 * never have to scroll past a full-width definition wall to reach the work.
 */
export function ReadingLegend() {
  const [open, setOpen] = useState(false);

  return (
    <section id="reading" className="section read" data-testid="reading" aria-labelledby="read-h">
      <div className="container container-narrow">
        <Reveal className="read-head">
          <span className="eyebrow">
            <span className="dot" /> Orientation
          </span>
          <h2 id="read-h" className="h-sub mt-6">
            How to read what you&apos;re seeing.
          </h2>
          <p className="lead read-lead">
            Not everything here is the same kind of thing, and the difference is the honest part.
            Four categories, five status lights, no other vocabulary.
          </p>
        </Reveal>

        <button
          type="button"
          className="read-toggle"
          aria-expanded={open}
          aria-controls="read-panel"
          onClick={() => setOpen((v) => !v)}
          data-testid="read-toggle"
        >
          <span>{open ? "Hide the definitions" : "Read the definitions"}</span>
          <span className="read-toggle-icon" data-open={open} aria-hidden>
            ↓
          </span>
        </button>

        <div
          id="read-panel"
          className="read-panel"
          data-open={open}
          hidden={!open}
          data-testid="read-panel"
        >
          <dl className="read-tax" data-testid="read-tax">
            {KIND_ORDER.map((k) => (
              <div key={k} data-kind={k}>
                <dt>{KIND_LABEL[k]}</dt>
                <dd>{KIND_MEANING[k]}</dd>
              </div>
            ))}
          </dl>

          <div className="read-signals">
            <div className="mlabel">What the lights mean</div>
            <SignalLegend testId="read-signal-legend" />
            <p className="read-chrome-note" data-testid="eco-chrome-note">
              The red, amber and green dots on the command windows in this page are window chrome.
              They are decorative, and they never indicate the state of anything we build. The
              meaningful state is always the labelled pill beside them.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
