"use client";
import { useEffect, useRef, useState } from "react";
import { useScroll } from "framer-motion";
import { MARK_FRAME_BUILDS, WingedN } from "./WingedMark";

/**
 * The Nirmata Core film — the scroll-scrubbed six-beat sequence that runs
 * directly after the hero, before any explanation.
 *
 * Architecture:
 *  - One tall section, one pinned stage. Progress is read from native scroll
 *    (framer's `useScroll`), so the browser scroller is never taken over: no
 *    wheel handlers, no scrollTo, no hijack. Flicking past the film works.
 *  - Two layers draw the same mark. A <canvas> carries the field of particles
 *    (the atmosphere), and an SVG carries the *actual* winged-N construction
 *    (see WingedMark). The letterform is therefore unmistakable and identical to
 *    the one used in the impact constellation and the later transition.
 *  - Each beat has its own motion language, switched by phase:
 *      01 quantum drift      — slow brownian drift, no target
 *      02 magnetic convergence — particles snap onto the mark's own strokes
 *      03 path drawing       — a substrate column draws down through the core
 *      04 signal propagation — packets run outward along five venture lanes
 *      05 human pulse        — outcome nodes bloom in a steady heartbeat
 *      06 quiet reconvergence — everything returns to the mark and settles
 *  - Reduced motion / save-data: the pin, the canvas and the scrub are all
 *    dropped and replaced by six real still frames with the mark at six build
 *    states, ending fully formed. No content is lost.
 */

const STAGES = [
  { k: "field", kicker: "01 — Quantum field", line: "Before a system, there is only possibility.", motion: "Quantum drift" },
  { k: "mark", kicker: "02 — The mark forms", line: "Intelligence gathers into intention.", motion: "Magnetic convergence" },
  { k: "spine", kicker: "03 — NirmataOS", line: "One substrate — Brain, Spine, Worker — carries the signal.", motion: "Path drawing" },
  { k: "branch", kicker: "04 — The portfolio", line: "Signal branches into ventures across human domains.", motion: "Signal propagation" },
  { k: "outcome", kicker: "05 — Human outcomes", line: "Every branch ends at a person it was meant to help.", motion: "Human pulse" },
  { k: "thesis", kicker: "06 — The thesis", line: "Intelligence is only meaningful when it improves life.", motion: "Quiet reconvergence" },
] as const;

const ACCENTS = ["#00f0df", "#c084fc", "#74c0fc", "#f5c842", "#ff7b6b"];

type P = { hx: number; hy: number; sx: number; sy: number; a: number; lane: number; ph: number };

/** Mark build curve: the letterform is fully formed by the end of beat 02. */
function buildFor(p: number) {
  if (p <= 0.06) return 0;
  if (p >= 0.34) return 1;
  return (p - 0.06) / 0.28;
}

