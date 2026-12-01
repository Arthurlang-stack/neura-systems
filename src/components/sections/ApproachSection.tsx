import { approach } from "@/content/site";

export function ApproachSection() {
  return (
    <section
      className="approach section-space"
      id="abordagem"
      aria-labelledby="approach-title"
    >
      <div className="shell">
        <div className="approach-heading" data-reveal>
          <p className="eyebrow">TECNOLOGIA É MEIO. EVOLUÇÃO É O FIM.</p>
          <h2 id="approach-title">
            O futuro não precisa
            <br />
            ser uma <span>caixa-preta.</span>
          </h2>
          <p>
            Uma abordagem que começa com boas perguntas
            <br className="desktop-break" /> e mantém as pessoas no centro das
            respostas.
          </p>
        </div>
        <div className="approach-steps">
          {approach.map((item) => (
            <article key={item.tag} data-reveal>
              <div className="approach-step-top">
                <span className="approach-marker" aria-hidden="true" />
                <span>{item.tag}</span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
        <div className="approach-bottom">
          <span>Clareza para experimentar.</span>
          <span>Critério para evoluir.</span>
          <span>Espaço para o humano.</span>
        </div>
      </div>
    </section>
  );
}
