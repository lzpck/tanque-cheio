package com.tanquecheio.common;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

/**
 * Testes da trava de produção. Os primeiros são unitários (sem Spring): cada um prova UMA recusa.
 * Os últimos usam o ApplicationContextRunner, que sobe um "mini Spring" só com esta classe, para
 * provar a fiação: com o perfil prod a aplicação falha ao iniciar; sem ele, nada acontece.
 */
class ProductionSecretsValidatorTest {

    // Valores bons: 48 caracteres aleatórios (como o openssl rand -base64 48 geraria) e uma senha forte.
    private static final String GOOD_SECRET = "Zk3vQ9mT1xW8bN5cL2pR7yH4jD6gF0sA9eU1iO3tK5qM8wE2";
    private static final String GOOD_PASSWORD = "p4ssw0rd-Longa-e-Aleatoria-9xQ";

    @Test
    void acceptsStrongSecretAndPassword() {
        assertThatCode(() -> ProductionSecretsValidator.validate(GOOD_SECRET, GOOD_PASSWORD))
                .doesNotThrowAnyException();
    }

    @Test
    void rejectsTheDevelopmentJwtSecretFromApplicationYml() {
        assertThatThrownBy(() -> ProductionSecretsValidator.validate(
                ProductionSecretsValidator.DEV_JWT_SECRET, GOOD_PASSWORD))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("JWT_SECRET é o valor padrão de desenvolvimento");
    }

    @Test
    void rejectsExampleTextEvenWhenLongerThan32BytesIgnoringCase() {
        // O texto antigo do .env.example tinha 47 bytes: passava na checagem de tamanho.
        String oldExample = "troque-pelo-resultado-de-openssl-rand-base64-48";
        assertThat(oldExample.getBytes(StandardCharsets.UTF_8).length).isGreaterThanOrEqualTo(32);
        assertThatThrownBy(() -> ProductionSecretsValidator.validate(oldExample, GOOD_PASSWORD))
                .hasMessageContaining("JWT_SECRET ainda é o texto de exemplo");
        // Maiúsculas e espaços na frente também não escapam.
        assertThatThrownBy(() -> ProductionSecretsValidator.validate("  TROQUE-ESTA-LINHA-" + GOOD_SECRET, GOOD_PASSWORD))
                .hasMessageContaining("JWT_SECRET ainda é o texto de exemplo");
    }

    @Test
    void rejectsJwtSecretShorterThan32Bytes() {
        assertThatThrownBy(() -> ProductionSecretsValidator.validate("curto-demais-31-bytes-aaaaaaaa", GOOD_PASSWORD))
                .hasMessageContaining("menos de 32 bytes");
    }

    @Test
    void countsBytesNotCharactersForTheMinimumLength() {
        // 16 letras "ç" = 16 caracteres mas 32 bytes em UTF-8: está no limite e é aceito.
        assertThatCode(() -> ProductionSecretsValidator.validate("ç".repeat(16), GOOD_PASSWORD))
                .doesNotThrowAnyException();
        // 15 letras "ç" = 30 bytes: recusado.
        assertThatThrownBy(() -> ProductionSecretsValidator.validate("ç".repeat(15), GOOD_PASSWORD))
                .hasMessageContaining("menos de 32 bytes");
    }

    @Test
    void rejectsEmptyJwtSecret() {
        assertThatThrownBy(() -> ProductionSecretsValidator.validate("", GOOD_PASSWORD))
                .hasMessageContaining("JWT_SECRET está vazio");
        assertThatThrownBy(() -> ProductionSecretsValidator.validate(null, GOOD_PASSWORD))
                .hasMessageContaining("JWT_SECRET está vazio");
    }

    @Test
    void rejectsEmptyDatabasePassword() {
        assertThatThrownBy(() -> ProductionSecretsValidator.validate(GOOD_SECRET, "  "))
                .hasMessageContaining("senha do banco")
                .hasMessageContaining("vazia");
    }

    @Test
    void rejectsTheDevelopmentDatabasePassword() {
        assertThatThrownBy(() -> ProductionSecretsValidator.validate(GOOD_SECRET, "tanquecheio"))
                .hasMessageContaining("senha do banco é a padrão de desenvolvimento");
    }

    @Test
    void rejectsDatabasePasswordStartingWithTroqueIgnoringCase() {
        assertThatThrownBy(() -> ProductionSecretsValidator.validate(GOOD_SECRET, "Troque-por-uma-senha-forte"))
                .hasMessageContaining("senha do banco ainda é o texto de exemplo");
    }

    @Test
    void reportsAllProblemsAtOnceAndNeverPrintsTheValues() {
        assertThatThrownBy(() -> ProductionSecretsValidator.validate("troque-123", "tanquecheio"))
                .hasMessageContaining("JWT_SECRET ainda é o texto de exemplo")
                .hasMessageContaining("menos de 32 bytes")
                .hasMessageContaining("senha do banco é a padrão")
                .hasMessageNotContaining("troque-123");
    }

    @Test
    void developmentDefaultsStayInSyncWithApplicationYml() throws IOException {
        // Se alguém mudar o padrão do application.yml e esquecer a constante, a trava deixaria de
        // reconhecê-lo. Este teste pega o esquecimento.
        String yml;
        try (var in = getClass().getResourceAsStream("/application.yml")) {
            assertThat(in).isNotNull();
            yml = new String(in.readAllBytes(), StandardCharsets.UTF_8);
        }
        assertThat(yml).contains("${JWT_SECRET:" + ProductionSecretsValidator.DEV_JWT_SECRET + "}");
        assertThat(yml).contains("${DB_PASSWORD:" + ProductionSecretsValidator.DEV_DB_PASSWORD + "}");
    }

    // ------------------------------------------------------------- fiação com o Spring

    private final ApplicationContextRunner runner =
            new ApplicationContextRunner().withUserConfiguration(ProductionSecretsValidator.class);

    @Test
    void withProdProfileTheApplicationFailsToStartOnWeakSecrets() {
        runner.withPropertyValues("spring.profiles.active=prod",
                        "app.jwt.secret=" + ProductionSecretsValidator.DEV_JWT_SECRET,
                        "spring.datasource.password=tanquecheio")
                .run(context -> {
                    assertThat(context).hasFailed();
                    assertThat(context.getStartupFailure()).rootCause()
                            .hasMessageContaining("se recusa a iniciar em produção");
                });
    }

    @Test
    void withProdProfileTheApplicationStartsOnStrongSecrets() {
        runner.withPropertyValues("spring.profiles.active=prod",
                        "app.jwt.secret=" + GOOD_SECRET, "spring.datasource.password=" + GOOD_PASSWORD)
                .run(context -> assertThat(context).hasNotFailed());
    }

    @Test
    void withoutProdProfileTheValidatorDoesNotExistAndDevelopmentIsUntouched() {
        runner.withPropertyValues("app.jwt.secret=" + ProductionSecretsValidator.DEV_JWT_SECRET,
                        "spring.datasource.password=tanquecheio")
                .run(context -> {
                    assertThat(context).hasNotFailed();
                    assertThat(context).doesNotHaveBean(ProductionSecretsValidator.class);
                });
    }
}
