package com.tanquecheio.vehicle;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

/**
 * DTO (objeto de transporte de dados) com o que o cliente envia ao criar/editar um carro.
 * Usamos um DTO, e não a entidade, para o cliente nunca conseguir mexer em campos como id
 * ou userId. As anotações são validadas antes do nosso código rodar (falhou = 400).
 */
public record VehicleRequest(
        @NotBlank(message = "O nome do carro é obrigatório")
        @Size(max = 100, message = "O nome do carro deve ter no máximo 100 caracteres")
        String name,
        @Size(max = 10, message = "A placa deve ter no máximo 10 caracteres")
        String plate,
        // Faixa simples e fixa (não "ano atual + 1") para não depender do relógio.
        @Min(value = 1900, message = "O ano deve ser de 1900 ou mais")
        @Max(value = 2100, message = "O ano deve ser de 2100 ou menos")
        Integer year,
        // O banco guarda NUMERIC(6,2): 4 dígitos inteiros e 2 casas. @Digits recusa 3+ casas
        // (senão o banco arredondaria em silêncio) e o mínimo 0.01 evita que 0.001 vire 0.00
        // no banco e estoure o CHECK > 0 com erro 500.
        @NotNull(message = "A capacidade do tanque é obrigatória")
        @DecimalMin(value = "0.01", message = "A capacidade deve ser de pelo menos 0,01 litro")
        @DecimalMax(value = "9999.99", message = "A capacidade deve ser de no máximo 9999,99 litros")
        @Digits(integer = 4, fraction = 2, message = "A capacidade aceita no máximo 2 casas decimais")
        BigDecimal tankCapacityLiters) {
}
