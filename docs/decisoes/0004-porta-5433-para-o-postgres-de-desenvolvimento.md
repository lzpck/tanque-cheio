# 0004. PostgreSQL de desenvolvimento na porta 5433

Status: aceita

## Contexto

O `docker-compose.yml` expunha o PostgreSQL do container na porta 5432 da máquina. Na máquina do
dono já existia um PostgreSQL instalado no Windows, também na 5432. O Spring conectava no
PostgreSQL do Windows, que não tem o usuário `tanquecheio`, e falhava com
"autenticação do tipo senha falhou". O banco do container estava saudável; a conexão ia para o
lugar errado.

Analogia: dois restaurantes com o mesmo endereço; a reserva estava no outro.

## Escolha

Mapear o container para a porta **5433** da máquina (`"5433:5432"`: esquerda = máquina,
direita = dentro do container) e apontar o `application.yml` para `localhost:5433`.

## Alternativas

- **Parar o PostgreSQL do Windows**: funciona, mas tira do ar um banco que o dono pode usar
  para outras coisas, e o problema voltaria quando o serviço subisse junto com o Windows.

## Consequências

- Nenhuma conexão cai mais no banco errado, e o PostgreSQL local fica intacto.
- Quem tiver `DB_URL` definido (ex.: produção) não é afetado: a variável sobrescreve o padrão.
- Ferramentas externas (DBeaver etc.) devem conectar em `localhost:5433`.

## Adendo: API na porta 8081

Pelo mesmo motivo (conflito de portas na máquina do dono), a API Java sobe na **8081**, porque o
container do qBittorrent já usa a 8080. Definido em `server.port` (sobrescrevível por
`SERVER_PORT`); o front-end (`VITE_API_URL`) e o comentário de CORS foram ajustados.
