"use client";
import { useEffect, useRef, useState } from "react";
import { useScroll } from "framer-motion";
import { WingedN } from "./WingedMark";

/**
 * The signature, once more.
 *
 * A short section transition that rebuilds the winged N as it passes through the
 * viewport, so the proprietary construction recurs instead of being a one-off in
 * the opening film. Same geometry, same stroke order, different tempo: this one
 * completes in roughly half a screen of scroll and holds.
 *
 * Under reduced motion the mark is simply rendered fully formed.
 */
export function MarkTransition({
  kicker = "One collective mission",
  line = "Independent companies. One substrate. One covenant.",
}: {
  kicker?: string;
  line?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [build, setBuild] = useState(0);
  const [reduced, setReduced] = useState(false);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.9", "center 0.45"],
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reduced) {
      setBuild(1);
      return;
    }
    const unsub = scrollYProgress.on("change", (v) => setBuild(Math.max(0, Math.min(1, v))));
    return () => unsub();
  }, [scrollYProgress, reduced]);

  return (
    <div className="mark-transition" ref={ref} data-testid="mark-transition">
      <div className="container container-narrow mark-transition-inner">
        <WingedN
          build={reduced ? 1 : build}
          glow={0.3 + build * 0.4}
          size={150}
          testId="transition-mark"
          title="Nirmata"
        />
        <div>
          <span className="mlabel">{kicker}</span>
          <p className="mark-transition-line">{line}</p>
        </div>
      </div>
    </div>
  );
}
