package com.tanquecheio.auth;

/**
 * Resposta do cadastro. Usamos um record próprio (em vez de devolver a entidade User)
 * para NUNCA vazar o passwordHash por acidente.
 */
public record UserResponse(Long id, String name, String email) {
}
