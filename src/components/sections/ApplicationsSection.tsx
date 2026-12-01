"use client";

import dynamic from "next/dynamic";
import { StorySeam } from "@/components/experience/StorySeam";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import styles from "./ApplicationsSection.module.css";

const Scene = dynamic(() => import("./ApplicationsScene"), { ssr: false });
const chapters = [
  {
    area: "Indústria",
    title: ["Antecipe falhas.", "Evite interrupções."],
    description: "Identifique padrões e apoie decisões de manutenção.",
    detail: "O gêmeo digital reúne sinais de vibração e temperatura da linha. A equipe recebe um alerta, inspeciona o equipamento e escolhe quando intervir.",
    system: "Gêmeo digital",
    metric: "Saúde dos ativos",
    value: "98,7%",
    alert: "Falha prevista em 72 h",
    action: "Manutenção recomendada",
    outcome: "Eficiência da linha",
    result: "+14,2%",
  },
  {
    area: "Logística",
    title: ["Acompanhe o fluxo.", "Reduza atrasos."],
    description: "Conecte estoque, pedidos e expedição para identificar gargalos.",
    detail: "Sensores e registros de estoque apontam filas na separação. A operação pode redistribuir pedidos e priorizar remessas com prazo curto.",
    system: "Centro de distribuição",
    metric: "Pedidos no prazo",
    value: "97,4%",
    alert: "Fila na separação",
    action: "Priorizar expedição",
    outcome: "Tempo de despacho",
    result: "−18,0%",
  },
  {
    area: "Financeiro",
    title: ["Identifique desvios.", "Revise com contexto."],
    description: "Cruze sinais de risco e encaminhe transações atípicas para análise.",
    detail: "Regras e padrões de movimentação destacam os casos que merecem atenção. A equipe confere o contexto antes de decidir sobre cada transação.",
    system: "Monitor de transações",
    metric: "Transações avaliadas",
    value: "12,4 mil",
    alert: "Padrão atípico detectado",
    action: "Revisão recomendada",
    outcome: "Tempo de triagem",
    result: "−21,5%",
  },
  {
    area: "Varejo",
    title: ["Entenda a demanda.", "Planeje a reposição."],
    description: "Compare vendas e disponibilidade para repor o estoque no momento certo.",
    detail: "Vendas recentes, sazonalidade e estoque por loja ajudam a estimar a demanda. A equipe compara as projeções antes de aprovar a reposição.",
    system: "Mapa de disponibilidade",
    metric: "Itens disponíveis",
    value: "96,2%",
    alert: "Risco de ruptura",
    action: "Reposição recomendada",
    outcome: "Rupturas no estoque",
    result: "−16,8%",
  },
  {
    area: "Atendimento",
    title: ["Encontre a resposta.", "Mostre a fonte."],
    description: "Busque orientação na base de conhecimento e entregue contexto à equipe.",
    detail: "O assistente consulta documentos internos, indica as fontes e encaminha a sugestão para revisão antes de responder ao cliente.",
    system: "Rede de atendimento",
    metric: "Respostas com fonte",
    value: "92,6%",
    alert: "Caso fora do padrão",
    action: "Encaminhar à equipe",
    outcome: "Tempo de resposta",
    result: "−24,0%",
  },
];

