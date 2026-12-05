package com.tanquecheio.refueling;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * O que o cliente envia ao criar/editar um abastecimento. Não tem vehicleId nem userId:
 * o carro vem da URL (e é conferido) e o usuário vem do token.
 *
 * Regra aprendida nas tarefas anteriores: todo valor que passa aqui precisa caber no banco
 * SEM ser arredondado nem estourar (senão viraria arredondamento silencioso ou erro 500).
 * Por isso @Digits espelha o NUMERIC das colunas.
 */
public record RefuelingRequest(
        @NotNull(message = "A data é obrigatória")
        LocalDate date,

        @NotNull(message = "O km do odômetro é obrigatório")
        @Min(value = 0, message = "O km do odômetro não pode ser negativo")
        @Max(value = 9_999_999, message = "O km do odômetro deve ser de no máximo 9999999")
        Integer odometerKm,

        // NUMERIC(8,3): 5 dígitos inteiros e 3 casas. O limite "maior que 0" evita litros zerados.
        @NotNull(message = "Os litros são obrigatórios")
        @DecimalMin(value = "0", inclusive = false, message = "Os litros devem ser maiores que zero")
        @Digits(integer = 5, fraction = 3, message = "Os litros aceitam até 5 dígitos inteiros e 3 casas decimais")
        BigDecimal liters,

        // NUMERIC(10,2): 8 dígitos inteiros e 2 casas. Mínimo 0.01 (0.001 viraria 0.00 no banco).
        @NotNull(message = "O valor total é obrigatório")
        @DecimalMin(value = "0.01", message = "O valor total deve ser de pelo menos 0,01")
        @Digits(integer = 8, fraction = 2, message = "O valor total aceita até 8 dígitos inteiros e 2 casas decimais")
        BigDecimal totalPrice,

        @NotNull(message = "O combustível é obrigatório")
        FuelType fuelType,

        @Size(max = 100, message = "O posto deve ter no máximo 100 caracteres")
        String station,

        // Boolean (objeto) e não boolean: se faltar no JSON vira null e recusamos. Com o tipo
        // primitivo, faltar viraria "false" em silêncio e mudaria o cálculo de consumo.
        @NotNull(message = "É obrigatório informar se o tanque foi completado")
        Boolean fullTank) {
}
