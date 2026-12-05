package com.tanquecheio.auth;

import jakarta.validation.constraints.NotBlank;

/** Dados recebidos no login. Sem regra de tamanho: quem decide se a senha serve é o hash. */
public record LoginRequest(@NotBlank String email, @NotBlank String password) {
}
