# 0002. Autenticação com senha em BCrypt e token JWT

Status: aceita

## Contexto

O app tem cadastro e login, e cada usuário só pode ver os próprios dados. A API precisa de
duas respostas: "quem é você?" (autenticação) e "como lembro disso nas próximas chamadas
sem pedir a senha toda hora?".

Conceitos usados aqui, em uma frase cada:

- **Hash de senha**: uma "impressão digital" da senha, calculada por uma conta que só vai
  num sentido. Do hash não se volta à senha. Analogia: ao moer um grão de café você
  consegue provar que dois pós vieram do mesmo grão, mas não consegue desmoer.
- **BCrypt**: algoritmo de hash feito para senhas. É lento de propósito (atacante testando
  milhões de palpites sofre) e mistura um "sal" aleatório, então duas pessoas com a mesma
  senha têm hashes diferentes.
- **JWT (JSON Web Token)**: um "crachá digital", um texto com o id do usuário e a validade,
  assinado pelo servidor; se alguém mudar uma vírgula, a assinatura deixa de bater.
- **Stateless**: o servidor não guarda "quem está logado"; a cada requisição ele só confere o
  crachá, como um segurança que reconhece o selo sem consultar uma lista.
- **Filtro**: um posto de checagem por onde toda requisição passa antes do controller. O
  nosso (`JwtAuthFilter`) lê o crachá e identifica o usuário.

## Decisão

1. Senhas guardadas como hash **BCrypt**; a senha original nunca é salva nem registrada.
2. Login devolve um **JWT** assinado com HS256, válido por **1 hora**. O front envia em
   `Authorization: Bearer <token>`. Segredo na variável `JWT_SECRET` (o valor padrão do
   `application.yml` é só para desenvolvimento).
3. API **stateless**; CSRF desligado, porque o token vai em cabeçalho e não em cookie.
4. Toda rota exige token, exceto `/api/auth/**` e `GET /api/health`. Sem token: 401.
5. E-mails guardados em minúsculas. Mensagem igual para "e-mail inexistente" e "senha
   errada" (não revelar quem é cadastrado), e tempo de resposta parecido nos dois casos.
6. Freio de força bruta: mais de 5 falhas em 15 minutos por e-mail resulta em 429. Fica em
   memória (simples; reiniciar o servidor zera a contagem).
7. CORS libera apenas a origem do front (`CORS_ORIGIN`, padrão `http://localhost:5173`).

## Alternativas consideradas

- **Sessão com cookie no servidor** (o servidor guarda a sessão): simples e fácil de
  derrubar uma sessão, mas exige memória/banco compartilhado para escalar e liga CSRF.
  Preferimos JWT também porque o dono quer praticar o fluxo usado em apps modernos.
- **Guardar senha com SHA-256 simples**: rápido demais, o que ajuda quem ataca. Descartado.
- **Provedor pronto (Keycloak, Auth0, login com Google)**: mais seguro e completo, mas
  esconde justamente o que o dono quer aprender. Pode ser reavaliado no app futuro.
- **Refresh token** (token curto + token longo para renovar): melhora a experiência, mas
  aumenta a complexidade. Por ora, expirou, faz login de novo.

## Consequências e riscos

- **Não dá para "derrubar" um JWT antes de expirar** (não há lista no servidor). Por isso a
  validade é curta (1 hora). Trocar o `JWT_SECRET` invalida todos os tokens de uma vez.
- **Risco do `localStorage`**: se o front guardar o token no `localStorage`, qualquer
  script malicioso que rode na página (ataque XSS, por exemplo via uma biblioteca
  comprometida) consegue ler e roubar o token. É a escolha mais simples e comum, e aceitável
  para um app pessoal, mas é um risco real.
- **Alternativa: cookie `httpOnly`**. O servidor entrega o token num cookie que o JavaScript
  da página não consegue ler (só o navegador o envia), o que neutraliza o roubo por XSS. O
  preço: o navegador passa a enviar o cookie sozinho, então volta o risco de CSRF (precisa
  ligar a proteção CSRF e usar `SameSite`), e o CORS exige configuração com credenciais.
  Se o app crescer ou guardar dados mais sensíveis, vale migrar.
- O limitador em memória não funciona bem com várias instâncias do servidor; nesse cenário
  seria preciso Redis ou o banco.
- Senha limitada a 72 caracteres, porque o BCrypt só considera os primeiros 72 bytes.
- **Limitação consciente: o cadastro revela se um e-mail já existe.** O item 5 acima vale
  para o LOGIN, mas o cadastro responde 409 "E-mail já cadastrado" quando o e-mail já está em
  uso; quem tentar cadastrar e-mails em série descobre quem usa o app. É uma troca comum em apps
  pequenos: a mensagem clara ajuda quem esqueceu que já tinha conta, e a lista de usuários de um
  app pessoal tem pouco valor para um atacante. Mitigações futuras, se o app crescer: limite de
  taxa também no cadastro (o Nginx já limita `/api/auth/` por IP) e/ou confirmação por e-mail
  (o cadastro sempre responde "enviamos um link" e quem já tem conta recebe outro aviso).
  Nenhum comportamento foi alterado por esta nota.
