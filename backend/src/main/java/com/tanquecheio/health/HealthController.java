package com.tanquecheio.health;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Controller = classe que recebe requisições HTTP e devolve respostas (a "recepção" do
 * back-end). @RestController diz que o retorno dos métodos vira JSON automaticamente.
 *
 * O endpoint de saúde serve para saber se o servidor está de pé: monitores, o Docker e o
 * provedor de nuvem chamam essa URL periodicamente e não têm usuário/senha.
 */
@RestController
public class HealthController {

    // @GetMapping: este método responde a GET /api/health.
    // Map.of(...) vira {"status":"ok"} em JSON; um Map evita criar uma classe só para isso.
    @GetMapping("/api/health")
    public Map<String, String> health() {
        return Map.of("status", "ok");
    }
}
