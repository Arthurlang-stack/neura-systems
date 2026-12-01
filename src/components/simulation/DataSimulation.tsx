"use client";

import dynamic from "next/dynamic";
import {
  useCallback, useEffect, useReducer, useRef, useState, useSyncExternalStore,
  type PointerEvent,
} from "react";
import { scenarios } from "@/content/simulation-scenarios";
import { initialState, simulationReducer, summarize, type ScenarioId } from "@/lib/simulation";
import { layers, nodes } from "./lab-nodes";
import type { LabView } from "./NeuralLabScene";
import styles from "./NeuralLab.module.css";

const Scene = dynamic(() => import("./NeuralLabScene"), { ssr: false });
const defaultView = { yaw: -.07, pitch: .08, zoom: 1 };
const defaultNode = "2-2";
const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeMotion(callback: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

export function DataSimulation() {
  const [state, dispatch] = useReducer(simulationReducer, { ...initialState, scenario: "documentos" });
  const [selected, setSelected] = useState(defaultNode);
  const [view, setView] = useState<LabView>(defaultView);
  const [webgl, setWebgl] = useState<"checking" | "available" | "unavailable">("checking");
  const [visible, setVisible] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => true);
  const scenario = scenarios.find(item => item.id === state.scenario)!;
  const summary = summarize(scenario.records);
  const node = nodes.find(item => item.id === selected)!;
  const layer = layers[node.layer];
  const running = state.status === "running";
  const completed = state.status === "complete";
  const active = state.status === "idle" ? -1 : Math.min(state.step, layers.length - 1);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => dispatch({ type: "tick" }), 1150);
    return () => window.clearTimeout(timer);
  }, [running, state.step, state.scenario]);

  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
      if (!inView) return;
      setWebgl(current => current === "checking"
        ? (document.createElement("canvas").getContext("webgl2") ? "available" : "unavailable")
        : current);
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const onReady = useCallback((canvas: HTMLCanvasElement) => {
    canvas.addEventListener("webglcontextlost", () => setWebgl("unavailable"), { once: true });
  }, []);

  const onSelect = useCallback((id: string) => {
    if (!drag.current?.moved) setSelected(id);
  }, []);

  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
  }

  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (!current.moved && Math.hypot(dx, dy) < 5) return;
    if (!current.moved) {
      current.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    current.x = event.clientX;
    current.y = event.clientY;
    setView(previous => ({
      ...previous,
      yaw: Math.max(-.95, Math.min(.95, previous.yaw - dx * .009)),
      pitch: Math.max(-.55, Math.min(.62, previous.pitch + dy * .009)),
    }));
  }

  function reset() {
    dispatch({ type: "reset" });
    setSelected(defaultNode);
    setView(defaultView);
    drag.current = null;
  }

  const announcement = completed
    ? `Simulação concluída. ${summary.total} registros organizados.`
    : active < 0
      ? "Escolha um cenário e execute a simulação."
      : `${running ? "Etapa atual" : "Simulação pausada"}: ${layers[active].name}.`;

  return (
    <div className={styles.lab}>
      <div className={styles.controls}>
        <label className={styles.field}>
          Cenário
          <select value={state.scenario} onChange={event => {
            dispatch({ type: "scenario", scenario: event.target.value as ScenarioId });
            setSelected(defaultNode);
          }}>
            {scenarios.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <button type="button" className={styles.run} onClick={() => dispatch({ type: running ? "pause" : "start" })}>
          {running ? "Pausar simulação" : state.status === "paused" ? "Continuar simulação" : "Executar simulação"}
        </button>
        <button type="button" className={styles.reset} onClick={reset}>
          <span aria-hidden="true">↻</span> Reiniciar
        </button>
        <p className={styles.badge}>Simulação demonstrativa</p>
        <p className={styles.scenario} key={scenario.id}>{scenario.description}</p>
      </div>

      <div className={styles.network}>
        <div className={styles.layerLabels} aria-hidden="true">
          {layers.map(item => <span key={item.name}>Camada de <b>{item.name}</b></span>)}
        </div>
        <div
          className={styles.viewport}
          data-lab-viewport
          ref={viewport}
          aria-hidden="true"
          onPointerDown={pointerDown}
          onPointerMove={pointerMove}
          onPointerUp={event => {
            // Keep a completed drag distinct from the click synthesized on release.
            if (!drag.current?.moved && drag.current?.id === event.pointerId) drag.current = null;
          }}
          onPointerCancel={() => { drag.current = null; }}
          onPointerLeave={event => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) drag.current = null;
          }}
        >
          {webgl === "available" ? (
            <Scene {...{ view, selected, active, running, reduced, visible, onSelect, onReady }} />
          ) : (
            <div className={styles.fallback}>
              {layers.map(item => <span key={item.name}>{item.name}</span>)}
            </div>
          )}
        </div>
        {webgl === "available" ? (
          <div className={styles.viewTools}>
            <span>Arraste para girar · Clique em um nó</span>
            <button type="button" aria-label="Afastar rede" disabled={view.zoom <= .75} onClick={() => setView(value => ({ ...value, zoom: Math.max(.75, value.zoom - .15) }))}>−</button>
            <button type="button" aria-label="Aproximar rede" disabled={view.zoom >= 1.6} onClick={() => setView(value => ({ ...value, zoom: Math.min(1.6, value.zoom + .15) }))}>+</button>
            <button type="button" aria-label="Restaurar vista da rede" onClick={() => setView(defaultView)}>↺</button>
          </div>
        ) : webgl === "unavailable" ? <p className={styles.fallbackMessage}>Visualização 3D indisponível. Explore os nós pelo seletor.</p> : null}
        <ol className={styles.stages} aria-label="Etapas do processamento">
          {layers.map((item, index) => (
            <li key={item.name} aria-current={index === active ? "step" : undefined} data-done={state.step > index} data-running={running}>
              {item.name}
            </li>
          ))}
        </ol>
        <p className={styles.status} role="status" aria-atomic="true">{announcement}</p>
      </div>

      <aside className={styles.inspector} aria-label="Informações do nó">
        <label className={styles.field}>
          Nó selecionado
          <select value={selected} onChange={event => setSelected(event.target.value)}>
            {layers.map((item, index) => (
              <optgroup key={item.name} label={item.name}>
                {nodes.filter(entry => entry.layer === index).map(entry => (
                  <option key={entry.id} value={entry.id}>{entry.number} · {entry.label}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <dl className={styles.nodeInfo} aria-live="polite">
          <div><dt>Camada</dt><dd>{layer.name}</dd></div>
          <div><dt>Função</dt><dd>{node.label}</dd></div>
          <div><dt>Papel</dt><dd>{layer.role}</dd></div>
        </dl>
      </aside>

      {completed && (
        <div className={styles.result}>
          <h3>Resultado · {scenario.label}</h3>
          <p>{summary.total} registros organizados. {summary.review} {summary.review === 1 ? "registro indicado" : "registros indicados"} para revisão humana.</p>
          <ul aria-label="Distribuição por categoria">
            {summary.categories.map(category => <li key={category.name}>{category.name} <b>{category.count}</b></li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