function Filaments() {
  return (
    <svg className={styles.filaments} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-filaments>
      <defs>
        <linearGradient id="application-filament">
          <stop stopColor="#045fb9" stopOpacity=".05" />
          <stop offset=".67" stopColor="#00b7ed" />
          <stop offset="1" stopColor="#0871e7" stopOpacity=".24" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#application-filament)">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M ${650 + i * 38} -30 Q ${1080 + i * 11} ${60 + i * 13} 1190 40 T 1496 85 Q 1560 ${-5 + i * 14} 1680 ${-66 + i * 28}`} opacity={.22 + (i % 4) * .16} />
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={`M -85 ${650 + i * 30} Q 0 ${690 + i * 18} 64 745 Q 156 ${678 + i * 10} 286 749 T ${540 + i * 31} ${760 + i * 13}`} opacity={.21 + (i % 4) * .13} />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M ${155 + i * 70} ${520 - i * 20} C 504 250 528 ${464 - i * 14} 775 285 S 1173 ${461 + i * 17} 1489 ${509 + i * 15}`} opacity={.18 + (i % 3) * .13} />
        ))}
      </g>
      <g fill="#06dcff">
        {[[1190, 40, 6], [1496, 85, 10], [64, 745, 6], [286, 749, 2], [1135, 80, 2], [1383, 23, 2], [410, 402, 3], [713, 327, 3], [1029, 626, 3]].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
      </g>
    </svg>
  );
}

function Diagram({ index }: { index: number }) {
  const components = [
    [2, 3.4, 2.6, 4.6, 3.2, 2.2],
    [3.4, 3.4, 3.4, 3.4, 2.1, 1.5],
    [1.5, 2.2, 3.1, 4.2, 5, 3.6],
    [2.9, 3.2, 3.2, 3.7, 2.1, 2.5],
    [2.4, 2.2, 2.8, 2.5, 2.9, 2.3],
  ][index];
  return (
    <svg className={styles.diagram} viewBox="0 0 760 440" fill="none" aria-hidden="true">
      <path d="M28 289 552 144 732 213 205 378Z" fill="#072137" stroke="#37dfff" />
      <path d="M28 289v22l177 86 527-164v-20M205 378v19" stroke="#1ea5eb" />
      {components.map((height, i) => {
        const x = 84 + i * 98;
        const y = 319 - i * 30 - (i % 2) * 48;
        const top = y - height * 30;
        return (
          <g key={i} stroke="#53def7">
            <path d={`M${x} ${top}l48 -15 50 19 -48 15Z`} fill="#103551" />
            <path d={`M${x} ${top}l50 19v${height * 30}l-50 -20Z`} fill="#0b2b43" />
            <path d={`M${x + 50} ${top + 19}l48 -15v${height * 30}l-48 15Z`} fill="#0c4662" />
            <path d={`M${x + 9} ${top + 24}l32 12m-32 9 32 12m-32 9 32 12`} stroke="#1b95bf" />
          </g>
        );
      })}
    </svg>
  );
}

function Telemetry({ index }: { index: number }) {
  const chapter = chapters[index];
  return (
    <div className={styles.telemetry} data-telemetry aria-label="Indicadores ilustrativos">
      <div className={`${styles.readout} ${styles.blueprint}`}>
        <span>{chapter.system}</span>
        <Diagram index={index} />
      </div>
      <div className={`${styles.readout} ${styles.health}`}>
        <span>{chapter.metric}</span><strong>{chapter.value}</strong>
        <svg viewBox="0 0 62 30" aria-hidden="true">
          {[8, 12, 10, 16, 12, 20, 11, 15, 21, 17, 24, 29].map((height, i) =>
            <path key={i} d={`M${i * 5 + 2} 30v-${height}`} stroke="currentColor" strokeWidth="2" />,
          )}
        </svg>
      </div>
      <div className={`${styles.callout} ${styles.alert}`}><span aria-hidden="true">△</span>{chapter.alert}</div>
      <div className={`${styles.callout} ${styles.action}`}><span aria-hidden="true">⌁</span>{chapter.action}</div>
      <div className={`${styles.readout} ${styles.outcome}`}>
        <span>{chapter.outcome}</span><strong>{chapter.result}</strong>
        <svg viewBox="0 0 102 51" aria-hidden="true" fill="none" stroke="currentColor">
          <path d="M1 48 22 32 40 34 60 23 77 20 99 5v44H1Z" fill="currentColor" fillOpacity=".12" stroke="none" />
          <path d="M1 48 22 32 40 34 60 23 77 20 99 5" strokeWidth="1.7" />
          {[[1,48],[22,32],[40,34],[60,23],[77,20],[99,5]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" fill="currentColor" />)}
        </svg>
      </div>
    </div>
  );
}

export function ApplicationsSection() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const detailId = useId();
  const [position, setPosition] = useState(0);
  const [immersive, setImmersive] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [webgl, setWebgl] = useState(false);
  const [visible, setVisible] = useState(false);
  const [details, setDetails] = useState<number | null>(null);
  const unavailable = useCallback(() => setWebgl(false), []);
  const sceneIndex = Math.round(position);
  const chapter = chapters[sceneIndex];
  const offset = position - sceneIndex;

  useEffect(() => {
    const panel = stage.current;
    if (!panel) return;
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(panel);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    const root = section.current;
    const panel = stage.current;
    if (!root || !panel) return;
    let disposed = false;
    let revert: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void setup(root, panel);
    }, { rootMargin: "900px" });
    // The browser may settle an initial fragment and a ScrollTrigger refresh in either order.
    if (window.location.hash === "#aplicacoes") void setup(root, panel);
    else observer.observe(root);

    async function setup(root: HTMLElement, panel: HTMLElement) {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const small = window.matchMedia("(max-width: 740px)");
        const short = window.matchMedia("(max-height: 660px)");
        const syncSize = () => setMobile(small.matches || short.matches);
        syncSize();
        small.addEventListener("change", syncSize);
        short.addEventListener("change", syncSize);
        setImmersive(true);
        const probe = document.createElement("canvas").getContext("webgl2");
        if (probe) {
          probe.getExtension("WEBGL_lose_context")?.loseContext();
          setWebgl(true);
        }

        const playhead = { position: 0 };
        gsap.to(playhead, {
          position: chapters.length - 1, ease: "none",
          onUpdate: () => setPosition(Math.round(playhead.position * 100) / 100),
          scrollTrigger: {
            trigger: panel,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * (small.matches ? 2.75 : 3.35))}`,
            scrub: .32,
            pin: true,
            refreshPriority: 10,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        return () => {
          small.removeEventListener("change", syncSize);
          short.removeEventListener("change", syncSize);
          if (!disposed) {
            setImmersive(false);
            setWebgl(false);
            setPosition(0);
            setDetails(null);
          }
        };
      }, root);
      revert = () => media.revert();
    }

    return () => {
      disposed = true;
      observer.disconnect();
      revert?.();
    };
  }, []);

  const mix = Math.abs(offset) * 2;
  return (
    <section id="aplicacoes" className={styles.section} aria-labelledby="applications-title" ref={section}>
      <StorySeam tone="applications" />
      <div className={styles.stage} ref={stage} data-motion={immersive ? "" : undefined} data-scene-index={sceneIndex}>
        <div className={styles.environment} style={{ transform: `translate3d(${position * -7}px, ${position * 3}px, 0)` }}>
          <Filaments />
        </div>

        <div className={styles.shell}>
          <header className={styles.heading}>
            <p>04 / Aplicações</p>
            <h2 id="applications-title">Inteligência no<br /> mundo real.</h2>
          </header>

          <div className={styles.art} aria-hidden="true" style={{ opacity: 1 - mix * .22 }}>
            {webgl ? <Scene position={position} mobile={mobile} visible={visible} onUnavailable={unavailable} /> : <Diagram index={sceneIndex} />}
          </div>

          <div
            className={styles.copy}
            data-chapter
            style={{ opacity: 1 - mix * .70, transform: `translate3d(0,${offset * -27}px,0)` }}
          >
            <p className={styles.index}>{String(sceneIndex + 1).padStart(2, "0")} / 05 <span /> {chapter.area}</p>
            <h3>{chapter.title[0]}<br />{chapter.title[1]}</h3>
            <p className={styles.description}>{chapter.description}</p>
            <button
              type="button"
              className={styles.explore}
              aria-expanded={details === sceneIndex}
              aria-controls={detailId}
              onClick={() => setDetails(details === sceneIndex ? null : sceneIndex)}
            >
              {details === sceneIndex ? "Fechar aplicação" : "Explorar aplicação"} <span aria-hidden="true">{details === sceneIndex ? "−" : "↗"}</span>
            </button>
            <p className={styles.detail} id={detailId} hidden={details !== sceneIndex}>{chapter.detail}</p>
          </div>

          <div className={styles.telemetryLayer} style={{ opacity: 1 - mix * .62, transform: `translate3d(${offset * -28}px,${offset * 9}px,0)` }}>
            <Telemetry index={sceneIndex} />
          </div>

          <div className={styles.timeline}>
            <span className={styles.track} aria-hidden="true" />
            <span className={styles.progress} aria-hidden="true" style={{ width: `${10 + position * 20}%` }} />
            <small className={styles.demoLabel}>Dados demonstrativos</small>
            <ol className={styles.steps} aria-label="Cenários de aplicação">
              {chapters.map((item, index) => (
                <li key={item.area} aria-current={index === sceneIndex ? "step" : undefined}>{item.area}</li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {!immersive && (
        <div className={styles.reader} aria-label="Conheça os cinco cenários">
          {chapters.map(item => (
            <details key={item.area}>
              <summary>{item.area} <span>{item.title.join(" ")}</span></summary>
              <p>{item.description} {item.detail}</p>
            </details>
          ))}
        </div>
      )}
      <span className="story-tail" data-story-tail="method" aria-hidden="true" />
    </section>
  );
}
