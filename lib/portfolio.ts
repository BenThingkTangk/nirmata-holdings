export type Accent = "teal" | "iris" | "coral" | "gold" | "azure";
export type Status = "live" | "active" | "dev";
export type DomainId =
  | "foundations"
  | "revenue"
  | "trust"
  | "health"
  | "agriculture"
  | "learning"
  | "creative"
  | "clinical"
  | "water"
  | "spatial";

export type Domain = {
  id: DomainId;
  label: string;
  blurb: string;
  accent: Accent;
};

export const DOMAINS: Domain[] = [
  {
    id: "foundations",
    label: "Foundations",
    blurb: "The shared substrate and the thinking that shapes every venture.",
    accent: "teal",
  },
  {
    id: "revenue",
    label: "Revenue & Growth",
    blurb: "Autonomous, human-governed digital workers built for measurable outcomes.",
    accent: "gold",
  },
  {
    id: "trust",
    label: "Trust & Security",
    blurb: "Post-quantum resilience and defensible evidence you can audit.",
    accent: "iris",
  },
  {
    id: "health",
    label: "Health & Performance",
    blurb: "Earlier physiological insight for a reactive healthcare world.",
    accent: "coral",
  },
  {
    id: "agriculture",
    label: "Agriculture & Land",
    blurb: "Regenerative soil, livestock and crop outcomes from natural intelligence.",
    accent: "azure",
  },
  {
    id: "learning",
    label: "Learning & Story",
    blurb: "Accessibility-first worlds that make ideas and literacy inclusive.",
    accent: "teal",
  },
  {
    id: "creative",
    label: "Creative Production",
    blurb: "Tools that give creators leverage without taking the authorship away.",
    accent: "teal",
  },
  {
    id: "clinical",
    label: "Clinical Research & Evidence",
    blurb: "Governed research workspaces where evidence precedes hypothesis.",
    accent: "azure",
  },
  {
    id: "water",
    label: "Water & Climate Resilience",
    blurb: "Water treated as an operating system: sense, model, recommend, prove.",
    accent: "azure",
  },
  {
    id: "spatial",
    label: "Spatial & Mixed Reality",
    blurb: "Command surfaces you stand inside rather than scroll through.",
    accent: "iris",
  },
];

/**
 * Taxonomy — what a thing *is* inside the ecosystem. This is deliberately
 * separate from proof tier (what exists today) and from ownership. It exists so
 * a first-time visitor can tell a company from a platform from an application
 * from a connected innovation we do not own.
 */
export type Kind = "company" | "platform" | "atom-app" | "ecosystem";

export const KIND_LABEL: Record<Kind, string> = {
  company: "Portfolio company",
  platform: "Nirmata platform",
  "atom-app": "ATOM application",
  ecosystem: "Ecosystem innovation",
};

export const KIND_MEANING: Record<Kind, string> = {
  company: "An operating company inside the holding company, with its own brand and market.",
  platform: "Nirmata-built infrastructure or an operating system other ventures stand on.",
  "atom-app": "An application of the shared ATOM intelligence layer, governed by the same covenant.",
  ecosystem:
    "A connected innovation with its own parent company and brand. Named here with its ownership stated, never claimed as a subsidiary.",
};

export const KIND_ORDER: Kind[] = ["company", "platform", "atom-app", "ecosystem"];

/**
 * Semantic signal lights — one shared vocabulary for every status dot on the
 * page (the impact constellation, the ecosystem grid, venture worlds, proof ledger). A light
 * always means state, never decoration.
 */
export type SignalId = "public" | "governed" | "intelligence" | "opportunity" | "guardrail";

