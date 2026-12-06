import { useEffect } from "react";
import type { RefObject } from "react";

// Põe o cursor no campo ao abrir a tela, MAS só em tela larga (computador).
// Por quê: no celular o formulário fica abaixo do bloco azul da marca. Focar o campo abre o
// teclado virtual e rola a página, tampando a logo logo na primeira olhada. No computador não
// há esse custo, e quem entra todo dia ganha um clique a menos.
// Por que não o atributo autoFocus do HTML: ele não sabe distinguir o tamanho da tela.
// Em ambiente sem matchMedia (os testes, que rodam num "navegador de mentira") consideramos
// tela larga, para o comportamento de computador continuar coberto por teste.
export function useAutoFocus(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const wide = typeof window.matchMedia !== "function" || window.matchMedia("(min-width: 60rem)").matches;
    if (wide) ref.current?.focus();
  }, [ref]);
}
