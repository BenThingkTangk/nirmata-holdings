"use client";
import { useState } from "react";
import { KIND_LABEL, KIND_ORDER, VENTURES, signalOf, type Kind } from "@/lib/portfolio";
import { openVenture, scrollToId } from "@/lib/routing";
import { ACCENT_HEX } from "./marks";
import { Signal } from "./Signal";
import { Reveal } from "./Reveal";

/**
 * Chapter B — "The ecosystem".
 *
 * Fourteen entries is more than anyone scans in one viewport, so the chapter
 * shows six by default and reveals the rest on request. Filtering by kind is the
 * other route in. Cards have a real minimum size and real padding: this replaces
 * the dense tile wall that made the previous build feel smooshed.
 *
 * The taxonomy *definitions* deliberately live in the next chapter. Here the
 * kind is only a label on a card.
 */

const FIRST_RUN = 6;

export function EcosystemChapter() {
  const [kind, setKind] = useState<Kind | "all">("all");
  const [all, setAll] = useState(false);

  const byKind = (k: Kind) => VENTURES.filter((v) => v.kind === k);
  const pool = kind === "all" ? VENTURES : byKind(kind);
  const shown = all || kind !== "all" ? pool : pool.slice(0, FIRST_RUN);
  const hidden = pool.length - shown.length;

  return (
    <section
      id="ecosystem"
      className="section eco"
      data-testid="ecosystem"
      aria-labelledby="eco-h"
    >
      <div className="container">
        <Reveal className="eco-head">
          <span className="eyebrow eyebrow--iris">
            <span className="dot" /> The ecosystem
          </span>
          <h2 id="eco-h" className="h-section mt-7">
            Fourteen entries. One covenant.
          </h2>
          <p className="lead eco-lead">
            Companies, platforms, applications and connected innovations — each accountable to a
            human problem rather than a category. Filter by what kind of thing it is, or open a
            world and read the whole dossier.
          </p>
        </Reveal>

        <div className="eco-filters" role="group" aria-label="Filter the ecosystem by kind">
          <button
            type="button"
            className="eco-chip"
            aria-pressed={kind === "all"}
            onClick={() => {
              setKind("all");
              setAll(false);
            }}
            data-testid="eco-kind-all"
          >
            Everything <span className="eco-chip-n">{VENTURES.length}</span>
          </button>
          {KIND_ORDER.map((k) => (
            <button
              key={k}
              type="button"
              className="eco-chip"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              data-testid={`eco-kind-${k}`}
            >
              {KIND_LABEL[k]} <span className="eco-chip-n">{byKind(k).length}</span>
            </button>
          ))}
        </div>

        <ul className="eco-grid" data-testid="eco-entries">
          {shown.map((v) => (
            <li key={v.id}>
              <button
                type="button"
                className="eco-card"
                onClick={() => openVenture(v.id, "world")}
                data-testid={`eco-entry-${v.id}`}
                style={{ ["--chip" as string]: ACCENT_HEX[v.accent] }}
              >
                <span className="eco-card-top">
                  <Signal id={signalOf(v)} pulse />
                  <span className="eco-card-kind">{KIND_LABEL[v.kind]}</span>
                </span>
                <span className="eco-card-name">{v.name}</span>
                <span className="eco-card-line">{v.tagline}</span>
                {v.ownership && (
                  <span className="eco-card-own" data-testid={`eco-own-${v.id}`}>
                    {v.parent}
                  </span>
                )}
                <span className="eco-card-go" aria-hidden>
                  Enter world &rarr;
                </span>
              </button>
            </li>
          ))}
        </ul>

        {hidden > 0 && (
          <div className="eco-more">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setAll(true)}
              data-testid="eco-show-all"
            >
              Show the remaining {hidden}
            </button>
            <p className="eco-more-note">
              Six first, on purpose. The whole list is one click away.
            </p>
          </div>
        )}

        <Reveal className="eco-collective" delay={80}>
          <div className="eco-collective-inner" data-testid="eco-collective">
            <div className="mlabel">One collective mission</div>
            <p className="eco-collective-line">
              Independent companies, category-defining on their own terms. Shared intelligence,
              shared governance, one covenant — a commitment to human betterment that outranks any
              single venture&apos;s upside.
            </p>
            <p className="eco-collective-kicker">Brilliance has no passport.</p>
            <div className="eco-collective-actions">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => scrollToId("impact", "start")}
                data-testid="eco-to-impact"
              >
                Open the Impact Constellation
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => scrollToId("proof", "start")}
                data-testid="eco-to-proof"
              >
                See what you can verify
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
