export const navigation = [
  { label: "Soluções", href: "#solucoes" },
  { label: "Experimente", href: "#simulacao" },
  { label: "Nossa abordagem", href: "#abordagem" },
] as const;

export const solutions = [
  {
    id: "inteligencia",
    title: "Inteligência artificial",
    short: "Conhecimento que encontra seu caminho.",
    description:
      "Transforme informações dispersas em respostas úteis. Explore assistentes conectados ao conhecimento da empresa, com contexto e espaço para revisão humana.",
    applications: [
      "Assistentes de conhecimento",
      "Leitura de documentos",
      "Apoio ao atendimento",
    ],
    input: "Conhecimento da empresa",
    process: "Contexto + inteligência",
    output: "Respostas com direção",
    example:
      "Um assistente que encontra a orientação certa em documentos internos e apresenta a fonte para sua equipe conferir.",
  },
  {
    id: "automacao",
    title: "Automação empresarial",
    short: "Menos repetição. Mais possibilidades.",
    description:
      "Conecte ferramentas e desenhe processos que avançam com clareza. Da organização de solicitações às aprovações, cada etapa tem um propósito e um responsável.",
    applications: [
      "Integração de sistemas",
      "Fluxos de aprovação",
      "Organização de demandas",
    ],
    input: "Solicitações e eventos",
    process: "Regras + integrações",
    output: "Próximos passos definidos",
    example:
      "Uma solicitação chega, é categorizada e segue para a equipe responsável, com aprovação humana nos pontos de decisão.",
  },
  {
    id: "dados",
    title: "Análise de dados",
    short: "Encontre o sinal em meio ao ruído.",
    description:
      "Dê sentido aos dados da operação. Reúna informações, identifique padrões e construa uma visão que ajude sua equipe a fazer perguntas melhores.",
    applications: [
      "Indicadores operacionais",
      "Exploração de padrões",
      "Visualização de informações",
    ],
    input: "Dados da operação",
    process: "Organização + análise",
    output: "Informação para decidir",
    example:
      "Uma visão compartilhada de solicitações, categorias e prioridades para apoiar o planejamento da operação.",
  },
] as const;

export const technologies = [
  {
    title: "Modelos e contexto",
    detail:
      "Linguagem natural, busca semântica e conhecimento conectado ao problema.",
  },
  {
    title: "Regras e integrações",
    detail:
      "APIs e fluxos explícitos para conectar inteligência aos sistemas da empresa.",
  },
  {
    title: "Dados e observabilidade",
    detail:
      "Informação organizada e etapas visíveis para acompanhar cada decisão.",
  },
] as const;

export const approach = [
  {
    title: "Entender antes de construir.",
    description:
      "Começamos pelas pessoas, pelo processo e pela decisão que precisa ficar mais simples.",
    tag: "Imersão",
  },
  {
    title: "Dar forma à possibilidade.",
    description:
      "Desenhamos um caminho e um protótipo para avaliar hipóteses com critérios claros.",
    tag: "Experimentação",
  },
  {
    title: "Conectar à realidade.",
    description:
      "Planejamos integrações, pontos de revisão humana e limites para o uso da solução.",
    tag: "Integração",
  },
  {
    title: "Aprender com o caminho.",
    description:
      "Acompanhamos o que faz sentido medir e refinamos a experiência a partir desse aprendizado.",
    tag: "Evolução",
  },
] as const;
