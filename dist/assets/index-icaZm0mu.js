(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))c(n);new MutationObserver(n=>{for(const s of n)if(s.type==="childList")for(const a of s.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&c(a)}).observe(document,{childList:!0,subtree:!0});function o(n){const s={};return n.integrity&&(s.integrity=n.integrity),n.referrerPolicy&&(s.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?s.credentials="include":n.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function c(n){if(n.ep)return;n.ep=!0;const s=o(n);fetch(n.href,s)}})();const E={js:`<span class="code-key">import</span> { Neura } <span class="code-key">from</span> <span class="code-string">"@neura/sdk"</span>;

<span class="code-key">const</span> neura = <span class="code-key">new</span> <span class="code-function">Neura</span>({
  apiKey: process.env.<span class="code-function">NEURA_API_KEY</span>,
});

<span class="code-comment">// Execute an intelligent workflow</span>
<span class="code-key">const</span> run = <span class="code-key">await</span> neura.flows.<span class="code-function">run</span>({
  flow: <span class="code-string">"agent-router"</span>,
  input: { message: userMessage },
  stream: <span class="code-key">true</span>,
});`,python:`<span class="code-key">from</span> neura <span class="code-key">import</span> Neura

neura = <span class="code-function">Neura</span>(
  api_key=os.environ[<span class="code-string">"NEURA_API_KEY"</span>]
)

<span class="code-comment"># Execute an intelligent workflow</span>
run = neura.flows.<span class="code-function">run</span>(
  flow=<span class="code-string">"agent-router"</span>,
  input={<span class="code-string">"message"</span>: user_message},
  stream=<span class="code-key">True</span>,
)`,curl:`<span class="code-function">curl</span> -X POST \\
  https://api.neura.systems/v1/flows/run \\
  -H <span class="code-string">"Authorization: Bearer $NEURA_API_KEY"</span> \\
  -H <span class="code-string">"Content-Type: application/json"</span> \\
  -d <span class="code-string">'{
    "flow": "agent-router",
    "input": { "message": "Hello" },
    "stream": true
  }'</span>`},f=document.querySelector("#code-sample"),y=document.querySelectorAll("[data-lang]"),l=document.querySelector(".toast");let m;function i(e){l.textContent=e,l.classList.add("show"),clearTimeout(m),m=setTimeout(()=>l.classList.remove("show"),2800)}function g(e){f.innerHTML=E[e],y.forEach(t=>{const o=t.dataset.lang===e;t.classList.toggle("active",o),t.setAttribute("aria-selected",String(o))})}g("js");y.forEach(e=>e.addEventListener("click",()=>g(e.dataset.lang)));document.querySelector(".copy-code").addEventListener("click",async()=>{const e=document.querySelector("[data-lang].active").dataset.lang,t=f.textContent;try{await navigator.clipboard.writeText(t),i(`Exemplo ${e.toUpperCase()} copiado`)}catch{i("Selecione o código para copiar")}});const b=document.querySelector("[data-header]"),r=document.querySelector(".menu-button"),u=document.querySelector("#mobile-menu");function h(){r.setAttribute("aria-expanded","false"),r.setAttribute("aria-label","Abrir menu"),u.hidden=!0,document.body.classList.remove("menu-open")}r.addEventListener("click",()=>{const e=r.getAttribute("aria-expanded")==="true";r.setAttribute("aria-expanded",String(!e)),r.setAttribute("aria-label",e?"Abrir menu":"Fechar menu"),u.hidden=e,document.body.classList.toggle("menu-open",!e)});u.querySelectorAll("a").forEach(e=>e.addEventListener("click",h));window.addEventListener("resize",()=>{window.innerWidth>800&&h()});function w(){b.classList.toggle("scrolled",window.scrollY>20)}w();window.addEventListener("scroll",w,{passive:!0});const L=new IntersectionObserver((e,t)=>{e.forEach(o=>{o.isIntersecting&&(o.target.classList.add("visible"),t.unobserve(o.target))})},{threshold:.12});document.querySelectorAll(".reveal").forEach(e=>L.observe(e));const d=document.querySelector("[data-count]"),A=new IntersectionObserver(([e],t)=>{if(!e.isIntersecting)return;const o=Number(d.dataset.count),c=performance.now(),n=1200;function s(a){const p=Math.min((a-c)/n,1),v=1-Math.pow(1-p,3);d.textContent=Math.floor(o*v).toLocaleString("en-US"),p<1&&requestAnimationFrame(s)}requestAnimationFrame(s),t.disconnect()},{threshold:.5});A.observe(d);document.querySelector(".demo-button").addEventListener("click",()=>{i("Demonstração conceitual — nenhuma solicitação foi enviada")});document.querySelectorAll('.footer-links a[href="#contact"]').forEach(e=>{e.addEventListener("click",()=>{setTimeout(()=>i("Link demonstrativo deste projeto conceitual"),300)})});const S=window.matchMedia("(prefers-reduced-motion: reduce)");if(!S.matches&&window.matchMedia("(pointer: fine)").matches){let e;window.addEventListener("pointermove",t=>{e||(e=requestAnimationFrame(()=>{document.documentElement.style.setProperty("--pointer-x",`${t.clientX/window.innerWidth*100}%`),document.documentElement.style.setProperty("--pointer-y",`${t.clientY/window.innerHeight*100}%`),document.documentElement.style.setProperty("--drift-x",`${(t.clientX/window.innerWidth-.5)*14}px`),document.documentElement.style.setProperty("--drift-y",`${(t.clientY/window.innerHeight-.5)*10}px`),e=null}))},{passive:!0})}document.querySelectorAll(".capability, .benefit-grid article, .metrics-kpis article").forEach(e=>{e.addEventListener("pointermove",t=>{const o=e.getBoundingClientRect();e.style.setProperty("--card-x",`${t.clientX-o.left}px`),e.style.setProperty("--card-y",`${t.clientY-o.top}px`)})});
