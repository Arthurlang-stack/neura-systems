import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroSection } from "@/components/sections/HeroSection";
import { SolutionsSection } from "@/components/sections/SolutionsSection";
import { SimulationSection } from "@/components/sections/SimulationSection";
import { TechnologiesSection } from "@/components/sections/TechnologiesSection";
import { ApproachSection } from "@/components/sections/ApproachSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { PageMotion } from "@/components/experience/PageMotion";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="conteudo" tabIndex={-1}>
        <HeroSection />
        <SolutionsSection />
        <SimulationSection />
        <TechnologiesSection />
        <ApproachSection />
        <ContactSection />
      </main>
      <SiteFooter />
      <PageMotion />
    </>
  );
}
