"use client";

import { useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { solutions } from "@/content/site";
import { BrandMark } from "@/components/ui/Brand";
import { SparkIcon } from "@/components/ui/Icons";

const mobileQuery = "(max-width: 899px)";
function subscribeToLayout(callback: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

export function SolutionsSection() {
  const horizontal = useSyncExternalStore(subscribeToLayout, () => window.matchMedia(mobileQuery).matches, () => false);
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const solution = solutions[selected];
  function keyboard(event: KeyboardEvent, index: number) {
    let next = index;
    if (event.key === "ArrowDown" || event.key === "ArrowRight")
      next = (index + 1) % solutions.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft")
      next = (index + solutions.length - 1) % solutions.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = solutions.length - 1;
    else return;
    event.preventDefault();
    setSelected(next);
    tabs.current[next]?.focus();
  }
  return (
    <section
      id="solucoes"
      className="solutions section-space"
      aria-labelledby="solutions-title"
    >
      <div className="shell">
        <div className="section-heading" data-reveal>
          <p className="eyebrow">POSSIBILIDADES CONCRETAS</p>
          <div className="heading-split">
            <h2 id="solutions-title">
              Grandes ideias.
              <br />
              <span className="text-muted">Aplicações reais.</span>
            </h2>
            <p>
              Cada empresa tem seus desafios.
              <br />A inteligência começa quando a tecnologia encontra o
              contexto certo.
            </p>
          </div>
        </div>
        <div className="solutions-layout" data-reveal>
          <div
            className="solution-tabs"
            role="tablist"
            aria-label="Áreas de solução"
            aria-orientation={horizontal ? "horizontal" : "vertical"}
          >
            {solutions.map((item, i) => (
              <button
                key={item.id}
                ref={(element) => {
                  tabs.current[i] = element;
                }}
                type="button"
                role="tab"
                id={`solution-tab-${item.id}`}
                aria-controls={`solution-panel-${item.id}`}
                aria-selected={selected === i}
                tabIndex={selected === i ? 0 : -1}
                onKeyDown={(event) => keyboard(event, i)}
                onClick={() => setSelected(i)}
              >
                <span
                  className={`solution-glyph glyph-${i}`}
                  aria-hidden="true"
                >
                  <i />
                  <i />
                  <i />
                </span>
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.short}</small>
                </span>
                <span className="tab-plus" aria-hidden="true">
                  {selected === i ? "−" : "+"}
                </span>
              </button>
            ))}
          </div>
          <div
            className="solution-panel"
            id={`solution-panel-${solution.id}`}
            role="tabpanel"
            aria-labelledby={`solution-tab-${solution.id}`}
            tabIndex={0}
            key={solution.id}
          >
            <div
              className={`solution-visual solution-visual-${selected}`}
              aria-hidden="true"
            >
              <div className="visual-grid" />
              <div className="solution-orbit orbit-one" />
              <div className="solution-orbit orbit-two" />
              <div className="solution-orbit orbit-three" />
              <div className="solution-core">
                <BrandMark />
              </div>
              <span className="visual-input">{solution.input}</span>
              <span className="visual-output">{solution.output}</span>
              <span className="visual-node node-left" />
              <span className="visual-node node-right" />
            </div>
            <div className="solution-detail">
              <span className="detail-kicker">
                <SparkIcon /> {solution.process}
              </span>
              <p>{solution.description}</p>
              <ul className="application-tags">
                {solution.applications.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div className="solution-example">
                <span>UMA POSSIBILIDADE</span>
                <p>{solution.example}</p>
              </div>
            </div>
          </div>
        </div>
        <p className="section-footnote">
          Aplicações conceituais. Cada solução começa pela análise do contexto e
          da viabilidade.
        </p>
      </div>
    </section>
  );
}
