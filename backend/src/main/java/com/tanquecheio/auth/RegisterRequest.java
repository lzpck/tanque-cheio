package com.tanquecheio.auth;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.nio.charset.StandardCharsets;

/**
 * Dados recebidos no cadastro. "record" é uma classe Java enxuta e imutável, ideal para
 * transportar dados. As anotações são regras de Bean Validation: se alguma falhar, o
 * Spring responde 400 antes mesmo de chamar o nosso código.
 */
public record RegisterRequest(
        @NotBlank @Size(max = 100) String name,
        @NotBlank @Email @Size(max = 255) String email,
        // Mínimo 8 caracteres. O limite superior é em BYTES (veja isPasswordWithinBcryptLimit).
        @NotBlank @Size(min = 8) String password) {

    /**
     * O BCrypt só considera os primeiros 72 BYTES da senha. Letras acentuadas ocupam mais de
     * 1 byte em UTF-8 ("ç" = 2 bytes), então contar caracteres não basta: 72 caracteres com
     * acento podem passar de 72 bytes. Recusamos com 400 em vez de truncar em silêncio.
     * (@JsonIgnore: é só uma regra de validação, não um campo do JSON.)
     */
    @JsonIgnore
    @AssertTrue(message = "A senha deve ter no máximo 72 bytes (letras acentuadas contam mais de 1)")
    public boolean isPasswordWithinBcryptLimit() {
        return password == null || password.getBytes(StandardCharsets.UTF_8).length <= 72;
    }
}
