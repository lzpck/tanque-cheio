package com.tanquecheio.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import io.jsonwebtoken.JwtException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

/**
 * Teste unitário do JwtService. O relógio é injetado, então "avançamos o tempo" criando
 * um segundo serviço com um relógio 61 minutos no futuro (mesmo segredo = mesma chave).
 */
class JwtServiceTest {

    private static final String SECRET = "segredo-de-teste-com-pelo-menos-32-bytes!!";
    private static final Instant NOW = Instant.parse("2026-01-01T10:00:00Z");

    private static JwtService serviceAt(Instant instant) {
        return new JwtService(SECRET, Clock.fixed(instant, ZoneOffset.UTC));
    }

    private static User userWithId(long id) {
        User user = new User("Ana", "ana@example.com", "hash");
        ReflectionTestUtils.setField(user, "id", id);
        return user;
    }

    @Test
    void generatedTokenCarriesUserId() {
        JwtService service = serviceAt(NOW);
        String token = service.generate(userWithId(42L));
        assertThat(service.extractUserId(token)).isEqualTo(42L);
    }

    @Test
    void expiredTokenIsRejected() {
        String token = serviceAt(NOW).generate(userWithId(42L));

        // Ainda válido aos 59 minutos...
        assertThat(serviceAt(NOW.plus(Duration.ofMinutes(59))).extractUserId(token)).isEqualTo(42L);
        // ...e recusado aos 61 minutos (validade de 1 hora).
        JwtService later = serviceAt(NOW.plus(Duration.ofMinutes(61)));
        assertThatThrownBy(() -> later.extractUserId(token)).isInstanceOf(JwtException.class);
    }

    @Test
    void tamperedTokenIsRejected() {
        JwtService service = serviceAt(NOW);
        String token = service.generate(userWithId(42L));
        String tampered = token.substring(0, token.length() - 2) + "xx";
        assertThatThrownBy(() -> service.extractUserId(tampered)).isInstanceOf(JwtException.class);
    }

    @Test
    void tokenSignedWithAnotherSecretIsRejected() {
        String token = new JwtService("outro-segredo-totalmente-diferente-123456", Clock.fixed(NOW, ZoneOffset.UTC))
                .generate(userWithId(42L));
        assertThatThrownBy(() -> serviceAt(NOW).extractUserId(token)).isInstanceOf(JwtException.class);
    }
}
