package com.tanquecheio.common;

import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.ErrorResponse;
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

    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    private static final String UNEXPECTED_ERROR = "Erro inesperado. Tente novamente.";

    @ExceptionHandler(ApiException.class)
    ResponseEntity<Map<String, String>> handleApi(ApiException e) {
        return ResponseEntity.status(e.getStatus()).body(Map.of("error", e.getMessage()));
    }

    // Lançada quando um @Valid falha (senha curta, e-mail inválido...). Por padrão o Spring
    // já devolveria 400; deixamos explícito, com um corpo simples em português.
    // Devolvemos só a mensagem, SEM o nome do campo na frente: o nome do campo é um
    // identificador em inglês ("liters") e apareceria cru na tela; as mensagens dos DTOs já são
    // frases completas ("Os litros devem ser maiores que zero").
    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException e) {
        String message = e.getBindingResult().getFieldErrors().stream()
                .map(FieldError::getDefaultMessage)
                .filter(m -> m != null && !m.isBlank())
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

    /**
     * Rede de segurança: qualquer exceção que nenhum tratador acima pegou. Sem ela o Spring
     * devolveria o corpo padrão ({"error":"Internal Server Error", ...}), em inglês, e a tela
     * o mostraria como está. Aqui registramos o erro COMPLETO no log (com a pilha, para o dono
     * investigar) e respondemos uma frase genérica em português: o cliente nunca recebe
     * detalhes internos (nome de classe, SQL...), que ajudariam quem ataca.
     *
     * <p>O Spring escolhe o tratador mais específico, então os de cima continuam valendo e este
     * só pega o que sobrar. Mesmo assim, duas famílias de exceção passam por aqui e NÃO podem
     * virar 500:
     * <ul>
     *   <li>Exceções do Spring MVC que já carregam um status (rota inexistente = 404, método
     *       não permitido = 405, tipo de conteúdo não aceito = 415, parâmetro faltando = 400):
     *       todas implementam {@link ErrorResponse}. Mantemos o status delas e damos a
     *       mensagem em português.</li>
     *   <li>Exceções do Spring Security (sem permissão/sem login): relançamos para o filtro de
     *       segurança tratá-las como 403/401, em vez de as engolirmos como 500.</li>
     * </ul>
     */
    @ExceptionHandler(Exception.class)
    ResponseEntity<Map<String, String>> handleUnexpected(Exception e) throws Exception {
        if (e instanceof AccessDeniedException || e instanceof AuthenticationException) {
            throw e;
        }
        if (e instanceof ErrorResponse errorResponse) {
            HttpStatusCode status = errorResponse.getStatusCode();
            return ResponseEntity.status(status).body(Map.of("error", messageFor(status)));
        }
        log.error("Erro inesperado ao processar a requisição", e);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", UNEXPECTED_ERROR));
    }

    // Texto em português para os erros de rota/requisição que o próprio Spring detecta.
    private static String messageFor(HttpStatusCode status) {
        return switch (status.value()) {
            case 404 -> "Recurso não encontrado";
            case 405 -> "Método não permitido para este endereço";
            case 415 -> "Tipo de conteúdo não aceito: envie JSON";
            case 406 -> "Formato de resposta não disponível";
            default -> status.is4xxClientError() ? "Requisição inválida" : UNEXPECTED_ERROR;
        };
    }
}
