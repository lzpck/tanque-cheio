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
        // Toda anotação leva "message" em português: sem ela o Hibernate Validator usa o texto
        // padrão ("must not be blank"), em inglês e sem dizer de qual campo. As mensagens são
        // frases completas porque o ApiExceptionHandler as repassa à tela como estão.
        @NotBlank(message = "O nome é obrigatório")
        @Size(max = 100, message = "O nome deve ter no máximo 100 caracteres")
        String name,
        @NotBlank(message = "O e-mail é obrigatório")
        @Email(message = "Informe um e-mail válido")
        @Size(max = 255, message = "O e-mail deve ter no máximo 255 caracteres")
        String email,
        // Mínimo 8 caracteres. O limite superior é em BYTES (veja isPasswordWithinBcryptLimit).
        @NotBlank(message = "A senha é obrigatória")
        @Size(min = 8, message = "A senha deve ter pelo menos 8 caracteres")
        String password) {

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
