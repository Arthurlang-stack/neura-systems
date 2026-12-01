"use client";

import { useEffect, useRef, useState } from "react";
import { navigation } from "@/content/site";


export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 900px)");
    const close = () => setOpen(false);
    query.addEventListener("change", close);
    return () => query.removeEventListener("change", close);
  }, []);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    }
    function outside(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);

  return (
    <header className="site-header" ref={header}>
      <div className="shell header-inner">
        <a className="hero-brand" href="#inicio" aria-label="Neura Systems, início"><svg viewBox="0 0 72 50" aria-hidden="true"><defs><linearGradient id="neura-mark" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#177cff"/><stop offset=".55" stopColor="#58dfff"/><stop offset="1" stopColor="#1755ff"/></linearGradient></defs><path d="M2 29 C16 -4 27 9 40 19 S61 30 70 3 C63 38 48 34 35 24 S15 10 2 29Z" fill="url(#neura-mark)"/><path d="M2 47 C14 15 26 21 39 31 S60 42 69 17 C62 47 49 45 35 35 S14 22 2 47Z" fill="#f5f8ff"/></svg><span>NEURA<small>SYSTEMS</small></span></a>
        <nav className="desktop-nav" aria-label="Navegação principal">
          {navigation.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <a className="header-contact" href="#contato">
          Fale conosco
        </a>
        <button
          ref={button}
          className="menu-toggle"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-controls="menu-mobile"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
        </button>
      </div>
      <nav
        id="menu-mobile"
        className="mobile-nav"
        aria-label="Navegação móvel"
        hidden={!open}
        onBlur={(event) => {
          if (
            !event.currentTarget.contains(event.relatedTarget) &&
            event.relatedTarget !== button.current
          )
            setOpen(false);
        }}
      >
        {[...navigation, { label: "Vamos conversar", href: "#contato" }].map(
          (item) => (
            <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </a>
          ),
        )}
      </nav>
    </header>
  );
}
