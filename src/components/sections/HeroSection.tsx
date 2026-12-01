"use client";

export function HeroSection() {
  return (
    <section className="hero hero-redesign" id="inicio" aria-labelledby="hero-title" onPointerMove={(event) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const box = event.currentTarget.getBoundingClientRect();
      event.currentTarget.style.setProperty("--mx", `${(event.clientX - box.left) / box.width - .5}`);
      event.currentTarget.style.setProperty("--my", `${(event.clientY - box.top) / box.height - .5}`);
    }}>
      <div className="hero-art" aria-hidden="true" />
      <div className="shell hero-main">
        <div className="hero-copy">
          <p className="hero-kicker"><span /> INTELIGÊNCIA ARTIFICIAL APLICADA</p>
          <h1 id="hero-title">Inteligência que<br /> transforma o<br /> futuro.</h1>
          <p className="hero-description">Conectamos inteligência artificial, automação<br className="desktop-break" /> e dados para resolver desafios reais de negócios.</p>
          <div className="hero-actions">
            <a className="hero-primary" href="#solucoes" onPointerMove={(event) => { const rect = event.currentTarget.getBoundingClientRect(); event.currentTarget.style.setProperty("--x", `${event.clientX - rect.left}px`); event.currentTarget.style.setProperty("--y", `${event.clientY - rect.top}px`); }}>Explore nossas soluções <span aria-hidden="true">↗</span></a>
            <a className="hero-secondary" href="#tecnologias">Conheça a tecnologia <span aria-hidden="true">⟶</span></a>
          </div>
        </div>
        <div className="hero-note note-top" aria-hidden="true">REDE NEURO-SIMBÓLICA<br />Φ = f₀(x, s)<span /></div>
        <div className="hero-note note-right" aria-hidden="true">NEURAL<br />SIMBÓLICO<br />DADOS</div>
        <div className="hero-note note-bottom" aria-hidden="true">INFERÊNCIA HÍBRIDA<br />P(y | x, s)<span /></div>
      </div>
      <div className="shell hero-redesign-bottom"><p><b>01</b><span>/</span> INTELIGÊNCIA EM MOVIMENTO</p><a href="#solucoes" className="hero-scroll"><i />ROLE PARA EXPLORAR</a><span className="hero-ticks" aria-hidden="true">╵ ╵ ╵ ╵ ╵ ╵ ╵ ╵ ╵</span></div>
    </section>
  );
}
