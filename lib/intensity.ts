/**
 * Ambient intensity — Calm / Live / Surge.
 *
 * This used to be a global, page-wide floating control. It is now *local to the
 * ATOM VR room*, which is the only surface where ambient cadence is part of the
 * product story. There is no global state, no document attribute, no custom
 * event and no floating pill: the component owns its own useState.
 *
 * Intensity changes visual cadence and density only. It never hides content,
 * never changes a number and never changes a status.
 */

export type Intensity = "calm" | "live" | "surge";

export const INTENSITIES: { id: Intensity; label: string; note: string }[] = [
  { id: "calm", label: "Calm", note: "Minimal motion. Everything still readable and complete." },
  { id: "live", label: "Live", note: "Default cadence \u2014 signals move, nothing shouts." },
  { id: "surge", label: "Surge", note: "Denser particles and brighter glow. Same facts." },
];

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Density / glow multiplier for a locally chosen intensity. */
export function motionFactor(i: Intensity = "live"): number {
  if (prefersReducedMotion()) return 0;
  return i === "calm" ? 0.45 : i === "surge" ? 1.6 : 1;
}
