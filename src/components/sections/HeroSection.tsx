import { NeuralExperience } from "@/components/experience/NeuralExperience";
import { PlayIcon } from "@/components/ui/Icons";

export function HeroSection() {
  return (
    <section className="hero" id="inicio" aria-labelledby="hero-title">
      <div className="hero-grid" aria-hidden="true" />
      <div className="shell hero-main">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="small-line" /> INTELIGÊNCIA COM DIREÇÃO
          </p>
          <h1 id="hero-title">
            O próximo
            <br />
            salto é<br />
            <span>inteligente.</span>
          </h1>
          <p className="hero-description">
            Entre o que sua empresa é e o que ela pode ser,
            <br className="desktop-break" /> existe um novo jeito de conectar as
            coisas.
          </p>
          <div className="hero-actions flex flex-wrap items-center gap-4">
            <a className="button button-primary" href="#solucoes">
              Explore as possibilidades
            </a>
            <a className="button button-text" href="#simulacao">
              <PlayIcon /> Veja em ação
            </a>
          </div>
        </div>
        <NeuralExperience />
        <div className="hero-caption">
          <span className="caption-rule" />
          <p>
            Aprendizado e lógica.
            <br />
            <span>Uma nova perspectiva.</span>
          </p>
        </div>
      </div>
      <div className="shell hero-bottom">
        <p>
          Complexidade conectada.
          <br />
          <strong>Possibilidades ampliadas.</strong>
        </p>
        <div className="hero-disciplines">
          <span>Inteligência artificial</span>
          <span>Automação empresarial</span>
          <span>Análise de dados</span>
        </div>
        <span className="scroll-indicator" aria-hidden="true">
          <i />
        </span>
      </div>
    </section>
  );
}
