"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="not-found shell" id="conteudo" tabIndex={-1}>
      <p className="eyebrow">VAMOS RECONECTAR</p>
      <h1>
        Algo interrompeu
        <br />
        este caminho.
      </h1>
      <p>
        Não foi possível carregar esta parte da experiência. Você pode tentar
        novamente.
      </p>
      <button type="button" className="button button-primary" onClick={reset}>
        Tentar novamente
      </button>
    </main>
  );
}
