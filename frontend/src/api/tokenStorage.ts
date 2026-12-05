// Guarda o token de login ("crachá") no localStorage do navegador.
//
// localStorage é uma pequena gaveta do navegador onde o site guarda textos que sobrevivem
// ao fechar a aba. Assim o usuário não precisa logar de novo a cada F5.
//
// Trade-off de segurança (decisão completa em docs/decisoes/0002-autenticacao-jwt.md):
// qualquer JavaScript que rode na página (um ataque XSS) consegue ler o localStorage e
// roubar o token. A alternativa, cookie HttpOnly, esconde o token do JavaScript, mas exige
// proteção contra CSRF e mais configuração. Como o token dura só 1 hora e não há refresh
// token, o estrago de um roubo é limitado, e o app é de uso pessoal; ficamos com o simples.
//
// Todo acesso ao localStorage fica dentro de try/catch porque ele pode lançar erro (modo
// privado de alguns navegadores, dados do site bloqueados, cota cheia). Para o login não
// "quebrar pela metade" nesses casos, guardamos também uma cópia na memória do programa
// (a variável abaixo): o apiFetch lê daqui e continua mandando o token, então a sessão vale
// até recarregar a página. Analogia: anotar o telefone num papel (localStorage) e também
// decorar (memória); se o papel sumir, você ainda lembra até dormir.
// O que se perde é só a persistência: depois de um F5 o usuário precisa logar de novo.

const TOKEN_KEY = "tanque-cheio.token";

let memoryToken: string | null = null;

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY) ?? memoryToken;
  } catch {
    return memoryToken;
  }
}

export function storeToken(token: string): void {
  memoryToken = token;
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // Sem armazenamento: a cópia em memória mantém a sessão até recarregar a página.
  }
}

export function clearStoredToken(): void {
  memoryToken = null;
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Nada a limpar se o armazenamento nem está acessível.
  }
}