export const SIGNAL: Record<SignalId, { label: string; meaning: string; hex: string }> = {
  public: {
    label: "Public experience",
    meaning: "Open to anyone today, outside this page, and verifiable by a stranger.",
    hex: "#00f0df",
  },
  governed: {
    label: "Governed system",
    meaning: "An active system operating under explicit guardrails and human review.",
    hex: "#74c0fc",
  },
  intelligence: {
    label: "ATOM intelligence",
    meaning: "An application of the shared ATOM intelligence layer.",
    hex: "#c084fc",
  },
  opportunity: {
    label: "Prototype or opportunity",
    meaning: "A prototype you can operate here, or an area we are building toward. No product claimed.",
    hex: "#f5c842",
  },
  guardrail: {
    label: "Guardrail state",
    meaning: "A stop, a blocked action, or a critical condition a human has to clear.",
    hex: "#ff5f56",
  },
};

export const SIGNAL_ORDER: SignalId[] = [
  "public",
  "governed",
  "intelligence",
  "opportunity",
  "guardrail",
];

/**
 * Proof tier — the transparent status language applied across the portfolio.
 * A tier says what kind of artifact exists today, nothing more. It never
 * implies customers, revenue, deployments or validated outcomes.
 */
export type Tier = "live-public" | "prototype" | "governed-research" | "mission";

export const TIER_LABEL: Record<Tier, string> = {
  "live-public": "Live public experience",
  prototype: "Interactive prototype",
  "governed-research": "Governed research workspace",
  mission: "Mission opportunity area",
};

export const TIER_MEANING: Record<Tier, string> = {
  "live-public":
    "Something a member of the public can open and use today, outside this page.",
  prototype:
    "An interactive demonstration you can operate here. Simulated inputs, deterministic logic, no live processing.",
  "governed-research":
    "A source-cited research workspace with explicit guardrails. Research ideation only — never diagnosis, dosing or treatment.",
  mission:
    "An opportunity area we are building toward. No shipped product is claimed.",
};

export const STATUS_LABEL: Record<Status, string> = {
  live: "Live",
  active: "Active",
  dev: "In development",
};

/** Visual "world" a venture opens into — a coherent environment + motion
 * signature. `scene` selects a deterministic mini-scene renderer; `label` is
 * always shown as an honesty tag ("concept simulation" / "illustrative"). */
export type WorldScene =
  | "earth"
  | "hydro"
  | "spatial"
  | "lattice"
  | "workflow"
  | "signal"
  | "compute"
  | "shield"
  | "soil"
  | "story"
  | "studio"
  | "ledger";

/** Which in-app miniature demo (if any) a venture opens. */
export type DemoId = "sessionbrain" | "clinical" | "agrios" | "wateros" | "atomvr";

export type World = {
  scene: WorldScene;
  environment: string;
  motion: string;
  label: string;
  /** A miniature, clearly-simulated demo that lives inside this world. */
  demo?: DemoId;
};

export type Venture = {
  id: string;
  name: string;
  parent?: string;
  /** What this entry *is* in the ecosystem. */
  kind: Kind;
  /** Stated ownership when the entry is not ours to claim. */
  ownership?: string;
  domain: DomainId;
  accent: Accent;
  status: Status;
  tagline: string;
  what: string;
  problem: string;
  edge: string[];
  proof: string;
  world: World;
  /** Transparent status language. Defaults are derived in `tierOf`. */
  tier?: Tier;
  /** A public URL a visitor can verify for themselves. */
  link?: { href: string; label: string };
  /** Persistent guardrail lines, shown wherever the venture appears. */
  guardrails?: string[];
};

/** Tier resolution keeps one source of truth for the proof legend. */
export function tierOf(v: Venture): Tier {
  return v.tier ?? (v.status === "live" ? "live-public" : "mission");
}

/** One resolution rule for every status light on the page. */
export function signalOf(v: Venture): SignalId {
  const t = tierOf(v);
  if (t === "live-public") return "public";
  if (t === "governed-research") return "governed";
  if (v.kind === "atom-app") return "intelligence";
  if (v.kind === "platform" && v.status === "active") return "governed";
  return "opportunity";
}

