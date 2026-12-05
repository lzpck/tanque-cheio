import type { ReactNode } from "react";

// Moldura compartilhada pelas telas de login e cadastro: a "placa" do visual escolhido
// (faixa azul com a marca do app e a legenda "km/l", corpo branco com o título e o formulário).
// Um componente é um pedaço de tela reutilizável, como uma fôrma: as duas páginas usam esta
// mesma fôrma e só mudam o título e o conteúdo (children = o que vai dentro).
// O <main> e o <h1> ficam aqui para a estrutura ser a mesma nas duas telas (leitores de
// tela usam esses marcos para navegar).
export default function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="auth">
      <section className="plate auth__plate" aria-labelledby="auth-title">
        <div className="plate__band">
          <span className="plate__brand">
            {/* Marca desenhada à mão em SVG: uma gota de combustível, traço branco único. */}
            <svg className="plate__mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path
                d="M12 3c3.2 4.1 6 7.1 6 11a6 6 0 0 1-12 0c0-3.9 2.8-6.9 6-11z"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path d="M9.2 14.2a2.8 2.8 0 0 0 2.4 2.7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span className="plate__wordmark">Tanque Cheio</span>
          </span>
          {/* Enfeite da placa: aria-hidden esconde dos leitores de tela, que não precisam dele. */}
          <span className="plate__legend" aria-hidden="true">
            km/l
          </span>
        </div>
        <div className="auth__body">
          <h1 id="auth-title" className="auth__title plate__characters">
            {title}
          </h1>
          {children}
        </div>
      </section>
    </main>
  );
}
