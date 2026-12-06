package com.tanquecheio.common;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

/**
 * Trava de segurança de PRODUÇÃO: a API se recusa a subir se o segredo do JWT ou a senha do
 * banco forem valores fracos, de exemplo ou os padrões de desenvolvimento.
 *
 * <p>Por que isso existe? O repositório é público, então o valor padrão do JWT_SECRET no
 * application.yml e o texto de exemplo do .env.example são conhecidos por qualquer pessoa.
 * Se o dono copiasse o .env.example e esquecesse de trocar uma linha, qualquer um poderia
 * fabricar tokens válidos e ler os dados de todos os usuários. A checagem de "pelo menos 32
 * bytes" do JwtService não pega isso, porque o texto de exemplo tem mais de 32 bytes.
 *
 * <p>"Falhar rápido" (fail fast): é melhor a aplicação NÃO subir, com uma mensagem clara, do
 * que subir insegura e ninguém perceber. Analogia: o carro que não dá a partida com o cinto
 * desafivelado.
 *
 * <p>Perfil Spring = um "modo" da aplicação. {@code @Profile("prod")} faz esta classe existir
 * SÓ quando o perfil "prod" está ativo (o docker-compose.prod.yml define
 * SPRING_PROFILES_ACTIVE=prod). Em desenvolvimento e nos testes o perfil não está ativo, então
 * nada muda: o segredo e a senha padrão continuam funcionando. Alternativa descartada:
 * bloquear o valor padrão em qualquer ambiente, o que quebraria o "clonar e rodar".
 */
@Component
@Profile("prod")
public class ProductionSecretsValidator {

    /** Cópia do padrão de desenvolvimento do application.yml (um teste garante que continuam iguais). */
    static final String DEV_JWT_SECRET = "dev-only-secret-do-not-use-in-production-0123456789";

    /** Cópia da senha de banco padrão do application.yml (idem). */
    static final String DEV_DB_PASSWORD = "tanquecheio";

    /** O .env.example usa placeholders que começam com "troque"; quem esquecer de trocar cai aqui. */
    private static final String PLACEHOLDER_PREFIX = "troque";

    /** HS256 exige chave de pelo menos 256 bits = 32 bytes. */
    private static final int MIN_JWT_SECRET_BYTES = 32;

    // O Spring entrega os valores já resolvidos (variáveis de ambiente incluídas). O ":" final
    // dá um padrão vazio, para uma propriedade ausente virar "" e ser recusada por nós, com
    // mensagem clara, em vez de um erro genérico do Spring.
    public ProductionSecretsValidator(
            @Value("${app.jwt.secret:}") String jwtSecret,
            @Value("${spring.datasource.password:}") String dbPassword) {
        validate(jwtSecret, dbPassword);
    }

    /**
     * Confere os dois valores e, se houver qualquer problema, lança UMA exceção listando todos
     * (assim o dono corrige tudo de uma vez, em vez de descobrir um erro por tentativa).
     * Estático e sem Spring para ser fácil de testar.
     */
    static void validate(String jwtSecret, String dbPassword) {
        List<String> problems = new ArrayList<>();

        if (jwtSecret == null || jwtSecret.isBlank()) {
            problems.add("JWT_SECRET está vazio. Gere um com: openssl rand -base64 48");
        } else {
            if (jwtSecret.equals(DEV_JWT_SECRET)) {
                problems.add("JWT_SECRET é o valor padrão de desenvolvimento, que é público (está no Git). "
                        + "Gere um próprio com: openssl rand -base64 48");
            }
            if (startsWithPlaceholder(jwtSecret)) {
                problems.add("JWT_SECRET ainda é o texto de exemplo (começa com \"troque\"). "
                        + "Substitua pelo resultado de: openssl rand -base64 48");
            }
            if (jwtSecret.getBytes(StandardCharsets.UTF_8).length < MIN_JWT_SECRET_BYTES) {
                problems.add("JWT_SECRET tem menos de 32 bytes, curto demais para assinar tokens com segurança. "
                        + "Use: openssl rand -base64 48");
            }
        }

        if (dbPassword == null || dbPassword.isBlank()) {
            problems.add("A senha do banco (POSTGRES_PASSWORD / DB_PASSWORD) está vazia. "
                    + "Gere uma com: openssl rand -base64 24");
        } else {
            if (dbPassword.equals(DEV_DB_PASSWORD)) {
                problems.add("A senha do banco é a padrão de desenvolvimento (\"" + DEV_DB_PASSWORD
                        + "\"), que é pública. Gere uma com: openssl rand -base64 24");
            }
            if (startsWithPlaceholder(dbPassword)) {
                problems.add("A senha do banco ainda é o texto de exemplo (começa com \"troque\"). "
                        + "Substitua pelo resultado de: openssl rand -base64 24");
            }
        }

        if (!problems.isEmpty()) {
            // A mensagem cita os NOMES das variáveis, nunca os valores (para não vazar segredo em log).
            throw new IllegalStateException(
                    "A API se recusa a iniciar em produção com configuração insegura. Corrija o arquivo .env:\n - "
                            + String.join("\n - ", problems));
        }
    }

    // Sem diferenciar maiúsculas de minúsculas; Locale.ROOT evita surpresas de idioma
    // (no turco, "I".toLowerCase() não vira "i").
    private static boolean startsWithPlaceholder(String value) {
        return value.trim().toLowerCase(Locale.ROOT).startsWith(PLACEHOLDER_PREFIX);
    }
}
