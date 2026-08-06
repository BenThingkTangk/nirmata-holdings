import { Nav } from "@/components/Nav";
import { Boot } from "@/components/Boot";
import { Hero } from "@/components/Hero";
import { ScrollFilm } from "@/components/ScrollFilm";
import { Architecture } from "@/components/Architecture";
import { EcosystemChapter } from "@/components/EcosystemChapter";
import { ReadingLegend } from "@/components/ReadingLegend";
import { ImpactConstellation } from "@/components/ImpactConstellation";
import { Manifesto } from "@/components/Manifesto";
import { FailureModes } from "@/components/FailureModes";
import { Portfolio } from "@/components/Portfolio";
import { Guide } from "@/components/Guide";
import { CommandPalette } from "@/components/CommandPalette";
import { Proof } from "@/components/Proof";
import { Marquee } from "@/components/Marquee";
import { Substrate } from "@/components/Substrate";
import { MissionWindow } from "@/components/MissionWindow";
import { Atom } from "@/components/Atom";
import { WorkerSim } from "@/components/WorkerSim";
import { DecisionChamber } from "@/components/DecisionChamber";
import { Incubator } from "@/components/Incubator";
import { Covenant } from "@/components/Covenant";
import { MarkTransition } from "@/components/MarkTransition";
import { Founders } from "@/components/Founders";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";

/**
 * Narrative order, deliberately:
 *   Hero            — who this is, above the fold
 *   Nirmata Core    — the scroll-scrubbed film. Wonder before architecture.
 *   Architecture    — five layers, nothing else
 *   Ecosystem       — the ventures, six first
 *   Orientation     — taxonomy and lights, on request
 *   Impact          — nine human missions, drawn from the mark outward
 *   ... then why, the worlds, the substrate, the human gate, proof, founders.
 *
 * There is no floating utility layer. Nothing hovers over the copy.
 */
export default function Home() {
  return (
    <>
      <Boot />
      <Nav />
      <main id="main" className="relative [overflow:clip]">
        <Hero />
        <ScrollFilm />
        <Architecture />
        <EcosystemChapter />
        <ReadingLegend />
        <ImpactConstellation />
        <Manifesto />
        <FailureModes />
        <Guide />
        <Portfolio />
        <Marquee />
        <Substrate />
        <MissionWindow />
        <Atom />
        <WorkerSim />
        <DecisionChamber />
        <Proof />
        <Incubator />
        <Covenant />
        <MarkTransition />
        <Founders />
        <Contact />
      </main>
      <Footer />
      <CommandPalette />
    </>
  );
}
