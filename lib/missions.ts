import type { Accent } from "./portfolio";

/**
 * The mission opportunity areas.
 *
 * Shared by the Impact Constellation and the command palette so there is one
 * list, one wording and one set of venture mappings.
 *
 * There are no coordinates here. The constellation is composed from the mark's
 * own geometry, not from a map, because we have no geographic claim to make.
 * Nothing here indicates an operation, a customer, a market presence or a
 * deployment.
 */
export type Mission = {
  id: string;
  label: string;
  short: string;
  question: string;
  reading: string;
  accent: Accent;
  ventures: string[];
};

export const MISSIONS: Mission[] = [
  {
    id: "food",
    label: "Food & agricultural resilience",
    short: "Food",
    question: "Can land feed more people while getting healthier?",
    reading:
      "Soil biology, feed efficiency and nutrient uptake improved without leaning harder on antibiotics, hormones or blanket fertiliser \u2014 and crisis intelligence that sees the pressure before the shortage.",
    accent: "azure",
    ventures: ["agrios", "alc-bio", "thingk-tangk"],
  },
  {
    id: "water",
    label: "Water security",
    short: "Water",
    question: "What happens when the water assumption breaks?",
    reading:
      "Water treated as an operating system \u2014 sensed, modelled, recommended and then proved, with the assumptions kept on screen instead of buried in an annual average.",
    accent: "azure",
    ventures: ["wateros", "agrios"],
  },
  {
    id: "health",
    label: "Proactive health",
    short: "Health",
    question: "Why does healthcare wait for the collapse?",
    reading:
      "Earlier physiological insight, and governed research workspaces where evidence precedes hypothesis and clinicians keep the decision.",
    accent: "coral",
    ventures: ["physiops", "atom-clinical"],
  },
  {
    id: "cyber",
    label: "Cybersecurity",
    short: "Cyber",
    question: "What survives a post-quantum, autonomous-attacker world?",
    reading:
      "Post-quantum-first defence and tamper-evident evidence \u2014 anticipate and contain, and be able to prove what happened afterwards.",
    accent: "iris",
    ventures: ["atom-red-team", "evidenceos"],
  },
  {
    id: "education",
    label: "Education & imagination",
    short: "Education",
    question: "Who gets left out of the first story they ever read?",
    reading:
      "Accessibility-first storyworlds \u2014 read-aloud, dyslexia-friendly, inclusive of hearing and visual needs from the first page.",
    accent: "teal",
    ventures: ["mousington", "thingk-tangk"],
  },
  {
    id: "automation",
    label: "Responsible automation",
    short: "Automation",
    question: "Can autonomous work stay accountable to a human?",
    reading:
      "Digital workers metered on outcomes, with a human gate the system cannot route around, and a spatial command surface that shows the shape of the work.",
    accent: "gold",
    ventures: ["atom-workers", "atom-salesos", "atom-vr"],
  },
  {
    id: "enterprise",
    label: "Enterprise decision-making",
    short: "Enterprise",
    question: "Why does frontier science stop at the slide deck?",
    reading:
      "Translation from emerging science into shippable architecture, and decisions that leave a defensible trail behind them.",
    accent: "teal",
    ventures: ["thingk-tangk", "evidenceos", "atom-console"],
  },
  {
    id: "agency",
    label: "Human agency",
    short: "Agency",
    question: "Does the tool make the person larger or smaller?",
    reading:
      "Co-production instead of replacement: editable moves, reversible suggestions, and authorship that stays with the human.",
    accent: "teal",
    ventures: ["sessionbrain", "atom-clinical", "atom-workers"],
  },
  {
    id: "creative",
    label: "Creative production",
    short: "Creative",
    question: "Who owns the record when the machine helps make it?",
    reading:
      "Tools that give a producer leverage and hand back the authorship \u2014 stem-aware listening, editable moves, and no generated song pretending to be an answer.",
    accent: "teal",
    ventures: ["sessionbrain", "mousington"],
  },
];

export function missionById(id: string) {
  return MISSIONS.find((m) => m.id === id);
}
