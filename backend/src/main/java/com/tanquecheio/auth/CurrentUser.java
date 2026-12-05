package com.tanquecheio.auth;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

/**
 * Atalho para os controllers saberem "quem está logado nesta requisição" sem mexer
 * diretamente no Spring Security. Será a base para cada usuário ver só os próprios dados.
 */
public final class CurrentUser {

    private CurrentUser() {
    }

    /** Id do usuário autenticado. Só deve ser chamado em rotas protegidas. */
    public static Long id() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof Long id)) {
            throw new IllegalStateException("Nenhum usuário autenticado nesta requisição");
        }
        return id;
    }
}
