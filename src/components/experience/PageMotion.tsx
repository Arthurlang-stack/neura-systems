"use client";

import { useEffect } from "react";

export function PageMotion() {
  useEffect(() => {
    let disposed = false;
    let revert: (() => void) | undefined;
    async function setup() {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        // Content is visible by default; enhancement never gates access to text.
        gsap.from(".hero-copy > *", {
          y: 28,
          opacity: 0.25,
          duration: 1.15,
          stagger: 0.11,
          ease: "power3.out",
          clearProps: "all",
        });
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
          gsap.from(element, {
            y: 35,
            duration: 1,
            ease: "power3.out",
            clearProps: "all",
            scrollTrigger: { trigger: element, start: "top 94%", once: true },
          });
        });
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
