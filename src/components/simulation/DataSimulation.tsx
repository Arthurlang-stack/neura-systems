"use client";

import { useEffect, useReducer } from "react";
import { scenarios } from "@/content/simulation-scenarios";
import {
  initialState,
  simulationReducer,
  stages,
  summarize,
  type ScenarioId,
} from "@/lib/simulation";
import { CheckIcon, PlayIcon } from "@/components/ui/Icons";

export function DataSimulation() {
  const [state, dispatch] = useReducer(simulationReducer, initialState);
  const scenario = scenarios.find((item) => item.id === state.scenario)!;
  const summary = summarize(scenario.records);
  const completed = state.status === "complete";
  const organized = state.step >= 2;
  const classified = state.step >= 3;

  useEffect(() => {
    if (state.status !== "running") return;
    const timer = window.setTimeout(() => dispatch({ type: "tick" }), 1150);
    return () => window.clearTimeout(timer);
  }, [state.status, state.step]);

  const announcement = completed
    ? `Simulação concluída. ${summary.total} registros organizados. ${summary.review} para revisão humana.`
    : state.status === "idle"
      ? "Escolha um cenário e inicie a simulação."
      : state.status === "paused"
        ? `Simulação pausada na etapa ${stages[Math.min(state.step, 3)]}.`
        : `Processando: ${stages[Math.min(state.step, 3)]}.`;

  return (
    <div className="simulation-workspace" data-reveal>
      <div className="simulation-toolbar">
        <div className="simulation-label">
          <span className="simulation-dot" aria-hidden="true" /> AMBIENTE
          DEMONSTRATIVO
        </div>
        <label className="scenario-select">
          Cenário
          <select
            value={state.scenario}
            onChange={(event) =>
              dispatch({
                type: "scenario",
                scenario: event.target.value as ScenarioId,
              })
            }
          >
            {scenarios.map((item) => (
              <option value={item.id} key={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="simulation-intro">
        <h3>{scenario.description}</h3>
        <p>
          Simulação demonstrativa — dados fictícios, sem processamento por IA
          real.
        </p>
      </div>
      <ol className="processing-pipeline" aria-label="Etapas do processamento">
        {stages.map((stage, index) => (
          <li
            key={stage}
            className={`${state.step > index ? "is-done" : ""} ${state.step === index && state.status !== "idle" && !completed ? "is-current" : ""}`}
            aria-current={
              state.step === index && !completed && state.status !== "idle"
                ? "step"
                : undefined
            }
          >
            <span className="pipeline-node">
              {state.step > index ? (
                <CheckIcon />
              ) : (
                <span
                  className={`pipeline-symbol symbol-${index}`}
                  aria-hidden="true"
                />
              )}
            </span>
            <span>{stage}</span>
            <small>
              {state.step > index
                ? "Concluído"
                : state.step === index && state.status === "running"
                  ? "Em andamento"
                  : state.step === index && state.status === "paused"
                    ? "Pausado"
                    : "Aguardando"}
            </small>
          </li>
        ))}
      </ol>
      <div className="simulation-content">
        <div className="sample-data">
          <div className="data-heading">
            <h4>Dados de entrada</h4>
            <span>{summary.total} registros de exemplo</span>
          </div>
          <ul className="record-list">
            {scenario.records.map((record, index) => (
              <li
                key={record.id}
                className={state.step >= 1 ? "is-received" : ""}
              >
                <span className="record-id">{record.id}</span>
                <div>
                  <p>{record.text}</p>
                  <span
                    className={`record-category ${organized ? "is-classified" : ""}`}
                  >
                    {organized ? record.category : "Aguardando organização"}
                  </span>
                </div>
                <span
                  className={`record-state ${classified ? "is-visible" : ""}`}
                  role={classified ? "img" : undefined}
                  aria-label={
                    classified
                      ? record.review
                        ? "Revisão humana indicada"
                        : "Organizado"
                      : undefined
                  }
                >
                  {classified ? (
                    record.review ? (
                      <span className="review-mark">!</span>
                    ) : (
                      <CheckIcon />
                    )
                  ) : (
                    <span aria-hidden="true">·</span>
                  )}
                </span>
                <span
                  className="record-line"
                  style={{ "--record-index": index } as React.CSSProperties}
                />
              </li>
            ))}
          </ul>
        </div>
        <div className={`simulation-result ${completed ? "is-complete" : ""}`}>
          <div className="data-heading">
            <h4>O que os dados revelam</h4>
            <span className="result-symbol" aria-hidden="true">
              ✳
            </span>
          </div>
          {completed ? (
            <div className="result-body">
              <div className="result-total">
                <strong>{summary.total.toLocaleString("pt-BR")}</strong>
                <span>
                  registros organizados
                  <br />
                  neste exemplo
                </span>
              </div>
              <div
                className="category-chart"
                aria-label="Distribuição dos registros"
              >
                {summary.categories.map((category) => (
                  <div key={category.name}>
                    <span>{category.name}</span>
                    <b>{category.count}</b>
                    <i
                      style={
                        {
                          "--bar-width": `${(category.count / summary.total) * 100}%`,
                        } as React.CSSProperties
                      }
                    />
                  </div>
                ))}
              </div>
              <p className="review-note">
                <span aria-hidden="true">◇</span>
                {summary.review}{" "}
                {summary.review === 1
                  ? "registro indicado"
                  : "registros indicados"}{" "}
                para revisão humana.
              </p>
              <p className="result-caption">
                Categorias e regras predefinidas para ilustrar o fluxo.
              </p>
            </div>
          ) : (
            <div className="result-placeholder">
              <div className="empty-signal" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
              <p>
                {state.status === "idle"
                  ? "Toda informação tem um próximo passo."
                  : state.status === "paused"
                    ? "Uma pausa para observar o processo."
                    : "Conectando as partes do processo."}
              </p>
              <span>
                {state.status === "idle"
                  ? "Inicie para explorar o caminho dos dados."
                  : "O resultado aparecerá ao concluir as quatro etapas."}
              </span>
            </div>
          )}
        </div>
      </div>
      <div className="simulation-actions">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="button button-primary"
            onClick={() =>
              dispatch({ type: state.status === "running" ? "pause" : "start" })
            }
          >
            <PlayIcon paused={state.status === "running"} />
            {state.status === "running"
              ? "Pausar simulação"
              : state.status === "paused"
                ? "Continuar simulação"
                : completed
                  ? "Simular novamente"
                  : "Iniciar simulação"}
          </button>
          <button
            type="button"
            className="reset-button"
            onClick={() => dispatch({ type: "reset" })}
            disabled={state.status === "idle"}
          >
            Reiniciar
          </button>
        </div>
        <p role="status" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>
      </div>
    </div>
  );
}
