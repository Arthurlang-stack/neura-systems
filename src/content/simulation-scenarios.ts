import type { Scenario } from "@/lib/simulation";

export const scenarios: readonly Scenario[] = [
  {
    id: "atendimento",
    label: "Atendimento",
    description: "De mensagens dispersas a uma fila com contexto.",
    records: [
      {
        id: "AT-041",
        text: "Preciso atualizar os dados do meu cadastro.",
        category: "Cadastro",
        review: false,
      },
      {
        id: "AT-042",
        text: "Gostaria de entender uma cobrança recebida.",
        category: "Financeiro",
        review: true,
      },
      {
        id: "AT-043",
        text: "Como acompanho minha solicitação?",
        category: "Acompanhamento",
        review: false,
      },
      {
        id: "AT-044",
        text: "Quero corrigir meu endereço de contato.",
        category: "Cadastro",
        review: false,
      },
    ],
  },
  {
    id: "documentos",
    label: "Documentos",
    description: "De arquivos de exemplo a informações organizadas.",
    records: [
      {
        id: "DC-021",
        text: "Proposta de serviço — escopo e condições.",
        category: "Comercial",
        review: true,
      },
      {
        id: "DC-022",
        text: "Guia interno de integração da equipe.",
        category: "Pessoas",
        review: false,
      },
      {
        id: "DC-023",
        text: "Catálogo de soluções e aplicações.",
        category: "Comercial",
        review: false,
      },
      {
        id: "DC-024",
        text: "Procedimento de abertura de solicitações.",
        category: "Operação",
        review: false,
      },
    ],
  },
  {
    id: "operacoes",
    label: "Operações",
    description: "De demandas isoladas a próximos passos visíveis.",
    records: [
      {
        id: "OP-071",
        text: "Nova solicitação de acesso a uma ferramenta.",
        category: "Acessos",
        review: true,
      },
      {
        id: "OP-072",
        text: "Material de integração pronto para revisão.",
        category: "Conteúdo",
        review: false,
      },
      {
        id: "OP-073",
        text: "Atualização do responsável pelo processo.",
        category: "Cadastro",
        review: false,
      },
      {
        id: "OP-074",
        text: "Permissão temporária solicitada pela equipe.",
        category: "Acessos",
        review: true,
      },
    ],
  },
];
