"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { KIND_LABEL, VENTURES, signalOf } from "@/lib/portfolio";
import { MISSIONS } from "@/lib/missions";
import { openVenture, scrollToId } from "@/lib/routing";
import { Signal } from "./Signal";

/**
 * Command palette (Cmd/Ctrl + K).
 *
 * One keyboard route to every venture, mission, section and founder. Fully
 * deterministic string matching — no ranking model, no inference, nothing that
 * pretends to be smarter than a filter.
 *
 * There is no floating trigger. The palette opens from the keyboard shortcut or
 * from the one restrained action in the header, which dispatches PALETTE_EVENT.
 * Nothing from this component is ever painted over the page content.
 */
export const PALETTE_EVENT = "nirmata:palette";

export function openPalette() {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(PALETTE_EVENT));
}

type Item = {
  id: string;
  label: string;
  hint: string;
  run: () => void;
  signal?: ReturnType<typeof signalOf>;
};

const SECTIONS: { id: string; label: string }[] = [
  { id: "film", label: "The Nirmata Core sequence" },
  { id: "architecture", label: "The architecture — five layers" },
  { id: "ecosystem", label: "The ecosystem" },
  { id: "impact", label: "Impact Constellation" },
  { id: "governed", label: "The human gate — a governed mission" },
  { id: "portfolio", label: "Portfolio worlds" },
  { id: "guide", label: "Guided path" },
  { id: "proof", label: "Proof — evidence before spectacle" },
  { id: "substrate", label: "NirmataOS substrate" },
  { id: "covenant", label: "The Ethical AI Covenant" },
  { id: "founders", label: "Founders" },
  { id: "contact", label: "Request a briefing" },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const restoreRef = useRef<Element | null>(null);

  const items = useMemo<Item[]>(() => {
    const out: Item[] = [];
    for (const v of VENTURES) {
      out.push({
        id: `v-${v.id}`,
        label: v.name,
        hint: KIND_LABEL[v.kind],
        signal: signalOf(v),
        run: () => openVenture(v.id, "world"),
      });
    }
    for (const m of MISSIONS) {
      out.push({
        id: `m-${m.id}`,
        label: m.label,
        hint: "Mission opportunity area",
        run: () => {
          const chip = document.querySelector<HTMLButtonElement>(
            `[data-testid="impact-mission-${m.id}"]`
          );
          scrollToId("impact", "start");
          chip?.click();
        },
      });
    }
    for (const s of SECTIONS) {
      out.push({ id: `s-${s.id}`, label: s.label, hint: "Section", run: () => scrollToId(s.id, "start") });
    }
    return out;
  }, []);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return items.slice(0, 12);
    return items
      .filter((i) => (i.label + " " + i.hint).toLowerCase().includes(needle))
      .slice(0, 12);
  }, [items, q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        restoreRef.current = document.activeElement;
        setOpen((v) => !v);
        setQ("");
        setCursor(0);
      }
    };
    const onAsk = () => {
      restoreRef.current = document.activeElement;
      setOpen(true);
      setQ("");
      setCursor(0);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(PALETTE_EVENT, onAsk);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(PALETTE_EVENT, onAsk);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        (restoreRef.current as HTMLElement | null)?.focus?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const run = (i: Item) => {
    setOpen(false);
    i.run();
  };

  return (
    <>
      {open && (
        <div className="cmdk-scrim" onClick={() => setOpen(false)} data-testid="cmdk-scrim">
          <div
            className="cmdk"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            data-testid="cmdk"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              ref={inputRef}
              className="cmdk-input"
              placeholder="Search ventures, missions, proof, founders…"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setCursor(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setCursor((c) => Math.min(filtered.length - 1, c + 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setCursor((c) => Math.max(0, c - 1));
                } else if (e.key === "Enter" && filtered[cursor]) {
                  e.preventDefault();
                  run(filtered[cursor]);
                }
              }}
              data-testid="cmdk-input"
              aria-label="Search"
            />
            <ul className="cmdk-list" data-testid="cmdk-list">
              {filtered.map((i, n) => (
                <li key={i.id}>
                  <button
                    type="button"
                    className="cmdk-item"
                    data-cursor={n === cursor}
                    onMouseEnter={() => setCursor(n)}
                    onClick={() => run(i)}
                    data-testid={`cmdk-item-${i.id}`}
                  >
                    {i.signal ? <Signal id={i.signal} /> : <span className="cmdk-dot" aria-hidden />}
                    <span className="cmdk-item-l">{i.label}</span>
                    <span className="cmdk-item-h">{i.hint}</span>
                  </button>
                </li>
              ))}
              {filtered.length === 0 && (
                <li className="cmdk-empty" data-testid="cmdk-empty">
                  Nothing matches that. Try a venture, a mission or a section.
                </li>
              )}
            </ul>
            <div className="cmdk-foot">
              <span>&uarr;&darr; move</span>
              <span>&crarr; open</span>
              <span>esc close</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
