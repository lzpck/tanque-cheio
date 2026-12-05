package com.tanquecheio.auth;

/** Resposta do login: o token que o front-end vai enviar nas próximas chamadas. */
public record TokenResponse(String token) {
}
