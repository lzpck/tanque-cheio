import type { ReactNode } from "react";
// O Vite transforma este import no endereço final do arquivo (com um código no nome, para o
// navegador guardar em cache). Usamos o SVG da logo oficial (docs/logo), versão "sobre escuro",
// porque ela fica sobre o azul profundo.
import logo from "../assets/brand/horizontal-sobre-escuro.svg";

// Moldura compartilhada pelas telas de login e cadastro. A tela tem duas metades:
//  - a metade azul mostra a marca, a promessa e UM exemplo do que o app entrega (a "leitura"
//    de consumo, a mesma peça que aparece nas telas internas);
//  - a metade clara guarda a "placa" com o formulário.
// No computador as metades ficam lado a lado; no celular empilham (marca, formulário,
// exemplo), para o formulário aparecer logo. Um componente é uma fôrma reutilizável: login e
// cadastro usam esta mesma fôrma e só mudam o título e o conteúdo (children = o que vai dentro).
//
// Marcos de página (landmarks, os "atalhos" que leitores de tela oferecem): <header> com a
// marca, <main> com o formulário e <aside> com o exemplo. O <h1> é o título da placa; a promessa
// é um <h2>, então quem navega por títulos também a encontra.
export default function AuthLayout({
  title,
  band,
  children,
}: {
  title: string;
  /** Rótulo curto da faixa azul da placa (ex.: "Acesso"). */
  band: string;
  children: ReactNode;
}) {
  return (
    <div className="auth">
      <header className="auth__brand">
        {/* A logo É o nome do produto para quem usa leitor de tela, por isso o alt. Este é o
            único lugar da tela onde o nome aparece: a faixa da placa diz outra coisa. */}
        <img className="auth__logo" src={logo} alt="Tanque Cheio" />
        <h2 className="auth__pitch plate__characters">
          <span>Anote cada tanque.</span> <span>Saiba quanto o carro rende.</span>
        </h2>
      </header>

      <main className="auth__main">
        <section className="plate auth__plate" aria-labelledby="auth-title">
          <div className="plate__band">
            {/* Já dito pelo <h1> logo abaixo: aria-hidden evita o leitor de tela repetir. */}
            <span className="plate__wordmark" aria-hidden="true">
              {band}
            </span>
            {/* Enfeite da placa, também escondido dos leitores de tela. */}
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

      {/* Exemplo do produto: a leitura de consumo, claramente rotulada como exemplo e com
          números inventados (11,8 km/l não é de ninguém). Não afirma nada sobre o app além de
          mostrar o formato do resultado. */}
      <aside className="auth__sample" aria-label="Exemplo de como o consumo aparece no app">
        <div className="plate reading auth__reading">
          <div className="plate__band">
            <span className="plate__wordmark">Último ciclo</span>
            <span className="plate__legend">Exemplo</span>
          </div>
          <div className="reading__body">
            <p className="reading__value plate__characters">
              11,8
              <span className="reading__unit">km/l</span>
            </p>
          </div>
        </div>
        <p className="auth__sample-note">
          Número de exemplo. O seu consumo aparece assim, calculado entre dois tanques cheios.
        </p>
      </aside>
    </div>
  );
}
