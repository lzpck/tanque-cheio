package com.tanquecheio.common;

import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

/**
 * Traduz exceções em respostas HTTP, num lugar só (por isso mora em "common", não em auth). @RestControllerAdvice vale para todos os
 * controllers. NotFoundException (404) passa pelo handler de ApiException, sem código extra.
 */
@RestControllerAdvice
class ApiExceptionHandler {

    @ExceptionHandler(ApiException.class)
    ResponseEntity<Map<String, String>> handleApi(ApiException e) {
        return ResponseEntity.status(e.getStatus()).body(Map.of("error", e.getMessage()));
    }

    // Lançada quando um @Valid falha (senha curta, e-mail inválido...). Por padrão o Spring
    // já devolveria 400; deixamos explícito, com um corpo simples em português.
    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException e) {
        String message = e.getBindingResult().getFieldErrors().stream()
                .map(f -> f.getField() + ": " + f.getDefaultMessage())
                .findFirst()
                .orElse("Dados inválidos");
        return ResponseEntity.badRequest().body(Map.of("error", message));
    }

    // JSON quebrado, data impossível ("2026-13-45"), número fora do alcance ou valor de enum
    // inexistente ("WATER") falham ANTES da validação (@Valid), ao converter o texto em objeto.
    // O Spring já responderia 400, mas num formato diferente; aqui mantemos o mesmo formato
    // {"error": "..."} e não vazamos detalhes internos do Jackson ao cliente.
    @ExceptionHandler(HttpMessageNotReadableException.class)
    ResponseEntity<Map<String, String>> handleUnreadable(HttpMessageNotReadableException e) {
        return ResponseEntity.badRequest().body(Map.of("error",
                "Corpo da requisição inválido: confira o formato do JSON, as datas (AAAA-MM-DD) e os valores permitidos"));
    }

    // Parâmetro de URL com tipo errado (ex.: ?months=abc, onde se espera um número). Também
    // seria 400 por padrão; aqui damos o mesmo formato {"error": "..."} e uma mensagem em português.
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    ResponseEntity<Map<String, String>> handleTypeMismatch(MethodArgumentTypeMismatchException e) {
        return ResponseEntity.badRequest().body(Map.of("error",
                "Valor inválido para o parâmetro '" + e.getName() + "'"));
    }
}
