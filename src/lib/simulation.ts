export type ScenarioId = "atendimento" | "documentos" | "operacoes";
export type SimulationStatus = "idle" | "running" | "paused" | "complete";
export type SampleRecord = {
  id: string;
  text: string;
  category: string;
  review: boolean;
};
export type Scenario = {
  id: ScenarioId;
  label: string;
  description: string;
  records: readonly SampleRecord[];
};
export type SimulationState = {
  status: SimulationStatus;
  step: number;
  scenario: ScenarioId;
};
export type SimulationAction =
  | { type: "start" | "pause" | "tick" | "reset" }
  | { type: "scenario"; scenario: ScenarioId };

export const stages = [
  "Receber",
  "Organizar",
  "Aplicar regras",
  "Apresentar",
] as const;
export const initialState: SimulationState = {
  status: "idle",
  step: 0,
  scenario: "atendimento",
};

export function simulationReducer(
  state: SimulationState,
  action: SimulationAction,
): SimulationState {
  switch (action.type) {
    case "scenario":
      return { ...initialState, scenario: action.scenario };
    case "reset":
      return { ...initialState, scenario: state.scenario };
    case "pause":
      return state.status === "running"
        ? { ...state, status: "paused" }
        : state;
    case "start":
      return {
        ...state,
        status: "running",
        step: state.status === "complete" ? 0 : state.step,
      };
    case "tick": {
      if (state.status !== "running") return state;
      const step = Math.min(state.step + 1, stages.length);
      return {
        ...state,
        step,
        status: step === stages.length ? "complete" : "running",
      };
    }
  }
}

export function summarize(records: readonly SampleRecord[]) {
  return {
    total: records.length,
    review: records.filter((record) => record.review).length,
    categories: [...new Set(records.map((record) => record.category))].map(
      (name) => ({
        name,
        count: records.filter((record) => record.category === name).length,
      }),
    ),
  };
}
