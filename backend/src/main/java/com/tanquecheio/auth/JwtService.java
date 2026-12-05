package com.tanquecheio.auth;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Cria e valida tokens JWT.
 *
 * JWT (JSON Web Token) é um "crachá digital": um texto com o id do usuário e a hora de
 * validade, ASSINADO pelo servidor. Quem alterar uma vírgula invalida a assinatura. Como
 * o servidor confere o crachá pela assinatura, não precisa guardar nada na memória
 * ("stateless": sem lembrar de quem está logado), como um segurança que reconhece o
 * crachá pelo selo em vez de consultar uma lista.
 *
 * HS256 = assinatura com um segredo único, conhecido só pelo servidor (JWT_SECRET).
 */
@Service
public class JwtService {

    static final Duration VALIDITY = Duration.ofHours(1);

    private final SecretKey key;
    private final Clock clock;

    public JwtService(@Value("${app.jwt.secret}") String secret, Clock clock) {
        byte[] bytes = secret.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < 32) {
            // HS256 exige chave de pelo menos 256 bits (32 bytes). Falhar cedo, na subida.
            throw new IllegalStateException("JWT_SECRET precisa ter pelo menos 32 caracteres");
        }
        this.key = Keys.hmacShaKeyFor(bytes);
        this.clock = clock;
    }

    public String generate(User user) {
        Instant now = clock.instant();
        return Jwts.builder()
                .subject(String.valueOf(user.getId()))
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(VALIDITY)))
                .signWith(key, Jwts.SIG.HS256)
                .compact();
    }

    /**
     * Devolve o id do usuário dono do token. Lança JwtException se o token estiver
     * expirado, adulterado, malformado ou assinado com outro segredo.
     */
    public Long extractUserId(String token) {
        String subject = Jwts.parser()
                .verifyWith(key)
                // O parser pergunta "que horas são?" ao NOSSO relógio, não ao do sistema.
                .clock(() -> Date.from(clock.instant()))
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getSubject();
        try {
            return Long.valueOf(subject);
        } catch (NumberFormatException e) {
            throw new JwtException("Token com subject inválido", e);
        }
    }
}
