"use client";

import { useEffect, useRef, useState } from "react";
import { StorySeam } from "@/components/experience/StorySeam";
import { solutions } from "@/content/site";

const cards = [
  { image: "artificial-intelligence.png", label: "INTELIGÊNCIA ARTIFICIAL", title: <>IA que resolve<br />problemas reais.</>, description: "Modelos avançados e soluções sob medida para aumentar eficiência, precisão e inovação no seu negócio.", annotations: ["PROCESSAMENTO DE PADRÕES", "APRENDIZADO CONTÍNUO", "MODELOS ADAPTATIVOS"] },
  { image: "automation.png", label: "AUTOMAÇÃO EMPRESARIAL", title: <>Processos mais<br />inteligentes e ágeis.</>, description: "Automatize operações, integre sistemas e libere o potencial da sua equipe para o que realmente importa.", annotations: ["ORQUESTRAÇÃO DE PROCESSOS", "INTEGRAÇÃO DE SISTEMAS"] },
  { image: "data-analysis.png", label: "ANÁLISE DE DADOS", title: <>Dados que<br />geram decisão.</>, description: "Transforme grandes volumes de dados em insights práticos e confiáveis para decisões mais estratégicas.", annotations: ["EXTRAÇÃO DE INSIGHTS", "SUPORTE À DECISÃO"] },
];
export function SolutionsSection() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const anchorTimer = useRef(0);

  useEffect(() => () => {
    window.clearTimeout(anchorTimer.current);
    delete document.documentElement.dataset.solutionsResizing;
  }, []);

  function toggle(id: string) {
    if (window.matchMedia("(width < 740px)").matches) {
      // Keep the pressed control in place while the outgoing/incoming panels and
      // downstream ScrollTriggers settle. This leaves touch scrolling native.
      const root = document.documentElement;
      root.dataset.solutionsResizing = "";
      window.clearTimeout(anchorTimer.current);
      anchorTimer.current = window.setTimeout(() => {
        delete root.dataset.solutionsResizing;
      }, 650);
    }
    setExpanded(current => current === id ? null : id);
  }
  return <section id="solucoes" data-handoff-solutions className="solutions solutions-redesign" aria-labelledby="solutions-title">
    <StorySeam tone="network" />
    <div className="shell solutions-shell">
      <div className="solutions-heading">
        <div><p className="solutions-index">02 / SOLUÇÕES</p><h2 id="solutions-title">Inteligência aplicada.<br />Impacto real.</h2></div>
        <p className="solutions-intro">Tecnologia para transformar<br />processos, decisões e possibilidades.</p>
      </div>
      <div className="solutions-cards">
        {cards.map((card, index) => { const item = solutions[index]; const open = expanded === item.id; return <article key={item.id} className={`solution-card solution-card-${index}`} onPointerMove={event => { if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; const box = event.currentTarget.getBoundingClientRect(); event.currentTarget.style.setProperty("--px", `${(event.clientX - box.left) / box.width * 100}%`); event.currentTarget.style.setProperty("--py", `${(event.clientY - box.top) / box.height * 100}%`); event.currentTarget.style.setProperty("--rx", `${((event.clientY - box.top) / box.height - .5) * -2}deg`); event.currentTarget.style.setProperty("--ry", `${((event.clientX - box.left) / box.width - .5) * 2}deg`); }} onPointerLeave={event => { event.currentTarget.style.setProperty("--rx", "0deg"); event.currentTarget.style.setProperty("--ry", "0deg"); }}>
          <div className="solution-card-art" style={{ backgroundImage: `url('/images/${card.image}')` }} aria-hidden="true" />
          <div className="solution-card-content"><p className="solution-card-label">{card.label}</p><h3>{card.title}</h3><p className="solution-card-description">{card.description}</p><button type="button" className="solution-expand" aria-expanded={open} aria-controls={`solution-details-${item.id}`} onClick={() => toggle(item.id)}><span aria-hidden="true">{open ? "−" : "↗"}</span><span className="sr-only">{open ? "Fechar detalhes de" : "Ver detalhes de"} {item.title}</span></button></div>
          <div className="solution-annotations" aria-hidden="true">{card.annotations.map(a => <span key={a}>{a}</span>)}</div>
          <div id={`solution-details-${item.id}`} className="solution-card-details" aria-hidden={!open} inert={!open}><div className="solution-details-clip"><div className="solution-details-content"><p>{item.description}</p><ul>{item.applications.map(a => <li key={a}>{a}</li>)}</ul><p>{item.example}</p></div></div></div>
        </article>; })}
      </div>
    </div>
    <span className="story-tail" data-story-tail="laboratory" aria-hidden="true" />
  </section>;
}
