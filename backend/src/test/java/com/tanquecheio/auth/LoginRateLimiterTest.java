package com.tanquecheio.auth;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;

/**
 * Teste unitário (sem Spring, sem banco): prova a regra "5 falhas em 15 minutos bloqueiam".
 * Como o limitador recebe um Clock, o teste "viaja no tempo" sem precisar esperar de verdade.
 */
class LoginRateLimiterTest {

    private static final Instant START = Instant.parse("2026-01-01T10:00:00Z");

    private static LoginRateLimiter limiterAt(Instant now) {
        return new LoginRateLimiter(Clock.fixed(now, ZoneOffset.UTC));
    }

    @Test
    void blocksAfterFiveFailures() {
        LoginRateLimiter limiter = limiterAt(START);

        for (int i = 0; i < 4; i++) {
            limiter.recordFailure("a@b.com");
        }
        assertThat(limiter.isBlocked("a@b.com")).as("com 4 falhas ainda pode tentar").isFalse();

        limiter.recordFailure("a@b.com");
        assertThat(limiter.isBlocked("a@b.com")).as("com 5 falhas fica bloqueado").isTrue();
    }

    @Test
    void otherEmailsAreNotAffected() {
        LoginRateLimiter limiter = limiterAt(START);
        for (int i = 0; i < 5; i++) {
            limiter.recordFailure("a@b.com");
        }
        assertThat(limiter.isBlocked("outro@b.com")).isFalse();
    }

    @Test
    void successfulLoginClearsFailures() {
        LoginRateLimiter limiter = limiterAt(START);
        for (int i = 0; i < 4; i++) {
            limiter.recordFailure("a@b.com");
        }
        limiter.reset("a@b.com");
        limiter.recordFailure("a@b.com");
        assertThat(limiter.isBlocked("a@b.com")).isFalse();
    }

    @Test
    void failuresExpireAfterFifteenMinutes() {
        // Registra 5 falhas "agora" e consulta com um relógio 15 minutos e 1 segundo depois.
        // Como o relógio é fixo, usamos duas instâncias compartilhando o mesmo estado via
        // um relógio mutável simples.
        MutableClock clock = new MutableClock(START);
        LoginRateLimiter limiter = new LoginRateLimiter(clock);
        for (int i = 0; i < 5; i++) {
            limiter.recordFailure("a@b.com");
        }
        assertThat(limiter.isBlocked("a@b.com")).isTrue();

        clock.advance(Duration.ofMinutes(15).plusSeconds(1));
        assertThat(limiter.isBlocked("a@b.com")).isFalse();
    }

    @Test
    void expiredEntriesAreRemovedFromMemory() {
        MutableClock clock = new MutableClock(START);
        LoginRateLimiter limiter = new LoginRateLimiter(clock);
        // Um cliente anônimo manda e-mails diferentes, cada um falhando uma vez.
        for (int i = 0; i < 50; i++) {
            limiter.recordFailure("lixo" + i + "@b.com");
        }
        assertThat(limiter.size()).isEqualTo(50);

        clock.advance(Duration.ofMinutes(16));
        // Nunca consultamos esses e-mails de novo; a limpeza oportunista (a cada 100
        // chamadas de recordFailure) é que precisa apagá-los.
        for (int i = 0; i < 100; i++) {
            limiter.recordFailure("novo@b.com");
        }
        assertThat(limiter.size()).isEqualTo(1);
        assertThat(limiter.isBlocked("novo@b.com")).isTrue();
    }

    /** Relógio de teste que podemos adiantar manualmente. */
    static class MutableClock extends Clock {
        private Instant now;

        MutableClock(Instant start) {
            this.now = start;
        }

        void advance(Duration d) {
            now = now.plus(d);
        }

        @Override
        public java.time.ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(java.time.ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    }
}
