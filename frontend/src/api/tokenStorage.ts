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
// Todo acesso fica dentro de try/catch porque o localStorage pode lançar erro (modo
// privado de alguns navegadores, dados do site bloqueados, cota cheia). Nesses casos o app
// continua funcionando, só que sem lembrar o login depois de recarregar a página.

const TOKEN_KEY = "tanque-cheio.token";

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function storeToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // Sem armazenamento: a sessão vale só até recarregar a página.
  }
}

export function clearStoredToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Nada a limpar se o armazenamento nem está acessível.
  }
}
