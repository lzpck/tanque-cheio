package com.tanquecheio.common;

import org.springframework.http.HttpStatus;

/**
 * "Não encontrei" (HTTP 404). Também é usada quando o dado EXISTE mas pertence a outro
 * usuário: de fora, os dois casos devem ser indistinguíveis (veja VehicleService.getOwned).
 *
 * Estende ApiException, então o ApiExceptionHandler já a trata: um único lugar formata erros.
 * Fica em "common" para vehicle, abastecimentos, configurações e estatísticas reutilizarem
 * sem importar uns dos outros.
 */
public class NotFoundException extends ApiException {

    public NotFoundException(String message) {
        super(HttpStatus.NOT_FOUND, message);
    }
}
