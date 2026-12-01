import { DataSimulation } from "@/components/simulation/DataSimulation";

export function SimulationSection() {
  return (
    <section
      className="simulation-section section-space"
      id="simulacao"
      aria-labelledby="simulation-title"
    >
      <div className="shell">
        <div className="section-heading" data-reveal>
          <p className="eyebrow">DO SINAL AO SENTIDO</p>
          <div className="heading-split">
            <h2 id="simulation-title">
              Inteligência que você
              <br />
              pode <span className="text-accent">acompanhar.</span>
            </h2>
            <p>
              Entre, explore, experimente.
              <br />
              Veja como informações podem ganhar contexto em um fluxo
              transparente.
            </p>
          </div>
        </div>
        <DataSimulation />
        <div className="simulation-afterword">
          <span>
            Você vê o caminho.
            <br />
            <strong>Você mantém a decisão.</strong>
          </span>
          <p>
            A tecnologia organiza as possibilidades.
            <br />O olhar humano dá a direção.
          </p>
        </div>
      </div>
    </section>
  );
}
