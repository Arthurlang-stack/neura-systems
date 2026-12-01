type GSAP = typeof import("gsap").gsap;

export function setupHeroHandoff(gsap: GSAP, mobile: boolean) {
  const stage = document.querySelector<HTMLElement>("[data-hero-handoff]");
  const hero = document.getElementById("inicio");
  const solutions = document.querySelector<HTMLElement>("[data-handoff-solutions]");
  const anchor = document.querySelector<HTMLElement>("[data-handoff-anchor]");
  const wrapper = stage?.parentElement;
  if (!stage || !wrapper || !hero || !solutions || !anchor) return;

  const copy = hero.querySelectorAll<HTMLElement>(".hero-copy > *, .hero-note, .hero-redesign-bottom");
  const heading = solutions.querySelector<HTMLElement>(".solutions-heading")!;
  const cards = solutions.querySelectorAll<HTMLElement>(".solution-card");
  const link = location.hash;
  const initialAnchor = link && document.getElementById(link.slice(1));
  // Capture the fragment before pin spacing changes the positions below this stage.
  const restoreAnchor = initialAnchor && initialAnchor !== hero;
  stage.dataset.handoffActive = "";
  if (mobile) wrapper.dataset.handoffSticky = "";
  const distance = () => mobile
    ? parseFloat(getComputedStyle(wrapper, "::after").height)
    : Math.round(window.innerHeight * 2.1);

  function placeAnchor(offset: number) {
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    anchor!.style.top = `${Math.round(offset + padding)}px`;
  }

  placeAnchor(distance());
  solutions.removeAttribute("id");
  anchor.id = "solucoes";

  function sync(progress: number) {
    stage!.dataset.handoffProgress = progress.toFixed(3);
    hero!.inert = progress >= .25;
    solutions!.inert = progress < .995;
  }

  const sequence = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: mobile ? wrapper : stage,
      start: "top top",
      end: () => `+=${distance()}`,
      pin: !mobile,
      scrub: true,
      refreshPriority: 20,
      invalidateOnRefresh: true,
      onRefresh: self => {
        placeAnchor(self.end - self.start);
        sync(self.progress);
      },
    },
    onUpdate: () => sync(sequence.progress()),
  });

  sequence.to(copy, {
    y: index => -55 - (index % 4) * 17,
    opacity: 0,
    duration: .18,
    stagger: { amount: .07 },
  }, 0);
  sequence.to(hero, { "--scroll": 1, duration: .25, ease: "power1.inOut" }, .25);
  sequence.fromTo(stage, { "--handoff-mask": 0 }, { "--handoff-mask": 1, duration: .25, ease: "power2.inOut" }, .50);
  sequence.to(stage, { "--handoff-flare": .9, duration: .095 }, .53)
    .to(stage, { "--handoff-flare": 0, duration: .14 }, .635);
  sequence.fromTo(heading, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: .14, ease: "power2.out" }, .75);

  cards.forEach((card, index) => {
    const start = .766 + index * .032;
    sequence.fromTo(card, {
      opacity: 0, "--entry-y": `${48 + 13 * index}px`, "--entry-z": `${-44 - 15 * index}px`,
    }, {
      opacity: 1, "--entry-y": "0px", "--entry-z": "0px", duration: 1 - start, ease: "power2.out",
    }, start);
  });
  sync(sequence.progress());

  function reachMobileSolutions() {
    if (!mobile || location.hash !== "#solucoes") return;
    const trigger = sequence.scrollTrigger;
    if (trigger) window.scrollTo({ top: Math.ceil(trigger.end), behavior: "instant" });
  }
  if (mobile) window.addEventListener("hashchange", reachMobileSolutions);

  const frame = requestAnimationFrame(() => {
    sequence.scrollTrigger?.refresh();
    if (mobile && location.hash === "#solucoes") reachMobileSolutions();
    else if (restoreAnchor && location.hash === link) (link === "#solucoes" ? anchor : initialAnchor).scrollIntoView({ behavior: "instant" });
  });

  return () => {
    cancelAnimationFrame(frame);
    if (mobile) window.removeEventListener("hashchange", reachMobileSolutions);
    delete wrapper.dataset.handoffSticky;
    delete stage.dataset.handoffActive;
    delete stage.dataset.handoffProgress;
    anchor.style.removeProperty("top");
    anchor.removeAttribute("id");
    solutions.id = "solucoes";
    hero.inert = false;
    solutions.inert = false;
  };
}
