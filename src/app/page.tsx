import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroSection } from "@/components/sections/HeroSection";
import { SolutionsSection } from "@/components/sections/SolutionsSection";
import { SimulationSection } from "@/components/sections/SimulationSection";
import { ApplicationsSection } from "@/components/sections/ApplicationsSection";
import { ApproachSection } from "@/components/sections/ApproachSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { NeuralEnvironment } from "@/components/experience/NeuralEnvironment";
import { PageMotion } from "@/components/experience/PageMotion";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="conteudo" tabIndex={-1}>
        <div className="hero-handoff-frame">
          <span className="solutions-anchor" data-handoff-anchor aria-hidden="true" />
          <div className="hero-handoff" data-hero-handoff>
            <NeuralEnvironment />
            <HeroSection />
            <SolutionsSection />
          </div>
        </div>
        <div id="tecnologias" aria-hidden="true" />
        <SimulationSection />
        <ApplicationsSection />
        <ApproachSection />
      </main>
      <ContactSection><SiteFooter /></ContactSection>
      <PageMotion />
    </>
  );
}
