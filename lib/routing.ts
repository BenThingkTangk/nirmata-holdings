/**
 * Cross-section routing without a global store.
 *
 * The Atlas and the Guided Path both need to open a venture that lives inside
 * the Portfolio section. Rather than lifting Portfolio state into a provider
 * (and re-rendering the whole page), they dispatch a DOM CustomEvent that the
 * Portfolio listens for. Deterministic, framework-agnostic, SSR-safe.
 */
export const OPEN_VENTURE = "nirmata:open-venture";

export type OpenVentureDetail = {
  id: string;
  /** Which part of the venture the visitor asked for. */
  intent?: "world" | "demo" | "proof";
};

export function openVenture(id: string, intent: OpenVentureDetail["intent"] = "world") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<OpenVentureDetail>(OPEN_VENTURE, { detail: { id, intent } })
  );
}

/** Smooth scroll that respects reduced-motion and never hijacks the scroller. */
export function scrollToId(id: string, block: ScrollLogicalPosition = "start") {
  if (typeof document === "undefined") return;
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block });
}
