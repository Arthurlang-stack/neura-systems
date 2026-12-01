# Neura Systems

Landing page conceitual de uma empresa brasileira fictícia de inteligência artificial, automação empresarial e análise de dados. Reformulação desenvolvida na branch `redesign`, com uma identidade inspirada na combinação de aprendizado e regras da IA neuro-simbólica.

## Executar localmente

Use Node.js 24 (definido em `.nvmrc`) e npm. As dependências já instaladas podem ser usadas diretamente; em um checkout novo:

```sh
nvm use
npm ci
npm run dev
```

Abra **http://localhost:3000**. Se não usa nvm, instale uma versão de Node compatível com `package.json` antes de executar os comandos npm.

Para visualizar a versão otimizada:

```sh
npm run build
npm start
```

O servidor de produção também usa a porta 3000. Encerre o servidor de desenvolvimento antes de iniciá-lo, ou use `npm start -- --port 3001`.

## Verificações

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm exec playwright install chromium
npm run test:e2e
```

Os testes de navegador iniciam o servidor de produção automaticamente quando não existe um servidor na porta 3000. Execute o build antes deles e evite reutilizar um servidor de outra aplicação. Em Linux, o Playwright pode solicitar bibliotecas do sistema; consulte a mensagem do instalador se isso ocorrer.

Os testes cobrem desktop e celular, teclado, menu, soluções, pausa e reinício da simulação, troca de cenário, validação e descarte dos dados do formulário, ausência de transmissão, movimento reduzido, leitura sem JavaScript, controles 3D, perda do contexto WebGL e auditoria de acessibilidade com axe. Capturas ficam em `test-results/`, ignorado pelo Git. Auditorias automatizadas complementam a revisão manual; não representam certificação de acessibilidade.

## O que a experiência faz

- Hero com escultura procedural em Three.js, controle de movimento e alternância entre superfície e conexões.
- Soluções exploráveis por clique e teclado.
- Simulação com três cenários locais e quatro etapas: receber, organizar, aplicar regras e apresentar.
- Resultado calculado a partir de registros predefinidos, incluindo indicação de revisão humana.
- Apresentação de tecnologias, aplicações e uma abordagem de trabalho conceitual.
- Formulário demonstrativo com validação, mensagens acessíveis e confirmação explícita de que nada foi enviado.

A página **não executa IA real**, não oferece uma API comercial e não apresenta clientes, depoimentos, certificações ou resultados reais. Os exemplos e a empresa são fictícios. O formulário não faz requisições, não usa armazenamento local e descarta os campos após a demonstração. Antes da hidratação do React, os campos ficam desativados para impedir submissão nativa acidental.

## Arquitetura e aprendizado

```text
src/app/                     Rotas, composição, metadados e estilos
src/components/layout/       Cabeçalho, navegação e rodapé
src/components/sections/     Seções que organizam a narrativa
src/components/experience/   Cena 3D, alternativa SVG e animações
src/components/simulation/  Interface da demonstração de dados
src/components/forms/       Formulário local
src/components/ui/          Marca e ícones pequenos
src/content/                Textos e cenários de exemplo
src/lib/simulation.ts       Estados e cálculos da simulação
tests/                      Testes unitários e de navegador
legacy/vite/                Fontes originais preservados
```

`src/app/page.tsx` compõe a página com Server Components. Componentes com estado e eventos declaram `"use client"`. Isso permite entregar o conteúdo principal pré-renderizado, acrescentando interatividade onde ela é necessária.

`simulationReducer` descreve as transições de estado de forma explícita. Por exemplo, `pause` interrompe o avanço; trocar de cenário cancela o progresso anterior; `reset` mantém o cenário e retorna ao estado inicial. O temporizador é limpo ao pausar, trocar de cenário ou desmontar o componente.

A cena WebGL é importada dinamicamente. O conteúdo e uma escultura SVG já aparecem no HTML inicial. Há limite de densidade de pixels, pausa fora da área visível e em abas ocultas, respeito a `prefers-reduced-motion` e recuperação estática após perda do contexto. A cena é decorativa: nenhuma informação ou ação comercial depende dela.

GSAP anima a entrada editorial e elementos ao rolar a página. CSS cuida dos estados simples. As animações são descartadas no ciclo de vida do componente e revertidas quando a preferência de redução de movimento é ativada. O conteúdo é visível por padrão.

## Por que estas dependências

| Dependência                   | Papel                                                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Next.js, React, React DOM     | Pré-renderização, rotas e componentes interativos.                                                           |
| TypeScript                    | Contratos de dados e verificação de tipos durante o desenvolvimento.                                         |
| Tailwind CSS e plugin PostCSS | Utilitários de composição e processamento dos estilos. O CSS próprio define a identidade visual.             |
| Three.js                      | Geometria, materiais, iluminação e renderização 3D.                                                          |
| React Three Fiber             | Integra a cena Three.js ao ciclo de vida do React.                                                           |
| GSAP                          | Sequências de entrada e animações de rolagem. A limpeza é implementada diretamente, sem adaptador adicional. |
| Fontsource Sora e Manrope     | Fontes variáveis servidas localmente, sem chamadas ao Google Fonts.                                          |
| ESLint, Playwright e axe      | Qualidade do código, fluxos de navegador e verificações de acessibilidade. Apenas desenvolvimento.           |

Não há biblioteca de estado global, gráficos, formulários, rolagem artificial ou serviços externos de IA. As versões resolvidas estão no `package-lock.json`; use `npm ci` para reproduzi-las.

## Preservação e Git

O ponto de partida é `255a0ff0e36a4950d47560fcb1bae3ec48620a9a`. O HTML, CSS, JavaScript, manifesto e lockfile originais estão em `legacy/vite/`, preservados sem alterações. O arquivo `legacy/vite/README.md` explica essa referência.

`node_modules/` e `dist/` deixaram de ser rastreados na preparação da `redesign`. Eles são arquivos instalados ou gerados e continuam disponíveis no histórico anterior. `.next/`, resultados de teste e variáveis de ambiente também são ignorados. A mudança não reescreve commits e não altera a referência `main`.

## Vercel: preparação para uma etapa futura

Não houve push, merge ou publicação. Quando a publicação for autorizada, o projeto deve usar o preset **Next.js**, raiz do repositório e `npm run build`, com a saída padrão do framework. Uma configuração antiga de Vite que force `dist/` precisa ser revista no painel da Vercel. Não há variáveis secretas necessárias.

A indexação está desativada em `src/app/layout.tsx` durante o desenvolvimento. A base dos metadados usa `SITE_URL` (opcional), `VERCEL_URL` ou `http://localhost:3000`, nessa ordem. Antes de uma publicação definitiva, configurar o domínio em `SITE_URL`, definir a URL canônica, decidir a indexação e conferir os ambientes de preview e produção. A imagem Open Graph é gerada localmente pela rota `opengraph-image.tsx`. A aplicação não depende de exportação estática manual para rodar na Vercel.
