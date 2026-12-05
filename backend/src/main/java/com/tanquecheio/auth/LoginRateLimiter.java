package com.tanquecheio.auth;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import org.springframework.stereotype.Component;

/**
 * Freio contra adivinhação de senha (força bruta): depois de 5 falhas em 15 minutos para
 * um e-mail, novas tentativas são recusadas (HTTP 429) até as falhas "envelhecerem".
 *
 * Fica só na memória do servidor: simples e suficiente para uso pessoal com uma instância.
 * Limitações conhecidas: reiniciar o servidor zera a contagem, e com várias instâncias
 * cada uma contaria separado (nesse caso seria preciso Redis ou o banco).
 */
@Component
public class LoginRateLimiter {

    static final int MAX_FAILURES = 5;
    static final Duration WINDOW = Duration.ofMinutes(15);

    private final Clock clock;
    // Para cada e-mail, os instantes das falhas recentes.
    private final ConcurrentMap<String, Deque<Instant>> failures = new ConcurrentHashMap<>();

    public LoginRateLimiter(Clock clock) {
        this.clock = clock;
    }

    /** true se este e-mail já acumulou 5 falhas dentro da janela de 15 minutos. */
    public boolean isBlocked(String email) {
        Deque<Instant> attempts = failures.get(email);
        if (attempts == null) {
            return false;
        }
        synchronized (attempts) {
            discardExpired(attempts);
            if (attempts.isEmpty()) {
                failures.remove(email, attempts); // evita acumular e-mails antigos na memória
            }
            return attempts.size() >= MAX_FAILURES;
        }
    }

    public void recordFailure(String email) {
        Deque<Instant> attempts = failures.computeIfAbsent(email, k -> new ArrayDeque<>());
        synchronized (attempts) {
            discardExpired(attempts);
            attempts.addLast(clock.instant());
        }
    }

    /** Login bem-sucedido: apaga o histórico de falhas desse e-mail. */
    public void reset(String email) {
        failures.remove(email);
    }

    private void discardExpired(Deque<Instant> attempts) {
        Instant limit = clock.instant().minus(WINDOW);
        while (!attempts.isEmpty() && !attempts.peekFirst().isAfter(limit)) {
            attempts.removeFirst();
        }
    }
}
