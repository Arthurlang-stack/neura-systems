import type { Metadata, Viewport } from "next";
import "@fontsource-variable/sora";
import "@fontsource-variable/manrope";
import "./globals.css";

const title = "Neura Systems — Inteligência com direção";
const description =
  "Explore novas possibilidades com inteligência artificial, automação empresarial e análise de dados. Neura Systems: uma experiência conceitual brasileira.";
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.SITE_URL ??
      (process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000"),
  ),
  title,
  description,
  applicationName: "Neura Systems",
  openGraph: {
    title,
    description,
    type: "website",
    locale: "pt_BR",
    siteName: "Neura Systems",
  },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: false, follow: false },
};
export const viewport: Viewport = {
  themeColor: "#080b10",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>
        <a className="skip-link" href="#conteudo">
          Pular para o conteúdo
        </a>
        {children}
      </body>
    </html>
  );
}
