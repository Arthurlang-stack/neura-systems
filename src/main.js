const codeSamples = {
  js: `<span class="code-key">import</span> { Neura } <span class="code-key">from</span> <span class="code-string">"@neura/sdk"</span>;

<span class="code-key">const</span> neura = <span class="code-key">new</span> <span class="code-function">Neura</span>({
  apiKey: process.env.<span class="code-function">NEURA_API_KEY</span>,
});

<span class="code-comment">// Execute an intelligent workflow</span>
<span class="code-key">const</span> run = <span class="code-key">await</span> neura.flows.<span class="code-function">run</span>({
  flow: <span class="code-string">"agent-router"</span>,
  input: { message: userMessage },
  stream: <span class="code-key">true</span>,
});`,
  python: `<span class="code-key">from</span> neura <span class="code-key">import</span> Neura

neura = <span class="code-function">Neura</span>(
  api_key=os.environ[<span class="code-string">"NEURA_API_KEY"</span>]
)

<span class="code-comment"># Execute an intelligent workflow</span>
run = neura.flows.<span class="code-function">run</span>(
  flow=<span class="code-string">"agent-router"</span>,
  input={<span class="code-string">"message"</span>: user_message},
  stream=<span class="code-key">True</span>,
)`,
  curl: `<span class="code-function">curl</span> -X POST \\
  https://api.neura.systems/v1/flows/run \\
  -H <span class="code-string">"Authorization: Bearer $NEURA_API_KEY"</span> \\
  -H <span class="code-string">"Content-Type: application/json"</span> \\
  -d <span class="code-string">'{
    "flow": "agent-router",
    "input": { "message": "Hello" },
    "stream": true
  }'</span>`,
};

const codeSample = document.querySelector("#code-sample");
const tabs = document.querySelectorAll("[data-lang]");
const toast = document.querySelector(".toast");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function setCode(language) {
  codeSample.innerHTML = codeSamples[language];
  tabs.forEach((tab) => {
    const selected = tab.dataset.lang === language;
    tab.classList.toggle("active", selected);
    tab.setAttribute("aria-selected", String(selected));
  });
}

setCode("js");

tabs.forEach((tab) => tab.addEventListener("click", () => setCode(tab.dataset.lang)));

document.querySelector(".copy-code").addEventListener("click", async () => {
  const selected = document.querySelector("[data-lang].active").dataset.lang;
  const plainCode = codeSample.textContent;

  try {
    await navigator.clipboard.writeText(plainCode);
    showToast(`Exemplo ${selected.toUpperCase()} copiado`);
  } catch {
    showToast("Selecione o código para copiar");
  }
});

const header = document.querySelector("[data-header]");
const menuButton = document.querySelector(".menu-button");
const mobileMenu = document.querySelector("#mobile-menu");

function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Abrir menu");
  mobileMenu.hidden = true;
  document.body.classList.remove("menu-open");
}

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Abrir menu" : "Fechar menu");
  mobileMenu.hidden = isOpen;
  document.body.classList.toggle("menu-open", !isOpen);
});

mobileMenu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
window.addEventListener("resize", () => {
  if (window.innerWidth > 800) closeMenu();
});

function updateHeader() {
  header.classList.toggle("scrolled", window.scrollY > 20);
}

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 },
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const counter = document.querySelector("[data-count]");
const counterObserver = new IntersectionObserver(
  ([entry], observer) => {
    if (!entry.isIntersecting) return;
    const target = Number(counter.dataset.count);
    const start = performance.now();
    const duration = 1200;

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.floor(target * eased).toLocaleString("en-US");
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
    observer.disconnect();
  },
  { threshold: 0.5 },
);

counterObserver.observe(counter);

document.querySelector(".demo-button").addEventListener("click", () => {
  showToast("Demonstração conceitual — nenhuma solicitação foi enviada");
});

document.querySelectorAll('.footer-links a[href="#contact"]').forEach((link) => {
  link.addEventListener("click", () => {
    setTimeout(() => showToast("Link demonstrativo deste projeto conceitual"), 300);
  });
});

// Movimento ambiental: mantém a interface viva sem interferir na interação.
const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
if (!motionQuery.matches && window.matchMedia("(pointer: fine)").matches) {
  let frame;
  window.addEventListener("pointermove", (event) => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      document.documentElement.style.setProperty("--pointer-x", `${(event.clientX / window.innerWidth) * 100}%`);
      document.documentElement.style.setProperty("--pointer-y", `${(event.clientY / window.innerHeight) * 100}%`);
      document.documentElement.style.setProperty("--drift-x", `${(event.clientX / window.innerWidth - 0.5) * 14}px`);
      document.documentElement.style.setProperty("--drift-y", `${(event.clientY / window.innerHeight - 0.5) * 10}px`);
      frame = null;
    });
  }, { passive: true });
}

document.querySelectorAll(".capability, .benefit-grid article, .metrics-kpis article").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const bounds = card.getBoundingClientRect();
    card.style.setProperty("--card-x", `${event.clientX - bounds.left}px`);
    card.style.setProperty("--card-y", `${event.clientY - bounds.top}px`);
  });
});
