package com.tanquecheio.auth;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Rota SÓ DE TESTE (fica em src/test, nunca vai para produção). Serve para provar que uma
 * rota protegida responde 200 com token válido e que CurrentUser enxerga o usuário do token.
 */
@RestController
class ProtectedProbeController {

    @GetMapping("/api/test/protected")
    Map<String, Long> protectedRoute() {
        return Map.of("userId", CurrentUser.id());
    }
}
