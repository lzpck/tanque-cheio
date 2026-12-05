package com.tanquecheio.auth;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.atomic.AtomicInteger;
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

    // A cada quantas falhas registradas fazemos a varredura de limpeza.
    static final int SWEEP_EVERY = 100;

    private final Clock clock;
    private final AtomicInteger calls = new AtomicInteger();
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
            return attempts.size() >= MAX_FAILURES;
        }
    }

    public void recordFailure(String email) {
        // compute() é atômico por chave: não corre o risco de a limpeza apagar a entrada
        // exatamente enquanto estamos gravando nela.
        failures.compute(email, (k, attempts) -> {
            Deque<Instant> deque = attempts != null ? attempts : new ArrayDeque<>();
            synchronized (deque) {
                discardExpired(deque);
                deque.addLast(clock.instant());
            }
            return deque;
        });
        // Por que varrer? Quem não está logado pode mandar milhares de e-mails diferentes,
        // cada um falhando uma vez. Se só apagássemos a entrada quando o MESMO e-mail
        // voltasse, esses registros ficariam na memória para sempre (vazamento de memória
        // explorável por um atacante). Então, de tempos em tempos, limpamos tudo que expirou.
        if (calls.incrementAndGet() % SWEEP_EVERY == 0) {
            sweep();
        }
    }

    /** Remove da memória os e-mails cujas falhas já passaram da janela de 15 minutos. */
    private void sweep() {
        for (String email : failures.keySet()) {
            failures.computeIfPresent(email, (k, attempts) -> {
                synchronized (attempts) {
                    discardExpired(attempts);
                    return attempts.isEmpty() ? null : attempts; // null = remove a entrada
                }
            });
        }
    }

    /** Quantidade de e-mails guardados em memória (usado nos testes). */
    int size() {
        return failures.size();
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
