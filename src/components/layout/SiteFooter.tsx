import { navigation } from "@/content/site";
import styles from "@/components/sections/ContactSection.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <a className={styles.brand} href="#inicio" aria-label="Neura Systems, início">
        <svg viewBox="0 0 72 50" aria-hidden="true">
          <defs>
            <linearGradient id="footer-neura-mark" x1="0" x2="1" y1="0" y2="1">
              <stop stopColor="#177cff" /><stop offset=".55" stopColor="#58dfff" /><stop offset="1" stopColor="#1755ff" />
            </linearGradient>
          </defs>
          <path d="M2 29 C16 -4 27 9 40 19 S61 30 70 3 C63 38 48 34 35 24 S15 10 2 29Z" fill="url(#footer-neura-mark)" />
          <path d="M2 47 C14 15 26 21 39 31 S60 42 69 17 C62 47 49 45 35 35 S14 22 2 47Z" fill="#f5f8ff" />
        </svg>
        <span>NEURA<small>SYSTEMS</small></span>
      </a>
      <nav aria-label="Navegação do rodapé">
        {[...navigation, { label: "Contato", href: "#contato" }].map(item => (
          <a key={item.href} href={item.href}>{item.label}</a>
        ))}
      </nav>
      <p>Projeto conceitual</p>
    </footer>
  );
}
