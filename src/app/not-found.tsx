import Link from "next/link";
import { BrandMark } from "@/components/ui/Brand";

export default function NotFound() {
  return (
    <main className="not-found shell" id="conteudo" tabIndex={-1}>
      <BrandMark />
      <p className="eyebrow">CAMINHO NÃO ENCONTRADO</p>
      <h1>
        Vamos encontrar
        <br />
        outra conexão.
      </h1>
      <p>Esta página não existe. As possibilidades continuam no início.</p>
      <Link href="/" className="button button-primary">
        Voltar ao início
      </Link>
    </main>
  );
}
