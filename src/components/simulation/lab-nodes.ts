export const layers = [
  { name: "Entrada", actions: ["Receber registro", "Ler conteúdo", "Capturar sinal"], role: "Recebe os registros fictícios do cenário como ponto de partida." },
  { name: "Organização", actions: ["Agrupar registros", "Separar categorias", "Associar contexto"], role: "Agrupa dados com características em comum para facilitar a análise." },
  { name: "Regras", actions: ["Aplicar padrão", "Verificar critérios", "Sinalizar exceção"], role: "Aplica critérios predefinidos e sinaliza casos para revisão humana." },
  { name: "Resultado", actions: ["Resumir dados", "Distribuir categorias", "Indicar revisão"], role: "Apresenta a distribuição por categoria e os registros que precisam de revisão." },
] as const;

export const nodeLayers = layers.map((layer, index) => {
  const count = [7, 10, 6, 3][index];
  return Array.from({ length: count }, (_, row) => {
    const position: [number, number, number] = [
      -6.15 + index * 4.1 + (index === 1 ? (row % 2 ? .32 : -.32) : Math.sin(row) * .08),
      ((count - 1) / 2 - row) * [ .79, .55, .79, 1.05 ][index],
      Math.sin(row * 1.45 + index * .8) * (index === 1 ? 1.25 : .85),
    ];
    return {
      id: `${index}-${row}`,
      layer: index,
      label: layer.actions[row % layer.actions.length],
      number: row + 1,
      position,
    };
  });
});
export const nodes = nodeLayers.flat();
