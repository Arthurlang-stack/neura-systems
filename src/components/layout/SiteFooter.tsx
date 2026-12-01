import { Brand } from "@/components/ui/Brand";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-top">
          <Brand />
          <p>
            Inteligência com contexto.
            <br />
            Tecnologia com propósito.
          </p>
          <a href="#inicio">Voltar ao início</a>
        </div>
        <div className="footer-wordmark" aria-hidden="true">
          neura<span>✳</span>
        </div>
        <div className="footer-bottom">
          <p>Neura Systems · Projeto de portfólio</p>
          <p>Empresa fictícia. Experiências e dados demonstrativos.</p>
          <span>Feito no Brasil</span>
        </div>
      </div>
    </footer>
  );
}
