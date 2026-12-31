"use client";
import { useState, useRef, useEffect } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Pause,
  Play,
  Menu,
  X,
  Atom,
  Sprout,
  Activity,
  Fingerprint,
  Orbit,
  ChartNoAxesCombined,
  Radio,
  Search,
  RotateCcw,
} from "lucide-react";
import { NirmataLockup } from "@/components/marks";
import { AgriosDemo } from "@/components/AgriosDemo";
import { WaterosDemo } from "@/components/WaterosDemo";
import { ClinicalDemo } from "@/components/ClinicalDemo";
import { SessionBrainDemo } from "@/components/SessionBrainDemo";
import { AtomVrDemo } from "@/components/AtomVrDemo";
import "./signal.css";

const scenes = [
  {
    img: "spine",
    title: "AI has a brain.",
    line: "It needs a spine.",
    text: "We’re not building another language model. Nirmata builds the nervous system that connects AI to real work, with people in control.",
    label: "The spine",
    product: 0,
  },
  {
    img: "soil",
    title: "A field speaks.",
    line: "Who listens?",
    text: "AgriOS brings soil readings and field history together so a grower can decide where to scout before treating an entire field.",
    label: "Agriculture",
    product: 1,
  },
  {
    img: "market",
    title: "A signal arrives.",
    line: "People decide.",
    text: "A company announces an expansion. RevenueOS helps a seller see why it matters. GTMaaS OS puts the outreach draft in front of a person for approval.",
    label: "Revenue",
    product: 6,
  },
];
const systems = [
  {
    name: "ATOM",
    sub: "314atom.com",
    icon: Atom,
    status: "Public lab",
    image: "nirmata-entangle.jpg",
    url: "https://314atom.com",
    cta: "Open 314atom.com",
    tags: "energy infrastructure power gpu cost watts model efficiency measurement",
    desc: "How much useful work does AI deliver for the energy it consumes? ATOM’s measurement lab compares completed tasks per joule alongside cost and response time.",
    steps: [
      "Two AI configurations run the same task set.",
      "Compare completed tasks per joule and check latency.",
      "An engineer rules out the faster setup if it exceeds the energy budget.",
    ],
  },
  {
    name: "AgriOS",
    sub: "Field intelligence",
    icon: Sprout,
    status: "Farmer beta",
    image: "soil.webp",
    url: "https://agrios-beta.vercel.app",
    cta: "Explore AgriOS",
    tags: "farmer farm agriculture crop soil water land field biology grower",
    desc: "A grower can compare soil conditions, field history and possible interventions before deciding where to spend time and money.",
    steps: [
      "One zone shows lower biological activity.",
      "Compare that zone with its field history and nearby plots.",
      "The grower scouts the affected rows before ordering treatment.",
    ],
  },
  {
    name: "Clinical Digital Twin",
    sub: "Evidence review",
    icon: Fingerprint,
    status: "Private workspace",
    image: "spine.webp",
    url: "",
    cta: "Request a walkthrough",
    tags: "patient health medicine chart medical record clinical evidence research care",
    desc: "A care team can trace a finding back to the record it came from. The twin keeps documented facts separate from hypotheses and simulated scenarios.",
    steps: [
      "Two reports describe the same finding differently.",
      "Compare the source passages and dates side by side.",
      "The reviewer flags the discrepancy instead of treating a hypothesis as fact.",
    ],
  },
  {
    name: "HumanOS",
    sub: "PhysioPS digital twin",
    icon: Activity,
    status: "Clinical review beta",
    image: "spine.webp",
    url: "",
    cta: "Request a walkthrough",
    tags: "health heart physiology autonomic nervous system patient clinician ans report",
    desc: "The PhysioPS digital twin puts autonomic nervous system measurements and plain-language explanations side by side. A clinician reviews the interpretation. The software does not diagnose.",
    steps: [
      "A recording contains a change in autonomic activity.",
      "Review the stored measurements separately from the explanation.",
      "The clinician checks the recording before discussing the finding with the patient.",
    ],
  },
  {
    name: "THiNGK TaNGK",
    sub: "AI advisory",
    icon: Orbit,
    status: "Public site",
    image: "canopy.webp",
    url: "https://www.thingktangk.com",
    cta: "Visit THiNGK TaNGK",
    tags: "advisor provider vendor choice selection strategy consulting business model",
    desc: "THiNGK TaNGK helps teams choose AI around a specific business problem. A shared brief lets providers compete on the same requirements.",
    steps: [
      "A service team spends hours summarizing calls.",
      "Compare providers against the same privacy, accuracy and cost requirements.",
      "The buyer chooses what to pilot and keeps the brief.",
    ],
  },
  {
    name: "RevenueOS",
    sub: "Sales intelligence",
    icon: ChartNoAxesCombined,
    status: "Public demo",
    image: "market.webp",
    url: "https://tt-revenue-briefing.vercel.app",
    cta: "Watch the RevenueOS demo",
    tags: "sales leads prospect selling pipeline pitch accounts revenue growth",
    desc: "RevenueOS helps a seller decide who to call and why. It ranks opportunities and prepares a short briefing using Aletheia, its intelligence engine.",
    steps: [
      "A target company announces a new location.",
      "Aletheia pulls the relevant context into an account brief.",
      "The seller reviews the evidence and prioritizes the next call.",
    ],
  },
  {
    name: "GTMaaS OS",
    sub: "Go-to-market operations",
    icon: Radio,
    status: "Access required",
    image: "market.webp",
    url: "https://gtmaas-os.vercel.app",
    cta: "Open GTMaaS OS",
    tags: "outreach research campaign email lead approval go to market sales growth",
    desc: "THiNGK TaNGK’s go-to-market workspace brings account research, lead review and outreach drafts together. A person decides what gets sent.",
    steps: [
      "Research surfaces a potential partner.",
      "The team checks the sources and prepares a tailored introduction.",
      "A reviewer can edit, approve or hold the message before it goes out.",
    ],
  },
];
const decisions = [
  [
    [
      "Keep the baseline",
      "The current setup stays in place. The faster option exceeded the energy budget.",
    ],
    [
      "Retest at lower power",
      "The engineer schedules a new comparison with the same tasks and a tighter power limit.",
    ],
  ],
  [
    [
      "Scout the zone",
      "The grower adds the flagged rows to a field visit. No treatment has been ordered.",
    ],
    [
      "Check the sample",
      "The grower requests a second sample before drawing a conclusion about the soil.",
    ],
  ],
  [
    [
      "Flag the conflict",
      "Both reports remain visible. The team sees a question for review, not a confirmed finding.",
    ],
    [
      "Request the original",
      "The reviewer asks for the source record. The discrepancy stays unresolved.",
    ],
  ],
  [
    [
      "Compare recordings",
      "The clinician reviews the two recordings side by side, with each measurement tied to its source.",
    ],
    [
      "Defer interpretation",
      "The explanation stays in draft until the clinician has enough context.",
    ],
  ],
  [
    [
      "Run a pilot",
      "The buyer tests one provider on a small set of calls and checks results against the brief.",
    ],
    [
      "Revise the brief",
      "The team adds a stricter privacy requirement and asks both providers to respond again.",
    ],
  ],
  [
    [
      "Prioritize the call",
      "The seller moves this account to the top of the call list with a question about the new location.",
    ],
    [
      "Wait for evidence",
      "The account stays on watch until the team confirms the expansion is funded.",
    ],
  ],
  [
    [
      "Approve the draft",
      "The approved introduction joins the outreach queue. This example sends no email.",
    ],
    [
      "Hold for review",
      "The draft stays unsent. A teammate needs to check the proposed introduction.",
    ],
  ],
];
const contact = "mailto:hello@nirmataholdings.com?subject=Nirmata%20briefing";
function go(id: string) {
  document.getElementById(id)?.scrollIntoView({ block: "start" });
}
export default function Home() {
  const [scene, setScene] = useState(0),
    [paused, pause] = useState(false),
    [menu, toggle] = useState(false);
  const [active, select] = useState(0),
    [query, search] = useState(""),
    [step, trace] = useState(-1);
  const [choice, pick] = useState(-1);
  useEffect(() => {
    pick(-1);
  }, [active, step]);
  const hero = useRef<HTMLElement>(null),
    s = scenes[scene],
    p = systems[active];
  const words = query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(
      (w) =>
        w.length > 1 &&
        ![
          "the",
          "for",
          "and",
          "my",
          "to",
          "need",
          "want",
          "help",
          "with",
          "how",
          "can",
          "do",
          "is",
          "our",
        ].includes(w),
    );
  const ranked = systems
    .map((item, i) => ({
      i,
      item,
      score: words.filter((w) =>
        (item.name + " " + item.sub + " " + item.tags)
          .toLowerCase()
          .includes(w),
      ).length,
    }))
    .filter((x) => !words.length || x.score)
    .sort((a, b) => b.score - a.score);
  function choose(i: number, scroll = false) {
    select(i);
    trace(-1);
    if (scroll) requestAnimationFrame(() => go("detail"));
  }
  function open(i: number) {
    search("");
    choose(i);
    go("ecosystem");
  }
  function change(delta: number) {
    setScene((v) => (v + delta + scenes.length) % scenes.length);
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") toggle(false);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <main id="main">
      <div className="signal" data-still={paused}>
        <section
          className="cinema"
          ref={hero}
          id="begin"
          onPointerMove={(e) => {
            if (e.pointerType === "mouse" && !paused) {
              hero.current?.style.setProperty(
                "--move",
                (e.clientX / window.innerWidth - 0.5) * 16 + "px",
              );
              hero.current?.style.setProperty(
                "--rise",
                (e.clientY / window.innerHeight - 0.5) * 12 + "px",
              );
            }
          }}
        >
          <div className="scene" key={s.img} aria-hidden="true">
            <div
              className="filmArt"
              style={{ backgroundImage: "url(/brand/" + s.img + ".webp)" }}
            >
              {scene === 0 && (
                <svg
                  viewBox="0 0 690 388"
                  preserveAspectRatio="none"
                  className="axons"
                >
                  {[
                    "M484 80 Q446 194 451 388",
                    "M463 167 Q455 237 311 241 T115 341",
                    "M459 182 C523 255 569 152 706 311",
                    "M450 231 C375 287 377 255 326 388",
                    "M455 202 Q542 249 563 395",
                    "M462 166 Q569 231 625 395",
                  ].map((d, i) => (
                    <path
                      key={d}
                      d={d}
                      pathLength="100"
                      style={{ animationDelay: i * 0.42 - 3 + "s" }}
                    />
                  ))}
                </svg>
              )}
            </div>
          </div>
          <header className="mast">
            <a href="#begin" aria-label="Nirmata Holdings home">
              <NirmataLockup markSize={46} />
            </a>
            <nav className={menu ? "opened" : ""} onClick={() => toggle(false)}>
              <a href="#ecosystem">Ecosystem</a>
              <a href="#philosophy">Philosophy</a>
              <a href="#demos">Demos</a>
              <a href="#founders">Founders</a>
              <a href="/explore#portfolio">
                Portfolio library <ArrowUpRight size={14} />
              </a>
            </nav>
            <a className="reach" href={contact}>
              Get in touch <ArrowUpRight size={17} />
            </a>
            <button
              className="hamb"
              onClick={() => toggle(!menu)}
              aria-expanded={menu}
              aria-label={menu ? "Close menu" : "Open menu"}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </header>
          <div className="intro" key={scene} aria-live="polite">
            <div className="micro">
              <i /> Nirmata Holdings <span>/</span> {s.label}
            </div>
            <h1>
              {s.title}
              <br />
              <em>{s.line}</em>
            </h1>
            <p>{s.text}</p>
            <div className="actions">
              <button className="bright" onClick={() => open(s.product)}>
                {scene === 0
                  ? "Explore the ecosystem"
                  : "Explore " + systems[s.product].name}
                <ArrowDown size={18} />
              </button>
              <button
                className="under"
                onClick={() => {
                  search("");
                  select(s.product);
                  trace(0);
                  go("detail");
                }}
              >
                Trace a signal <ArrowRight size={18} />
              </button>
            </div>
          </div>
          <div className="reel">
            <div className="markers">
              {scenes.map((a, i) => (
                <button
                  key={a.label}
                  aria-pressed={i === scene}
                  onClick={() => setScene(i)}
                >
                  <span>0{i + 1}</span>
                  {a.label}
                </button>
              ))}
            </div>
            <div className="transport">
              <button
                className="motionSwitch"
                aria-label={paused ? "Play motion" : "Pause motion"}
                onClick={() => pause(!paused)}
              >
                {paused ? <Play size={16} /> : <Pause size={16} />}
              </button>
              <button aria-label="Previous scene" onClick={() => change(-1)}>
                <ArrowLeft />
              </button>
              <button aria-label="Next scene" onClick={() => change(1)}>
                <ArrowRight />
              </button>
            </div>
          </div>
        </section>
        <section id="ecosystem" className="lab">
          <div className="micro">
            <i /> The ecosystem
          </div>
          <div className="labtitle">
            <h2>
              One spine.
              <br />
              <em>Seven systems.</em>
            </h2>
            <p>
              A model can suggest an answer. These tools help people check the
              evidence, choose an action and see what changed.
            </p>
          </div>
          <div className="desk">
            <div className="picker">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (ranked.length) choose(ranked[0].i, true);
                }}
              >
                <Search size={19} />
                <input
                  aria-label="Find a system by need"
                  placeholder="Try soil, patient records or sales"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => search("")}
                  >
                    <X size={18} />
                  </button>
                )}
              </form>
              {ranked.map(({ item, i }) => (
                <button
                  key={i}
                  aria-pressed={active === i}
                  onClick={() => choose(i, window.innerWidth < 850)}
                >
                  <item.icon strokeWidth={1.45} />
                  <span>
                    {item.name}
                    <small>{item.sub}</small>
                  </span>
                  <ArrowRight size={19} />
                </button>
              ))}
              {!ranked.length && (
                <p>No matching system. Try “health”, “energy” or “sales”.</p>
              )}
            </div>
            <article id="detail" aria-live="polite" key={active}>
              <div
                className="feature"
                style={{
                  backgroundImage:
                    "linear-gradient(0deg,#061214,transparent 85%),url(/brand/" +
                    p.image +
                    ")",
                }}
              >
                <span className="badge">{p.status}</span>
                <h3>{p.name}</h3>
              </div>
              <div className="inside">
                {step === -1 ? (
                  <p>{p.desc}</p>
                ) : (
                  <div className="example">
                    <div className="micro">Illustrative workflow</div>
                    <div className="steps">
                      {["Signal", "Context", "Decision"].map((label, i) => (
                        <button
                          key={i}
                          aria-pressed={step === i}
                          onClick={() => trace(i)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <p key={step}>{p.steps[step]}</p>
                  </div>
                )}
                {step === 2 && (
                  <div className="decision">
                    <div className="micro">What would you do?</div>
                    {decisions[active].map(([label], i) => (
                      <button
                        key={i}
                        aria-pressed={choice === i}
                        onClick={() => pick(i)}
                      >
                        {label}
                      </button>
                    ))}
                    {choice !== -1 && (
                      <p key={choice}>{decisions[active][choice][1]}</p>
                    )}
                  </div>
                )}
                <div className="actions">
                  <button
                    className="bright"
                    onClick={() => trace(step === 2 ? -1 : step + 1)}
                  >
                    {
                      [
                        "Trace a signal",
                        "See context",
                        "See decision",
                        "Overview",
                      ][step + 1]
                    }
                    {step === 2 ? (
                      <RotateCcw size={17} />
                    ) : (
                      <ArrowRight size={17} />
                    )}
                  </button>
                  <a
                    className="under"
                    href={
                      p.url ||
                      contact + "%20%2F%20" + encodeURIComponent(p.name)
                    }
                    target={p.url ? "_blank" : undefined}
                    rel="noreferrer"
                  >
                    {p.cta}
                    <ArrowUpRight size={16} />
                  </a>
                </div>
              </div>
            </article>
          </div>
          <a className="library" href="#demos">
            Try the interactive demos <ArrowDown size={18} />
          </a>
        </section>
        <section id="philosophy" className="socratic">
          <div className="micro">
            <i /> Our philosophy
          </div>
          <blockquote>
            “All I know is
            <br />
            <em>I know nothing.”</em>
          </blockquote>
          <small>Socrates, paraphrased</small>
          <p>
            We start by asking what we might be missing. Then we build something
            small enough to test and useful enough to matter.
          </p>
          <a className="bright" href="#demos">
            Try it yourself <ArrowDown size={18} />
          </a>
        </section>
      </div>
      <Playground />
      <div className="signal">
        <section id="founders" className="people">
          <div className="micro">
            <i />
            The founders
          </div>
          <h2>
            Who’s building <em>this?</em>
          </h2>
          <div className="names">
            <div>
              Ben O’Leary<small>Chief Quantum Officer</small>
            </div>
            <div>
              Joel Bedard
              <small>Chief Philosophy &amp; Innovation Officer</small>
            </div>
            <div>
              Josh Mellott<small>Chief Revenue Officer</small>
            </div>
          </div>
          <div className="actions">
            <a className="bright" href={contact}>
              Start a conversation <ArrowUpRight size={18} />
            </a>
            <a className="under" href="/explore#portfolio">
              Full portfolio library <ArrowUpRight size={18} />
            </a>
          </div>
        </section>
        <footer>
          <NirmataLockup />
          <a href={contact}>hello@nirmataholdings.com</a>
          <a href="#begin">Back to top ↑</a>
        </footer>
      </div>
    </main>
  );
}

const demos = [
  {
    name: "AgriOS",
    hint: "Change a scenario to see how pressure spreads across a food supply network.",
    view: AgriosDemo,
  },
  {
    name: "WaterOS",
    hint: "Explore how a change in water supply affects a region.",
    view: WaterosDemo,
  },
  {
    name: "Clinical research",
    hint: "Compare the evidence behind a research hypothesis using a fictional case.",
    view: ClinicalDemo,
  },
  {
    name: "SessionBrain",
    hint: "Explore a music session and make your own production choices.",
    view: SessionBrainDemo,
  },
  {
    name: "ATOM VR",
    hint: "Explore a sales pipeline in a virtual command room.",
    view: AtomVrDemo,
  },
];
function Playground() {
  const [current, setCurrent] = useState(0);
  const View = demos[current].view;
  return (
    <section id="demos" className="playground">
      <div className="signal">
        <div className="micro">
          <i />
          Interactive demos · sample data
        </div>
        <h2>
          Put it to <em>the test.</em>
        </h2>
        <div
          className="demoChoices"
          role="group"
          aria-label="Choose a demonstration"
        >
          {demos.map((d, i) => (
            <button
              key={d.name}
              aria-pressed={i === current}
              onClick={() => setCurrent(i)}
            >
              {d.name}
            </button>
          ))}
        </div>
        <p aria-live="polite">{demos[current].hint}</p>
      </div>
      <div className="demo-stage-body tryView" key={current}>
        <View />
      </div>
    </section>
  );
}
