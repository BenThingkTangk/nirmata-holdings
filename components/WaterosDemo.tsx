"use client";
import { useMemo, useState } from "react";

/**
 * WaterOS — bounded water-resilience twin.
 *
 * Three transparent sliders, an instant recompute, and every assumption on
 * screen. The arithmetic is a deliberately simple, fully disclosed balance:
 * supply against demand against efficiency. It is an illustration of the
 * Sense -> Model -> Recommend -> Prove loop, not a hydrological model and not a
 * forecast.
 *
 * Ownership is stated in the panel itself: WaterOS is a product of
 * Electro-Aeration Inc., powered by MAGWATER. It is a connected ecosystem
 * innovation, not a Nirmata Holdings subsidiary.
 */

const DEFAULTS = { precip: 100, demand: 100, efficiency: 60 };

const CLAIM_PROTOCOL = [
  ["Verified", "Measured and independently checkable."],
  ["Forecast", "Model output with its horizon and error stated."],
  ["Company", "A vendor statement, attributed to the vendor."],
  ["Pilot", "Observed in a bounded deployment."],
  ["Proposed", "An intention with no result yet."],
  ["Contested", "Sources disagree, and the disagreement is shown."],
];

export function WaterosDemo() {
  const [v, setV] = useState(DEFAULTS);

  const model = useMemo(() => {
    // Fully disclosed toy balance, in arbitrary "index" units.
    const supply = 100 * (v.precip / 100);
    const storageGain = 22 * (v.efficiency / 100);
    const demand = 96 * (v.demand / 100) * (1 - 0.18 * (v.efficiency / 100));
    const balance = supply + storageGain - demand;
    const index = Math.max(0, Math.min(100, Math.round(50 + balance * 1.15)));
    const buffer = Math.max(0, Math.round(((supply + storageGain) / Math.max(1, demand)) * 6 * 10) / 10);
    const state =
      index >= 70 ? "Resilient" : index >= 52 ? "Adequate" : index >= 36 ? "Stressed" : "Critical";
    const light =
      index >= 70 ? "public" : index >= 52 ? "governed" : index >= 36 ? "opportunity" : "guardrail";
    const move =
      v.efficiency < 45
        ? "Recommend: raise treatment and reuse efficiency before adding supply."
        : v.demand > 115
        ? "Recommend: shave peak demand before committing new capital."
        : v.precip < 80
        ? "Recommend: extend storage buffer while the supply assumption is low."
        : "Recommend: hold the plan and keep proving the assumptions.";
    return { supply, storageGain, demand, balance, index, buffer, state, light, move };
  }, [v]);

  const Slider = ({
    id,
    label,
    unit,
    min,
    max,
    value,
    onChange,
    note,
  }: {
    id: keyof typeof DEFAULTS;
    label: string;
    unit: string;
    min: number;
    max: number;
    value: number;
    onChange: (n: number) => void;
    note: string;
  }) => (
    <div className="wos-slider">
      <label htmlFor={`wos-${id}`}>
        <span>{label}</span>
        <b data-testid={`water-value-${id}`}>
          {value}
          {unit}
        </b>
      </label>
      <input
        id={`wos-${id}`}
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        data-testid={`water-slider-${id}`}
      />
      <p>{note}</p>
    </div>
  );

  return (
    <div className="wos" data-testid="water-demo">
      <div className="cmd-bar cmd-bar--wos">
        <span className="cmd-chrome" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className="cmd-title">WATEROS &middot; SITUATION ROOM</span>
        <span className="cmd-status cmd-status--wos">
          <span className="sig sig--pulse" style={{ ["--sig" as string]: "#74c0fc" }} /> BOUNDED TWIN
        </span>
      </div>

      <p className="wos-rail" data-testid="water-rail">
        Illustrative twin, not a forecast. The arithmetic below is a disclosed toy balance running
        in your browser &mdash; no hydrological model, no site data, no prediction.
      </p>

      <p className="wos-ownership" data-testid="water-ownership">
        WaterOS is a product of <b>Electro-Aeration Inc., powered by MAGWATER</b>. It is a connected
        ecosystem innovation &mdash; not a Nirmata Holdings subsidiary, and Nirmata claims no
        ownership of it.
      </p>

      <div className="wos-body">
        <div className="wos-controls">
          <div className="mlabel">Sense &rarr; Model</div>
          <Slider
            id="precip"
            label="Precipitation assumption"
            unit="%"
            min={40}
            max={140}
            value={v.precip}
            onChange={(n) => setV((p) => ({ ...p, precip: n }))}
            note="Share of the assumed long-run supply arriving in the modelled window."
          />
          <Slider
            id="demand"
            label="Demand load"
            unit="%"
            min={60}
            max={150}
            value={v.demand}
            onChange={(n) => setV((p) => ({ ...p, demand: n }))}
            note="Withdrawal pressure across all uses, relative to the assumed baseline."
          />
          <Slider
            id="efficiency"
            label="Efficiency & storage"
            unit="%"
            min={10}
            max={95}
            value={v.efficiency}
            onChange={(n) => setV((p) => ({ ...p, efficiency: n }))}
            note="Treatment, reuse and storage headroom. Reduces demand and adds buffer."
          />
          <button
            type="button"
            className="btn btn--ghost wos-reset"
            onClick={() => setV(DEFAULTS)}
            data-testid="water-reset"
          >
            Reset assumptions
          </button>
        </div>

        <div className="wos-readout" aria-live="polite">
          <div className="mlabel">Recommend &rarr; Prove</div>
          <div className="wos-index" data-state={model.state}>
            <span className="wos-index-n" data-testid="water-index">
              {model.index}
            </span>
            <span className="wos-index-l">
              Resilience index &middot;{" "}
              <b data-testid="water-state">{model.state}</b>
            </span>
            <span className="sig sig--pulse" style={{ ["--sig" as string]: model.light === "public" ? "#00f0df" : model.light === "governed" ? "#74c0fc" : model.light === "opportunity" ? "#f5c842" : "#ff5f56" }} />
          </div>

          <dl className="wos-figures">
            <div>
              <dt>Buffer</dt>
              <dd data-testid="water-buffer">{model.buffer} index-months</dd>
            </div>
            <div>
              <dt>Supply + storage</dt>
              <dd>{Math.round(model.supply + model.storageGain)}</dd>
            </div>
            <div>
              <dt>Demand after efficiency</dt>
              <dd>{Math.round(model.demand)}</dd>
            </div>
            <div>
              <dt>Balance</dt>
              <dd>{model.balance >= 0 ? "+" : ""}{Math.round(model.balance)}</dd>
            </div>
          </dl>

          <p className="wos-move" data-testid="water-move">
            {model.move}
          </p>

          <div className="wos-assume" data-testid="water-assumptions">
            <div className="mlabel">Assumptions &amp; provenance</div>
            <ul>
              <li>Units are arbitrary index points, not volumes.</li>
              <li>
                supply = 100 &times; precipitation%; storage gain = 22 &times; efficiency%; demand =
                96 &times; demand% &times; (1 &minus; 0.18 &times; efficiency%).
              </li>
              <li>index = 50 + 1.15 &times; (supply + storage &minus; demand), clamped 0&ndash;100.</li>
              <li>Provenance: written for this preview by Nirmata. No external source is cited.</li>
              <li>Nothing is stored, sent or logged. Reload and it is gone.</li>
            </ul>
          </div>
        </div>

        <div className="wos-protocol">
          <div className="mlabel">WaterOS&rsquo;s own claim protocol</div>
          <p className="wos-protocol-note" data-testid="water-protocol-note">
            WaterOS labels each claim inside its own product with one of these. Explained here for
            transparency &mdash; nothing on this page is asserted under them.
          </p>
          <dl>
            {CLAIM_PROTOCOL.map(([k, d]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
