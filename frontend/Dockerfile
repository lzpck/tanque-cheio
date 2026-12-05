# Imagem do front-end em dois estágios (veja backend/Dockerfile para a explicação de multi-stage):
# 1) Node compila o React em arquivos estáticos (HTML/JS/CSS); 2) Nginx só os entrega.
# O Node não vai para a produção: não é preciso para servir arquivos prontos.

# ===== Estágio 1: compilar =====
FROM node:22-alpine AS build
WORKDIR /app

# Primeiro só os arquivos de dependências, para a camada do "npm ci" ser reaproveitada
# enquanto package.json/package-lock.json não mudarem.
# npm ci = instala EXATAMENTE as versões do package-lock.json (reprodutível), ao contrário
# de npm install, que pode atualizar versões.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Em produção, o navegador chama a API na MESMA origem (o Nginx repassa /api/). Então a base
# da URL da API deve ser VAZIA: fetch("/api/...") em vez de "http://localhost:8081/api/...".
# Variáveis VITE_* são gravadas no JavaScript na hora do build, por isso é um ARG aqui.
ARG VITE_API_URL=""
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# ===== Estágio 2: servir com Nginx =====
FROM nginx:1.27-alpine

# Troca a configuração padrão pela nossa (fallback de SPA, proxy da API, cache, cabeçalhos).
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s --retries=5 \
  CMD wget -qO- http://localhost/ >/dev/null || exit 1
