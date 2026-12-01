import test from "node:test";
import assert from "node:assert/strict";
import {
  initialState,
  simulationReducer,
  summarize,
} from "../src/lib/simulation.ts";

test("pausar impede avanço; continuar conclui exatamente quatro etapas", () => {
  let state = simulationReducer(initialState, { type: "start" });
  state = simulationReducer(state, { type: "tick" });
  state = simulationReducer(state, { type: "pause" });
  assert.equal(state.step, 1);
  assert.deepEqual(simulationReducer(state, { type: "tick" }), state);
  state = simulationReducer(state, { type: "start" });
  for (let i = 0; i < 6; i++)
    state = simulationReducer(state, { type: "tick" });
  assert.equal(state.step, 4);
  assert.equal(state.status, "complete");
  assert.equal(simulationReducer(state, { type: "start" }).step, 0);
});

test("trocar o cenário cancela o progresso; reiniciar preserva o cenário escolhido", () => {
  const running = { ...initialState, status: "running" as const, step: 2 };
  const switched = simulationReducer(running, {
    type: "scenario",
    scenario: "documentos",
  });
  assert.deepEqual(switched, {
    status: "idle",
    step: 0,
    scenario: "documentos",
  });
  assert.deepEqual(
    simulationReducer({ ...switched, step: 3 }, { type: "reset" }),
    switched,
  );
});

test("resumo usa os registros e mantém a contagem de revisões independente das categorias", () => {
  const result = summarize([
    { id: "a", text: "A", category: "Cadastro", review: true },
    { id: "b", text: "B", category: "Cadastro", review: false },
    { id: "c", text: "C", category: "Operação", review: true },
  ]);
  assert.deepEqual(result, {
    total: 3,
    review: 2,
    categories: [
      { name: "Cadastro", count: 2 },
      { name: "Operação", count: 1 },
    ],
  });
  assert.deepEqual(summarize([]), { total: 0, review: 0, categories: [] });
});
