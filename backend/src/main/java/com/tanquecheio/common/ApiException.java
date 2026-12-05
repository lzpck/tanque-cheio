package com.tanquecheio.common;

import org.springframework.http.HttpStatus;

/** Erro "esperado" de negócio, com o status HTTP que deve ser devolvido (409, 401, 429...). */
public class ApiException extends RuntimeException {

    private final HttpStatus status;

    public ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
