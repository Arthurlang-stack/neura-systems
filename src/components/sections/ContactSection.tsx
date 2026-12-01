import { DemoContactForm } from "@/components/forms/DemoContactForm";
import { SparkIcon } from "@/components/ui/Icons";

export function ContactSection() {
  return (
    <section
      className="contact-section section-space"
      id="contato"
      aria-labelledby="contact-title"
    >
      <div className="shell contact-layout">
        <div className="contact-copy" data-reveal>
          <p className="eyebrow">A PRÓXIMA CONEXÃO</p>
          <h2 id="contact-title">
            E se o próximo
            <br />
            salto fosse
            <br />
            <span className="text-accent">o seu?</span>
          </h2>
          <p>
            Todo avanço começa com uma pergunta.
            <br />
            Qual é a sua?
          </p>
          <div className="contact-signature">
            <SparkIcon />
            <span>Boas perguntas abrem novos caminhos.</span>
          </div>
        </div>
        <DemoContactForm />
      </div>
    </section>
  );
}
