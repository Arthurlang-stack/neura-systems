"use client";

import dynamic from "next/dynamic";
import {
  Component,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { NeuralFallback } from "./NeuralFallback";
import { PlayIcon } from "@/components/ui/Icons";

const NeuralScene = dynamic(() => import("./NeuralScene"), { ssr: false });

class SceneBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function NeuralExperience() {
  const container = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(true);
  const [paused, setPaused] = useState(false);
  const [network, setNetwork] = useState(false);
  const handleReady = useCallback(() => setReady(true), []);
  const handleError = useCallback(() => {
    setFailed(true);
    setReady(false);
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    // Keep the static composition as the first paint. Load the scene after the page settles.
    const timer = window.setTimeout(() => {
      const probe = document.createElement("canvas");
      const context = probe.getContext("webgl2");
      if (context) {
        context.getExtension("WEBGL_lose_context")?.loseContext();
        setEnabled(true);
      } else setFailed(true);
    }, 700);
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting && !document.hidden),
      { threshold: 0.05 },
    );
    if (container.current) observer.observe(container.current);
    const visibility = () => {
      const rect = container.current?.getBoundingClientRect();
      setVisible(
        !document.hidden &&
          !!rect &&
          rect.bottom > 0 &&
          rect.top < window.innerHeight,
      );
    };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.clearTimeout(timer);
      query.removeEventListener("change", sync);
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return (
    <div className="neural-experience" ref={container}>
      <div
        className="sculpture-stage"
        role="img"
        aria-label="Escultura abstrata: uma estrutura entrelaçada de conexões azuis representa a união de aprendizado e regras."
      >
        <div className={`sculpture-fallback ${ready ? "is-replaced" : ""}`}>
          <NeuralFallback />
        </div>
        {enabled && !failed && (
          <div
            className={`sculpture-canvas ${ready ? "is-ready" : ""}`}
            aria-hidden="true"
          >
            <SceneBoundary onError={handleError}>
              <NeuralScene
                moving={!reduced && !paused && visible}
                network={network}
                onReady={handleReady}
                onLost={handleError}
              />
            </SceneBoundary>
          </div>
        )}
        <span className="sculpture-cross cross-a" aria-hidden="true">
          +
        </span>
        <span className="sculpture-cross cross-b" aria-hidden="true">
          +
        </span>
      </div>
      <div className="sculpture-annotation annotation-a" aria-hidden="true">
        <span className="annotation-line" />
        <span>
          Aprendizado
          <br />
          <b>Conexões que evoluem</b>
        </span>
      </div>
      <div className="sculpture-annotation annotation-b" aria-hidden="true">
        <span>
          Estrutura
          <br />
          <b>Regras que orientam</b>
        </span>
        <span className="annotation-line" />
      </div>
      <div className="sculpture-controls">
        {ready && (
          <>
            <button
              type="button"
              aria-pressed={network}
              onClick={() => setNetwork(!network)}
            >
              <span className="network-icon" aria-hidden="true">
                ◇
              </span>
              {network ? "Ver superfície" : "Ver conexões"}
            </button>
            {!reduced && (
              <button
                type="button"
                aria-label={
                  paused
                    ? "Retomar movimento da escultura"
                    : "Pausar movimento da escultura"
                }
                onClick={() => setPaused(!paused)}
              >
                <PlayIcon paused={!paused} />
              </button>
            )}
          </>
        )}
        {failed && <span className="static-note">Visualização estática</span>}
      </div>
    </div>
  );
}