/** Counts are derived, never typed by hand, so the page cannot drift. */
export function countBy(pred: (v: Venture) => boolean) {
  return VENTURES.filter(pred).length;
}

export const VENTURES: Venture[] = [
  {
    id: "thingk-tangk",
    kind: "company",
    tier: "mission",
    name: "Thingk Tangk",
    parent: "HumanOS",
    domain: "foundations",
    accent: "teal",
    status: "active",
    tagline: "Quantum Futurists — beyond trusted advisors.",
    what: "The translation layer of the holding company. Thingk Tangk turns emerging science, AI, systems theory and human factors into product and organizational architecture through HumanOS.",
    problem:
      "Most organizations meet frontier technology as consultants' slideware — advice that never becomes a working system.",
    edge: [
      "Interdisciplinary futurists, not a fixed-scope agency",
      "HumanOS: a human-factors method, not a black box",
      "First-principles translation into shippable architecture",
    ],
    proof:
      "Operates as the strategy engine feeding architecture into the rest of the portfolio.",
    world: {
      scene: "lattice",
      environment: "A quantum decision lattice — options held in superposition until a human collapses the choice.",
      motion: "Nodes shimmer between states; a chosen path resolves and locks.",
      label: "Concept simulation",
    },
  },
  {
    id: "atom-console",
    kind: "platform",
    tier: "mission",
    name: "ATOM Console",
    parent: "314 ATOM",
    domain: "foundations",
    accent: "azure",
    status: "dev",
    tagline: "A category challenge to the interactive-compute model.",
    what: "A console and interactive-compute concept taking direct aim at the entrenched console and interactive-entertainment model — AI-native from the silicon up.",
    problem:
      "The interactive-entertainment stack is closed, static, and slow to reinvent around AI-native experiences.",
    edge: [
      "AI-native interaction, not bolted-on inference",
      "Edge-served compute for human-speed response",
      "Built on the shared NirmataOS substrate",
    ],
    proof:
      "In development. We publish claims when hardware ships — no benchmarks we can't stand behind.",
    world: {
      scene: "compute",
      environment: "An interactive-compute universe — edge-served frames radiating from an AI-native core.",
      motion: "Concentric compute rings pulse outward at human-speed cadence.",
      label: "Concept simulation · in development",
    },
  },
  {
    id: "atom-workers",
    kind: "atom-app",
    tier: "prototype",
    name: "ATOM Workers",
    domain: "revenue",
    accent: "gold",
    status: "active",
    tagline: "Autonomous, revenue-first digital workers — human-governed.",
    what: "Revenue-first digital workers designed for measurable operational and revenue-enhancing outcomes, with a human always in the loop. Includes Sales Dominator, Support and Performance Coach.",
    problem:
      "Teams drown in low-value, repeatable operational work while high-value judgment goes undone.",
    edge: [
      "Outcome-metered, not seat-metered",
      "Human-in-the-loop governance by default",
      "Runs on the ΔTOM Brain · Spine · Worker spine",
    ],
    proof:
      "Independent industry studies report revenue lifts and ROI well above traditional automation when agents are deployed with oversight.",
    world: {
      scene: "workflow",
      environment: "An autonomous revenue workflow — signal enters, work is planned, a human approves, outcome ships.",
      motion: "A task travels the Brain · Spine · Worker line and pauses at the human gate.",
      label: "Illustrative workflow",
    },
  },
  {
    id: "atom-salesos",
    kind: "atom-app",
    tier: "prototype",
    name: "ATOM SalesOS",
    parent: "Sales Dominator",
    domain: "revenue",
    accent: "gold",
    status: "active",
    tagline: "A voice-first revenue operating system. Target. Engage. Close.",
    what: "An autonomous sales operating system that runs deals rather than just observing them — voice-first, real-time, and accountable.",
    problem:
      "Conversation-intelligence tools watch the deal. Reps still carry the entire top of the funnel by hand.",
    edge: [
      "Voice-first, real-time execution",
      "Coaching and outbound in one loop",
      "Compliance-aware by design",
    ],
    proof:
      "Shipped as a working product microsite; held to strict TCPA / AI-compliance gating before scale.",
    world: {
      scene: "workflow",
      environment: "A voice-first revenue floor — deals move from target to engage to close on one accountable loop.",
      motion: "Waveform segments advance stage by stage under a compliance gate.",
      label: "Illustrative workflow",
    },
  },
  {
    id: "atom-red-team",
    kind: "company",
    tier: "mission",
    name: "ATOM Red Team",
    domain: "trust",
    accent: "iris",
    status: "dev",
    tagline: "Quantum-resilient security that anticipates the attack.",
    what: "A security venture leading with post-quantum cryptography, autonomous adversarial testing, and attack anticipation and containment.",
    problem:
      "Defenses tuned to yesterday's threat model won't survive a post-quantum world — or autonomous attackers.",
    edge: [
      "Post-quantum first (NIST FIPS 203 / 204 / 205)",
      "Continuous autonomous red-teaming",
      "Anticipate and contain, not just detect",
    ],
    proof:
      "Aligned to NIST's finalized post-quantum encryption standards. We build for a post-quantum threat model rather than promising unbreakable systems.",
    world: {
      scene: "shield",
      environment: "A post-quantum defensive shield — a lattice barrier that anticipates and contains the attack.",
      motion: "Probes strike the shield; the lattice absorbs and reforms.",
      label: "Concept simulation",
    },
  },
  {
    id: "evidenceos",
    kind: "platform",
    tier: "live-public",
    name: "EvidenceOS",
    domain: "trust",
    accent: "iris",
    status: "live",
    tagline: "Defensible evidence and trust infrastructure.",
    what: "A compliance and trust layer that turns AI-mediated interactions into tamper-evident, auditable evidence.",
    problem:
      "When AI acts on your behalf, proving what happened — and that it was compliant — is nearly impossible after the fact.",
    edge: [
      "Pre-action compliance gate",
      "Hash-chained consent ledger",
      "Tamper-evident SHA-256 audit log",
    ],
    proof:
      "Live as a working product for legal / telecom compliance — concrete, low-hype, built around a verifiable audit trail.",
    world: {
      scene: "shield",
      environment: "A tamper-evident evidence chamber — every action hashed into an unbroken chain.",
      motion: "Consent blocks link into a chain; a broken link flags red.",
      label: "Illustrative",
    },
  },
  {
    id: "physiops",
    kind: "company",
    tier: "live-public",
    name: "PhysioPS",
    parent: "HumanOS",
    domain: "health",
    accent: "coral",
    status: "live",
    tagline: "Moving healthcare from reactive to proactive.",
    what: "Earlier physiological insight using autonomic-nervous-system (ANS/HRV) testing and AI-supported pattern recognition, built on Dr. Colombo's independent P&S methodology.",
    problem:
      "Healthcare mostly reacts after physiological collapse. Signals that precede it are measurable but under-used.",
    edge: [
      "Independent parasympathetic & sympathetic (P&S) measurement",
      "AI-supported pattern recognition, clinician-reviewed",
      "Every flag traceable to peer-reviewed literature",
    ],
    proof:
      "Peer-reviewed research links ANS/HRV signals to earlier detection of physiological stress and cardiovascular risk. We say 'supports earlier insight' — never 'diagnoses' — while the science matures.",
    world: {
      scene: "signal",
      environment: "A living autonomic-nervous-system signal field — parasympathetic and sympathetic tone breathing together.",
      motion: "A dual HRV waveform pulses; anomalies surface as gentle flares.",
      label: "Illustrative signal · supports insight, never diagnoses",
    },
  },
  {
    id: "alc-bio",
    kind: "company",
    tier: "live-public",
    name: "ALC Bio Innovations US",
    domain: "agriculture",
    accent: "azure",
    status: "live",
    tagline: "Fulvic & humic intelligence for regenerative land.",
    what: "Bio-fermented fulvic and humic inputs that improve nutrient-use efficiency and support regenerative land, livestock and crop outcomes.",
    problem:
      "Industrial agriculture leans on antibiotics, hormones and blanket fertilizer while soil health degrades.",
    edge: [
      "Improves feed efficiency, digestibility and nutrient uptake",
      "May reduce reliance on antibiotics and hormones",
      "A complement to NPK, not a blanket replacement",
    ],
    proof:
      "Peer-reviewed studies support feed-efficiency, digestibility and antibiotic-reduction benefits; we frame nutrient effects as biostimulant complements to fertilizer, not a replacement.",
    world: {
      scene: "soil",
      environment: "A soil-regeneration microstructure — fulvic and humic networks threading nutrients into living ground.",
      motion: "Root-like filaments extend and brighten as nutrients move.",
      label: "Illustrative",
    },
  },
  {
    id: "mousington",
    kind: "company",
    tier: "live-public",
    name: "Adventures in Mousington",
    domain: "learning",
    accent: "teal",
    status: "live",
    tagline: "An accessibility-first living storyworld.",
    what: "A children's media IP and living storyworld built accessibility-first — read-aloud, dyslexia-friendly, and inclusive of hearing and visual needs.",
    problem:
      "Early literacy media rarely designs for the children who need access most.",
    edge: [
      "Accessibility-first from the first page",
      "Multiple reading and narration modes",
      "Original story IP, not licensed filler",
    ],
    proof:
      "Live as a cozy underground adventure for ages 4–8 — courage, kindness, and the magic of stories.",
    world: {
      scene: "story",
      environment: "A warm imagination world — a cozy underground where stories become places you can enter.",
      motion: "Soft motes drift upward like lantern light in a burrow.",
      label: "Illustrative",
    },
  },
  {
    id: "sessionbrain",
    kind: "company",
    name: "SessionBrain",
    parent: "SessionBrain Labs",
    domain: "creative",
    accent: "teal",
    status: "active",
    tier: "live-public",
    tagline: "Your AI co-producer for real sessions.",
    what: "SessionBrain analyses stems, references, arrangement, mix and creative intent, then returns editable production moves instead of generic AI songs. Built for producers who want control, not replacement.",
    problem:
      "Sessions stall at the last stretch. A producer can hear that something is wrong without being able to name the move that fixes it — and a generated song is not an answer to that.",
    edge: [
      "Stem-aware listening and reference matching, not a single bounce read",
      "Arrangement intelligence and editable mix notes you can accept, tweak or ignore",
      "MIDI idea generation, versioning, session health score and a taste fingerprint",
      "Built to live next to the DAW you already work in",
    ],
    proof:
      "Publicly presented at sessionbrain.com with its own interactive session demo. The demonstration inside this page is a simulation of that interaction — no uploads, no processing, no delivery promised.",
    link: { href: "https://www.sessionbrain.com", label: "sessionbrain.com" },
    guardrails: [
      "Built for producers who want control, not replacement",
      "Every suggested move is editable, non-destructive and optional",
      "The demo below is simulated — nothing is uploaded or processed",
    ],
    world: {
      scene: "studio",
      environment:
        "A near-black control room at 1am — stems laid out across a console, reference deltas glowing on the meter bridge, the desk still warm.",
      motion: "Waveforms breathe under a slow playhead; meters settle rather than bounce.",
      label: "Simulated session · no upload, no processing",
      demo: "sessionbrain",
    },
  },
  {
    id: "atom-clinical",
    kind: "atom-app",
    name: "ATOM Clinical Innovation Engine",
    parent: "MISSION JOEL // ATOM",
    domain: "clinical",
    accent: "azure",
    status: "active",
    tier: "governed-research",
    tagline: "Evidence precedes hypothesis. Clinical decisions stay with the care team.",
    what: "A governed, source-cited research command center for clinician-led teams: an evidence ledger, a fit-ranked hypothesis lab, provenance tags on every fact, and a falsification criterion attached to every idea. Research ideation only.",
    problem:
      "Complex cases scatter across reports, portals and memory. Teams end up arguing hypotheses with no shared ledger of what is actually established, what is merely reported, and what would disprove the idea.",
    edge: [
      "Facts and hypotheses are structurally separated — never blended into a verdict",
      "Every fact carries a provenance tag and an evidence grade",
      "Every hypothesis carries a falsification criterion and a ranked fit, not a diagnosis",
      "Role-aware views (clinician, researcher, auditor, system) with an audit handoff",
    ],
    proof:
      "Publicly visible as a governed, source-cited research workspace at mission-joel-atom.vercel.app. It is not diagnostic, does not dose, and claims no validated treatment outcome.",
    link: {
      href: "https://mission-joel-atom.vercel.app/#/neutralization",
      label: "mission-joel-atom.vercel.app",
    },
    guardrails: [
      "Research ideation only — not a diagnostic or treatment tool",
      "Evidence precedes hypothesis",
      "Clinical decisions stay with the care team",
      "Human review required before anything leaves the workspace",
    ],
    world: {
      scene: "ledger",
      environment:
        "A quiet research command center: an evidence ledger on the left wall, hypotheses held at arm's length on the right, and a lock that stays open until a human closes it.",
      motion: "Graded evidence rows settle into place; a posterior bar shifts only when a fact is added.",
      label: "Illustrative research demo · no patient data",
      demo: "clinical",
    },
  },
  {
    id: "agrios",
    kind: "platform",
    name: "AgriOS",
    parent: "A Nirmata Holdings company",
    domain: "agriculture",
    accent: "azure",
    status: "active",
    tier: "prototype",
    tagline: "Agricultural crisis intelligence and resilience operating system.",
    what: "AgriOS is agricultural crisis intelligence and a resilience operating system. It brings multi-source agricultural intelligence into one command surface: breadbasket and chokepoint mapping, an Earth Theater view, scenario exploration, ATOM analysis, a shared War Room for teams, mission workflows, alerting and fallback modes for when a source goes dark.",
    problem:
      "Food-system risk is legible only in fragments \u2014 weather in one place, trade flows in another, policy somewhere else. By the time the fragments agree, the window to act has closed.",
    edge: [
      "One command surface for climate, trade, policy and market signal",
      "Breadbasket and chokepoint mapping instead of country averages",
      "Scenario exploration with the assumptions kept on screen",
      "A shared War Room so a team reasons from one picture",
      "Fallback modes: when a source goes dark, the interface says so",
    ],
    proof:
      "Presented here as an interactive prototype of the command surface. Signals in this page are synthetic and bounded. AgriOS explores scenarios; it does not forecast, and no live feed is connected in this preview.",
    guardrails: [
      "Scenario exploration, not prediction",
      "Synthetic, bounded signals in this preview \u2014 no live feeds connected",
      "Assumptions stay visible; a scenario is never presented as an outcome",
      "Human judgment owns the decision",
    ],
    world: {
      scene: "earth",
      environment:
        "An Earth Theater in low green light: a slow globe, layer switches down one wall, chokepoint markers holding their breath, and a War Room table that stays quiet until someone speaks.",
      motion: "Layer arcs fade in and out; markers pulse at the cadence of the selected lens.",
      label: "Illustrative scenario \u00b7 not a forecast",
      demo: "agrios",
    },
  },
  {
    id: "wateros",
    kind: "ecosystem",
    name: "WaterOS",
    parent: "Electro-Aeration Inc., powered by MAGWATER",
    ownership:
      "WaterOS is a product of Electro-Aeration Inc., powered by MAGWATER. It is a connected ecosystem innovation \u2014 not a Nirmata Holdings subsidiary, and Nirmata claims no ownership of it.",
    domain: "water",
    accent: "azure",
    status: "active",
    tier: "prototype",
    tagline: "The Operating System for Water.",
    what: "WaterOS \u2014 The Operating System for Water. An AI water-innovation platform and situation room built on two loops: Sense \u2192 Model \u2192 Recommend \u2192 Prove, and Observe \u2192 Model \u2192 Test \u2192 Verify \u2192 Deploy \u2192 Learn. Every claim inside it carries its own evidence label.",
    problem:
      "Water decisions are made on annual averages and last year's assumptions, while the risk that matters is local, seasonal and compounding.",
    edge: [
      "Sense \u2192 Model \u2192 Recommend \u2192 Prove as the working loop",
      "An evidence-label protocol attached to every claim",
      "Hydrological layers and an orbital risk field in one situation room",
      "Recommendations that carry their assumptions with them",
    ],
    proof:
      "Publicly visible at its own URL. The twin on this page is a bounded, client-side illustration with its assumptions on screen \u2014 it is not a forecast, and Nirmata asserts no claim on WaterOS's behalf.",
    link: { href: "https://wateros-seven.vercel.app/#/", label: "wateros-seven.vercel.app" },
    guardrails: [
      "Ecosystem innovation \u2014 a product of Electro-Aeration Inc., powered by MAGWATER",
      "Not a Nirmata Holdings subsidiary",
      "The twin below is illustrative, not a forecast",
      "WaterOS's own evidence labels are explained here, not asserted here",
    ],
    world: {
      scene: "hydro",
      environment:
        "A deep-water situation room in navy and cyan: hydrological layers stacked like strata, an orbital risk field turning overhead, evidence labels clipped to every reading.",
      motion: "Layers breathe on a tidal cadence; the risk field drifts a quarter turn and settles.",
      label: "Illustrative twin \u00b7 not a forecast",
      demo: "wateros",
    },
  },
  {
    id: "atom-vr",
    kind: "atom-app",
    name: "ATOM VR War Room",
    parent: "314 ATOM",
    domain: "spatial",
    accent: "iris",
    status: "active",
    tier: "prototype",
    tagline: "The first mixed-reality command center for autonomous revenue.",
    what: "The first mixed-reality command center for autonomous revenue \u2014 a spatial command center for revenue work: the pipeline as a room you stand inside, a Prospect Atlas you can walk, an Objection Dojo for rehearsal, a Live Call Ghost surface for in-call guidance, a Boardroom Demo Mode, and mixed-reality training and command surfaces.",
    problem:
      "Revenue teams reason about a three-dimensional system through flat lists. The shape of the pipeline \u2014 where it is thin, where it is stalling \u2014 is invisible in a table.",
    edge: [
      "Spatial pipeline and revenue command instead of a flat board",
      "Prospect Atlas, Objection Dojo, Live Call Ghost, Boardroom Demo Mode",
      "Mixed-reality training surfaces that rehearse the real conversation",
      "Runs on the same ATOM intelligence layer as the rest of the portfolio",
    ],
    proof:
      "Publicly visible at its own URL. The spatial field on this page runs in a normal browser without a headset, and every number inside it is labelled mock telemetry.",
    link: { href: "https://atom-vr.vercel.app/", label: "atom-vr.vercel.app" },
    guardrails: [
      "Mock telemetry \u2014 every value in this preview is synthetic",
      "Ambient intensity changes visual cadence only, never a status or a number",
      "No headset required in this preview; no WebXR session is started",
      "A human closes the deal, and a human clears every guardrail state",
    ],
    world: {
      scene: "spatial",
      environment:
        "A headset-safe dark room: an emissive ATOM mark holding the centre, deal panels floating at arm's length, the whole field drifting slowly enough to stand in.",
      motion: "Panels orbit at a walking pace; the mark breathes once per bar.",
      label: "Mock telemetry \u00b7 no headset required",
      demo: "atomvr",
    },
  },
];
