package com.tanquecheio.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Dados recebidos no cadastro. "record" é uma classe Java enxuta e imutável, ideal para
 * transportar dados. As anotações são regras de Bean Validation: se alguma falhar, o
 * Spring responde 400 antes mesmo de chamar o nosso código.
 */
public record RegisterRequest(
        @NotBlank @Size(max = 100) String name,
        @NotBlank @Email @Size(max = 255) String email,
        // Mínimo 8 (segurança). Máximo 72: o BCrypt só usa os primeiros 72 bytes da senha.
        @NotBlank @Size(min = 8, max = 72) String password) {
}
