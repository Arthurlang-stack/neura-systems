"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { StorySeam } from "@/components/experience/StorySeam";
import { DemoContactForm } from "@/components/forms/DemoContactForm";
import { mountContactFilaments } from "@/components/experience/ContactFilaments";
import styles from "./ContactSection.module.css";

const subscribe = () => () => {};

export function ContactSection({ children }: { children: React.ReactNode }) {
  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const cursor = useRef({ x: 0, y: 0 });
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const [formVersion, setFormVersion] = useState(0);

  useEffect(() => {
    const root = scene.current;
    const surface = canvas.current;
    if (!root || !surface) return;

    const frame = { progress: 1, x: 0, y: 0 };
    const requestPaint = () => surface.dispatchEvent(new Event("contact-frame"));
    const cleanup = mountContactFilaments(surface, () => frame);
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let revert: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void animate(root);
    }, { rootMargin: "180px" });
    observer.observe(root);

    async function animate(container: HTMLDivElement) {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const progress = { value: 0 };
        gsap.timeline({
          scrollTrigger: { trigger: container, start: "top 91%", end: "top 5%", scrub: .32 },
        })
          .from(container.querySelectorAll("[data-contact-line]"), { opacity: .44, yPercent: 26, duration: .57, stagger: .12 }, .1)
          .from(container.querySelectorAll("[data-contact-copy]"), { opacity: .46, y: 16, duration: .39, stagger: .09 }, .23)
          .to(progress, {
            value: 1,
            ease: "power1.inOut",
            duration: 1.05,
            onUpdate: () => { frame.progress = progress.value; requestPaint(); },
          }, 0);

        const move = () => gsap.to(frame, {
          ...cursor.current, duration: .55, ease: "power3.out", overwrite: "auto", onUpdate: requestPaint,
        });
        container.addEventListener("contact-pointer", move);
        return () => {
          container.removeEventListener("contact-pointer", move);
          gsap.killTweensOf(frame);
          Object.assign(frame, { progress: 1, x: 0, y: 0 });
          requestPaint();
        };
      }, container);
      revert = () => media.revert();
    }

    function resetCursor() {
      cursor.current = { x: 0, y: 0 };
      root?.dispatchEvent(new Event("contact-pointer"));
    }
    mediaQuery.addEventListener("change", resetCursor);
    return () => {
      disposed = true;
      observer.disconnect();
      mediaQuery.removeEventListener("change", resetCursor);
      revert?.();
      cleanup();
    };
  }, []);

  function moveScene(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    cursor.current = {
      x: (event.clientX - bounds.left) / bounds.width * 2 - 1,
      y: (event.clientY - bounds.top) / bounds.height * 2 - 1,
    };
    event.currentTarget.dispatchEvent(new Event("contact-pointer"));
  }

  function moveButton(event: PointerEvent<HTMLSpanElement>) {
    if (event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    const style = event.currentTarget.style;
    style.setProperty("--px", `${x * 100}%`);
    style.setProperty("--py", `${y * 100}%`);
    style.setProperty("--mag-x", `${(x - .5) * 16}px`);
    style.setProperty("--mag-y", `${(y - .5) * 10}px`);
  }

  return (
    <div className={styles.scene} ref={scene} onPointerMove={moveScene} onPointerLeave={event => {
      cursor.current = { x: 0, y: 0 };
      event.currentTarget.dispatchEvent(new Event("contact-pointer"));
    }}>
      <StorySeam tone="contact" />
      <canvas ref={canvas} className={styles.filaments} aria-hidden="true" />
      <section className={styles.section} id="contato" aria-labelledby="contact-title">
        <p className={styles.index}><strong>05</strong> / VAMOS CONSTRUIR O FUTURO</p>
        <div className={styles.copy}>
          <h2 id="contact-title">
            <span><span data-contact-line>O próximo avanço</span></span>{" "}
            <span><span data-contact-line>começa com uma conversa.</span></span>
          </h2>
          <p data-contact-copy>Transforme desafios complexos em soluções inteligentes.</p>
          <div className={styles.actions} data-contact-copy>
            <span className={styles.magnet} onPointerMove={moveButton} onPointerLeave={event => {
              event.currentTarget.style.removeProperty("--mag-x");
              event.currentTarget.style.removeProperty("--mag-y");
            }}>
              <button
                type="button"
                ref={opener}
                disabled={!hydrated}
                className={styles.primary}
                aria-haspopup="dialog"
                aria-controls="contact-dialog"
                onClick={() => {
                  dialog.current?.showModal();
                  dialog.current?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
                }}
              >
                Iniciar uma conversa
                <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
                  <path d="M4 24 24 4M8 4h16v16" stroke="currentColor" strokeWidth="2" />
                </svg>
              </button>
            </span>
            <a className={styles.secondary} href="#solucoes">Conheça nossas soluções</a>
            <noscript><p className={styles.unavailable}>Ative o JavaScript para experimentar o formulário demonstrativo.</p></noscript>
          </div>
        </div>
      </section>
      {children}

      <dialog
        id="contact-dialog"
        className={styles.dialog}
        ref={dialog}
        aria-labelledby="contact-dialog-title"
        onClose={() => {
          setFormVersion(version => version + 1);
          opener.current?.focus({ preventScroll: true });
        }}
        onClick={event => {
          if (event.target === event.currentTarget) {
            const bounds = event.currentTarget.getBoundingClientRect();
            if (event.clientX < bounds.left || event.clientX > bounds.right ||
                event.clientY < bounds.top || event.clientY > bounds.bottom) event.currentTarget.close();
          }
        }}
      >
        <button type="button" className={styles.close} onClick={() => dialog.current?.close()} aria-label="Fechar formulário">×</button>
        <h3 id="contact-dialog-title">Iniciar uma conversa</h3>
        <DemoContactForm key={formVersion} />
      </dialog>
    </div>
  );
}