export function ScrollFilm() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stage, setStage] = useState(0);
  const [build, setBuild] = useState(0);
  const [glow, setGlow] = useState(0);
  const [skip, setSkip] = useState(false);
  const [mobile, setMobile] = useState(false);
  const progressRef = useRef(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const conn = (navigator as { connection?: { saveData?: boolean } }).connection;
    setSkip(reduce || Boolean(conn?.saveData));
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const unsub = scrollYProgress.on("change", (v) => {
      progressRef.current = v;
      setStage(Math.min(STAGES.length - 1, Math.floor(v * STAGES.length)));
      setBuild(buildFor(v));
      // Outcome beat blooms, thesis settles back down.
      const bloom = Math.max(0, Math.min(1, (v - 0.66) / 0.17));
      const calm = Math.max(0, Math.min(1, (v - 0.86) / 0.14));
      setGlow(bloom * (1 - calm * 0.55));
    });
    return () => unsub();
  }, [scrollYProgress]);

  /* ------------------------------------------------------- particle field */
  useEffect(() => {
    if (skip) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    let parts: P[] = [];
    let running = true;
    let t0 = performance.now();

    let seed = 20260806;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    /** Sample the real mark strokes so the field converges onto the letterform. */
    const markTargets = (count: number) => {
      const s = Math.min(w * 0.42, h * 0.66) / 250;
      const ox = w / 2 - 110 * s;
      const oy = h / 2 - 125 * s;
      // Straight-line approximation of the nine strokes, in draw order.
      const segs: [number, number, number, number][] = [
        [64, 122, 26, 100],
        [62, 104, 12, 76],
        [62, 86, 6, 47],
        [66, 212, 62, 84],
        [64, 90, 154, 208],
        [156, 212, 160, 84],
        [160, 86, 216, 47],
        [160, 104, 210, 76],
        [158, 122, 196, 100],
      ];
      const weights = [1, 1, 1.4, 2.4, 3, 2.4, 1.4, 1, 1];
      const total = weights.reduce((a, b) => a + b, 0);
      const pts: { x: number; y: number }[] = [];
      for (let i = 0; i < count; i++) {
        let r = rnd() * total;
        let k = 0;
        while (r > weights[k] && k < weights.length - 1) {
          r -= weights[k];
          k++;
        }
        const g = segs[k];
        const tt = rnd();
        const jx = (rnd() - 0.5) * 7;
        const jy = (rnd() - 0.5) * 7;
        pts.push({
          x: ox + (g[0] + (g[2] - g[0]) * tt) * s + jx,
          y: oy + (g[1] + (g[3] - g[1]) * tt) * s + jy,
        });
      }
      return pts;
    };

    const seedParts = () => {
      const count = w < 700 ? 210 : 520;
      parts = markTargets(count).map((tg, i) => ({
        hx: tg.x,
        hy: tg.y,
        sx: rnd() * w,
        sy: rnd() * h,
        a: i % ACCENTS.length,
        lane: i % 5,
        ph: rnd() * Math.PI * 2,
      }));
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedParts();
    };

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
    const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

    const draw = () => {
      if (!running) return;
      const p = progressRef.current;
      const time = (performance.now() - t0) / 1000;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const reach = Math.min(w, h);

      /* Phase windows, one per beat (each 1/6 of the scroll). */
      const drift = 1 - clamp01((p - 0.06) / 0.1); // 01
      const gather = easeOut(clamp01((p - 0.08) / 0.24)); // 02
      const column = clamp01((p - 0.34) / 0.16); // 03
      const branch = clamp01((p - 0.5) / 0.16); // 04
      const pulse = clamp01((p - 0.66) / 0.17); // 05
      const settle = easeOut(clamp01((p - 0.83) / 0.17)); // 06

      for (let i = 0; i < parts.length; i++) {
        const pt = parts[i];
        // 01 quantum drift — slow brownian wander around the seed point.
        const dx = Math.sin(time * 0.32 + pt.ph) * 22 * drift;
        const dy = Math.cos(time * 0.27 + pt.ph * 1.3) * 22 * drift;
        let x = lerp(pt.sx + dx, pt.hx, gather);
        let y = lerp(pt.sy + dy, pt.hy, gather);

        // 03 path drawing — a slice of the field draws the substrate column.
        if (column > 0 && pt.lane === 0) {
          const cyy = lerp(cy - reach * 0.2, cy + reach * 0.2, ((i * 37) % 100) / 100);
          const k = column * 0.75;
          x = lerp(x, cx, k);
          y = lerp(y, cyy, k);
        }

        // 04 signal propagation — packets travel outward along five lanes.
        if (branch > 0 && pt.lane !== 0) {
          const angle = (-0.62 + pt.lane * 0.31) * Math.PI;
          const travel = ((time * 0.5 + pt.ph / 6.3) % 1) * branch;
          const r = reach * 0.44 * travel;
          x = lerp(x, cx + Math.cos(angle) * r, branch * 0.62);
          y = lerp(y, cy + Math.sin(angle) * r * 0.62, branch * 0.62);
        }

        // 06 quiet reconvergence — everything comes home to the mark.
        if (settle > 0) {
          x = lerp(x, pt.hx, settle);
          y = lerp(y, pt.hy, settle);
        }

        // 05 human pulse — a steady heartbeat rather than a flicker.
        const beat = pulse > 0 ? (0.5 + 0.5 * Math.sin(time * 2.1 + pt.ph)) * pulse : 0;
        const alpha = Math.min(1, 0.14 + gather * 0.44 + beat * 0.42);
        const size = 0.9 + gather * 1.05 + beat * 1.5;

        ctx.beginPath();
        ctx.fillStyle = ACCENTS[pt.a];
        ctx.globalAlpha = alpha;
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 05 outcome nodes — five human points that bloom on the outcome beat.
      if (pulse > 0) {
        for (let k = 0; k < 5; k++) {
          const angle = (-0.62 + (k + 1) * 0.31) * Math.PI;
          /* Kept inside the field so the bloom never reaches the script column. */
          const r = reach * 0.36;
          const nx = cx + Math.cos(angle) * r;
          const ny = cy + Math.sin(angle) * r * 0.62;
          const beat = 0.5 + 0.5 * Math.sin(time * 1.7 + k);
          ctx.globalAlpha = pulse * (0.3 + beat * 0.45) * (1 - settle * 0.6);
          ctx.strokeStyle = ACCENTS[k];
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(nx, ny, 10 + beat * 12, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    const io = new IntersectionObserver(
      (e) => {
        running = e[0].isIntersecting;
        cancelAnimationFrame(raf);
        if (running) {
          t0 = performance.now();
          raf = requestAnimationFrame(draw);
        }
      },
      { threshold: 0 }
    );
    if (sectionRef.current) io.observe(sectionRef.current);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      io.disconnect();
    };
  }, [skip]);

  /* --------------------------------------------- reduced motion / save-data */
  if (skip) {
    return (
      <section
        id="film"
        ref={sectionRef}
        className="film film--static"
        data-testid="scroll-film"
        data-mode="static"
        aria-label="The Nirmata Core sequence"
      >
        <div className="container">
          <div className="film-static-head">
            <span className="eyebrow eyebrow--teal">
              <span className="dot" /> The Nirmata Core
            </span>
            <h2 className="h-section mt-6">The sequence, as six frames.</h2>
            <p className="lead film-static-lead">
              Motion is switched off, so the film is shown as six still frames. Nothing is
              missing: the mark is fully formed in the last frame, and every line of the
              sequence is here.
            </p>
          </div>
          <ol className="film-frames" data-testid="film-script">
            {STAGES.map((s, i) => (
              <li key={s.k} className="film-frame" data-testid={`film-stage-${s.k}`}>
                <div className="film-frame-art" aria-hidden>
                  <WingedN
                    build={MARK_FRAME_BUILDS[i]}
                    size={124}
                    testId={`film-frame-mark-${i + 1}`}
                    title=""
                  />
                </div>
                <div>
                  <div className="mlabel" style={{ color: ACCENTS[i % ACCENTS.length] }}>
                    {s.kicker}
                  </div>
                  <p className="film-frame-line">{s.line}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="film-note" data-testid="film-note">
            Motion reduced — the sequence is shown as still frames.
          </p>
        </div>
      </section>
    );
  }

  const active = STAGES[stage];

  return (
    <section
      id="film"
      ref={sectionRef}
      className="film"
      /* Shorter on phones so the film never becomes a scroll tax. */
      style={{ height: mobile ? "260vh" : "460vh" }}
      data-testid="scroll-film"
      data-mode="scrub"
      data-stage={active.k}
      aria-label="The Nirmata Core sequence"
    >
      <div className="film-stage">
        <canvas ref={canvasRef} className="film-canvas" aria-hidden />

        <div className="film-mark" aria-hidden>
          <WingedN
            build={build}
            glow={glow}
            size={mobile ? 210 : 320}
            testId="film-mark"
            title=""
          />
        </div>

        <div className="container film-copy">
          <ol className="film-beats" data-testid="film-script">
            {STAGES.map((s, i) => {
              const on = i === stage;
              return (
                <li
                  key={s.k}
                  className="film-beat"
                  data-on={on}
                  data-testid={`film-stage-${s.k}`}
                  aria-current={on ? "step" : undefined}
                >
                  <span className="film-beat-tick" style={{ background: ACCENTS[i % 5] }} />
                  <span className="film-beat-body">
                    <span className="film-beat-kicker">{s.kicker}</span>
                    <span className="film-beat-line">{s.line}</span>
                    {on && <span className="film-beat-motion">{s.motion}</span>}
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="film-note" data-testid="film-note">
            Scroll to run the sequence.
          </p>
        </div>
      </div>
    </section>
  );
}
