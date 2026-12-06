package com.tanquecheio.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Dados recebidos no login. Sem regra de tamanho: quem decide se a senha serve é o hash. */
public record LoginRequest(
        @NotBlank(message = "O e-mail é obrigatório")
        @Size(max = 255, message = "O e-mail deve ter no máximo 255 caracteres")
        String email,
        @NotBlank(message = "A senha é obrigatória")
        String password) {
}
