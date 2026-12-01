"use client";

import { useEffect } from "react";
import { setupHeroHandoff } from "./HeroHandoff";

export function PageMotion() {
  useEffect(() => {
    let disposed = false;
    let revert: (() => void) | undefined;

    async function setup() {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference) and (width < 740px)", () => setupHeroHandoff(gsap, true));
      media.add("(prefers-reduced-motion: no-preference) and (width >= 740px)", () => setupHeroHandoff(gsap, false));

      media.add("(prefers-reduced-motion: no-preference)", () => {
        for (const seam of gsap.utils.toArray<HTMLElement>("[data-story-seam]")) {
          if (seam.dataset.storySeam === "network") continue;
          const boundary = seam.parentElement;
          if (!boundary) continue;
          const light = seam.querySelector("[data-seam-light]");
          const traces = seam.querySelector("[data-seam-traces]");
          if (!light || !traces) continue;
          const handoff = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: boundary, start: "top 98%", end: "top 12%", scrub: .25,
            },
          })
            .fromTo(seam, { "--arrival": 0 }, { "--arrival": 1, duration: 1 }, 0)
            .fromTo(light, { scaleX: .72, opacity: .14 }, { scaleX: 1, opacity: .74, duration: .58 }, 0)
            .to(light, { opacity: .28, duration: .42 }, .58)
            .fromTo(traces, { y: -13, opacity: .06 }, { y: 4, opacity: .45, duration: .53 }, 0)
            .to(traces, { y: 15, opacity: .15, duration: .47 }, .53);
          const tail = document.querySelector(`[data-story-tail="${seam.dataset.storySeam}"]`);
          if (tail) {
            handoff.fromTo(tail, { "--departure": 0 }, { "--departure": 1, duration: .55 }, 0)
              .to(tail, { "--departure": 0, duration: .45 }, .55);
          }
        }

        const method = document.getElementById("abordagem");
        const route = method?.querySelector("[data-method-route]");
        if (method && route) {
          const stages = method.querySelectorAll("[data-method-step]");
          const header = method.querySelector("header");
          gsap.fromTo(header, { y: 18, opacity: .8 }, {
            y: 0, opacity: 1,
            scrollTrigger: { trigger: method, start: "top 92%", end: "top 54%", scrub: true },
          });
          gsap.fromTo(route, { "--route-progress": 0 }, {
            "--route-progress": 1, ease: "none",
            scrollTrigger: { trigger: route, start: "top 94%", end: "bottom 53%", scrub: true },
          });
          stages.forEach((step, index) => {
            gsap.timeline({
              scrollTrigger: { trigger: step, start: `top ${96 - index * 4}%`, end: `top ${70 - index * 4}%`, scrub: true },
            })
              .fromTo(step, { "--node-energy": .24 }, { "--node-energy": 1, duration: 1 }, 0)
              .fromTo(step.querySelector("[data-method-copy]"), { y: 13, opacity: .83 }, { y: 0, opacity: 1, duration: 1 }, 0);
          });
        }

        // Panels, simulation results and the applications pin can change downstream offsets
        // after their React updates commit. Measure the settled layout, not the old spacer.
        let refreshTimer = 0;
        const observer = new ResizeObserver(() => {
          window.clearTimeout(refreshTimer);
          refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(true), 110);
        });
        document.querySelectorAll("[data-handoff-solutions], #simulacao, #aplicacoes, #abordagem").forEach(element => {
          observer.observe(element);
        });
        return () => {
          observer.disconnect();
          window.clearTimeout(refreshTimer);
        };
      });
      revert = () => media.revert();
    }

    void setup();
    return () => {
      disposed = true;
      revert?.();
    };
  }, []);

  return null;
}
