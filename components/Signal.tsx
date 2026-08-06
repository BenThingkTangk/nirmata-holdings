"use client";
import { SIGNAL, SIGNAL_ORDER, type SignalId } from "@/lib/portfolio";

/**
 * The semantic signal light.
 *
 * One 7px solid dot with a matching halo, used everywhere a state is shown:
 * the impact constellation, the ecosystem grid, venture cards, the proof ledger. A light
 * always encodes state — never decoration, never a glowing blob. The three
 * window-chrome dots in the command shells are a different, purely decorative
 * element and deliberately carry no product meaning.
 */
export function Signal({
  id,
  size = 7,
  pulse = false,
  className = "",
}: {
  id: SignalId;
  size?: number;
  pulse?: boolean;
  className?: string;
}) {
  const hex = SIGNAL[id].hex;
  return (
    <span
      className={`sig ${pulse ? "sig--pulse" : ""} ${className}`}
      style={{ ["--sig" as string]: hex, width: size, height: size }}
      data-signal={id}
      role="img"
      aria-label={SIGNAL[id].label}
    />
  );
}

/** A light plus its label, for inline use in cards and inspectors. */
export function SignalTag({ id, compact = false }: { id: SignalId; compact?: boolean }) {
  return (
    <span className="sig-tag" style={{ ["--sig" as string]: SIGNAL[id].hex }} data-signal-tag={id}>
      <Signal id={id} pulse={id === "public" || id === "governed"} />
      {compact ? SIGNAL[id].label.split(" ")[0] : SIGNAL[id].label}
    </span>
  );
}

/** The one honest legend, reused by orientation, the worlds and the proof ledger. */
export function SignalLegend({
  ids = SIGNAL_ORDER,
  testId = "signal-legend",
}: {
  ids?: SignalId[];
  testId?: string;
}) {
  return (
    <dl className="sig-legend" data-testid={testId}>
      {ids.map((id) => (
        <div key={id} className="sig-legend-row" style={{ ["--sig" as string]: SIGNAL[id].hex }}>
          <dt>
            <Signal id={id} />
            {SIGNAL[id].label}
          </dt>
          <dd>{SIGNAL[id].meaning}</dd>
        </div>
      ))}
    </dl>
  );
}
