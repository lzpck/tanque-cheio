package com.tanquecheio.vehicle;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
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
        @NotBlank @Size(max = 100) String name,
        @Size(max = 10) String plate,
        // Faixa simples e fixa (não "ano atual + 1") para não depender do relógio.
        @Min(1900) @Max(2100) Integer year,
        // > 0 de verdade: inclusive = false recusa o zero. O máximo bate com NUMERIC(6,2).
        @NotNull @DecimalMin(value = "0", inclusive = false) @DecimalMax("9999.99") BigDecimal tankCapacityLiters) {
}
