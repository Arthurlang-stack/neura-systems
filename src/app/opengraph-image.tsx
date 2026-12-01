import { ImageResponse } from "next/og";

export const alt =
  "Neura Systems — O próximo salto é inteligente. Projeto conceitual brasileiro.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: "#080b10",
        color: "#eef1f5",
        padding: 65,
        position: "relative",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", fontSize: 32, letterSpacing: -1 }}>
        neura / systems
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontSize: 80,
          letterSpacing: -5,
          lineHeight: 1.06,
        }}
      >
        <span>O próximo salto</span>
        <span style={{ color: "#a6ddff" }}>é inteligente.</span>
      </div>
      <div style={{ display: "flex", color: "#a0b3c8", fontSize: 21 }}>
        Inteligência artificial · Automação empresarial · Análise de dados
      </div>
      <div
        style={{
          display: "flex",
          position: "absolute",
          right: 70,
          top: 90,
          width: 280,
          height: 400,
          border: "1px solid #416485",
          borderRadius: "50%",
          transform: "rotate(35deg)",
        }}
      />
      <div
        style={{
          display: "flex",
          position: "absolute",
          right: 70,
          top: 90,
          width: 280,
          height: 400,
          border: "1px solid #7ab7e2",
          borderRadius: "50%",
          transform: "rotate(-35deg)",
        }}
      />
    </div>,
    size,
  );
}
