import { Nav } from "@/components/Nav";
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


export const metadata = { title: "Portfolio library", alternates:{canonical:"/explore"},robots:{index:false} };
export default function Library() {
  return (
    <>
      <Nav />
      <main id="main" className="relative [overflow:clip]">
        <Hero />
        <Guide />
        <ScrollFilm />
        <Architecture />
        <EcosystemChapter />
        <ReadingLegend />
        <ImpactConstellation />
        <Manifesto />
        <FailureModes />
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
