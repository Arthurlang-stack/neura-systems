import { technologies } from "@/content/site";
import { BrandMark } from "@/components/ui/Brand";

export function TechnologiesSection() {
  return (
    <section
      className="technologies section-space"
      aria-labelledby="technology-title"
    >
      <div className="shell technology-layout">
        <div className="technology-art" aria-hidden="true">
          <div className="tech-ring tech-ring-outer" />
          <div className="tech-ring tech-ring-middle" />
          <div className="tech-ring tech-ring-inner" />
          <svg viewBox="0 0 500 500">
            <path d="M250 65V435M65 250H435M119 119l262 262M119 381l262-262" />
            <circle cx="250" cy="250" r="146" />
            <circle cx="250" cy="250" r="205" strokeDasharray="1 12" />
          </svg>
          <div className="tech-center">
            <BrandMark />
          </div>
          <span className="tech-label tech-label-a">CONTEXTO</span>
          <span className="tech-label tech-label-b">CONEXÕES</span>
          <span className="tech-label tech-label-c">LÓGICA</span>
          <span className="tech-label tech-label-d">PESSOAS</span>
        </div>
        <div className="technology-copy" data-reveal>
          <p className="eyebrow">APRENDER. CONECTAR. RACIOCINAR.</p>
          <h2 id="technology-title">
            O poder está
            <br />
            <span className="text-muted">na combinação.</span>
          </h2>
          <p className="technology-lead">
            Aprendizado encontra estrutura. Dados encontram contexto. É dessa
            conexão que nascem novas formas de resolver problemas.
          </p>
          <div className="technology-list">
            {technologies.map((item) => (
              <div key={item.title}>
                <span className="tech-plus" aria-hidden="true">
                  +
                </span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="technology-note">
            Inspiração visual na IA neuro-simbólica: a união entre aprendizado e
            regras. Esta página não executa modelos de IA.
          </p>
        </div>
      </div>
    </section>
  );
}
