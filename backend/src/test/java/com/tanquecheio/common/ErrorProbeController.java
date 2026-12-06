package com.tanquecheio.common;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Rota SÓ DE TESTE (fica em src/test): lança uma exceção inesperada para provar que o
 * tratador genérico responde 500 em português, sem vazar a mensagem interna.
 */
@RestController
class ErrorProbeController {

    @GetMapping("/api/test/boom")
    String boom() {
        throw new IllegalStateException("detalhe-interno-secreto: jdbc:postgresql://host/db");
    }
}
