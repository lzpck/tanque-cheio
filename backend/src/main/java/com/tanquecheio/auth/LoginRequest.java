package com.tanquecheio.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Dados recebidos no login. Sem regra de tamanho: quem decide se a senha serve é o hash. */
public record LoginRequest(@NotBlank @Size(max = 255) String email, @NotBlank String password) {
}
