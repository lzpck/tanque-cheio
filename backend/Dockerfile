# ---------------------------------------------------------------------------------------
# Imagem da API (Spring Boot). "Imagem" = uma receita congelada: sistema + Java + nosso
# programa, pronta para virar um "container" (a imagem rodando, como uma receita virando prato).
#
# Build em DOIS ESTÁGIOS (multi-stage): o primeiro estágio tem o JDK e o Maven (pesados,
# ~500 MB) só para COMPILAR; o segundo leva apenas o .jar pronto e um Java enxuto (JRE).
# O resultado final é menor e mais seguro: sem compilador nem código-fonte na produção.
# ---------------------------------------------------------------------------------------

# ===== Estágio 1: compilar =====
FROM eclipse-temurin:21-jdk AS build
WORKDIR /build

# Copiamos primeiro SÓ o que define as dependências (pom.xml e o Maven Wrapper).
# O Docker guarda cada instrução como uma "camada" e a reaproveita se nada mudou. Assim,
# mudar uma linha de Java não obriga a baixar todas as bibliotecas de novo.
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
# Se o mvnw foi salvo no Windows com final de linha CRLF, o Linux não o executa; o sed corrige.
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw
RUN ./mvnw -B -q dependency:go-offline

# Agora o código-fonte (muda com frequência, por isso vem depois) e o empacotamento.
# -DskipTests: os testes rodam no CI (GitHub Actions); aqui só queremos o .jar.
COPY src/ src/
RUN ./mvnw -B -q package -DskipTests

# ===== Estágio 2: executar =====
# JRE = só o necessário para RODAR Java (sem compilador). "alpine" = Linux minúsculo.
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Usuário SEM privilégios: se alguém invadir a aplicação, não será "root" dentro do container,
# e o estrago possível é bem menor (princípio do menor privilégio).
RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /build/target/*.jar app.jar
USER app

# Documentação: a API escuta na 8081 (server.port do application.yml).
EXPOSE 8081

# HEALTHCHECK: o Docker chama esta URL de tempos em tempos; se falhar, marca o container
# como "unhealthy". start-period dá tempo para o Spring ligar antes de começar a cobrar.
HEALTHCHECK --interval=15s --timeout=3s --start-period=40s --retries=5 \
  CMD wget -qO- http://localhost:8081/api/health || exit 1

ENTRYPOINT ["java", "-jar", "app.jar"]
