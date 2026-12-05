package com.tanquecheio.consumption;

import com.tanquecheio.refueling.FuelType;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Os dados de um abastecimento que o cálculo de consumo precisa, e nada mais.
 *
 * <p>Por que não usar a entidade do banco (Refueling, criada na Task 6)? Para manter o
 * cálculo "puro": sem JPA, sem Spring, sem banco. Assim ele é testado só com JUnit,
 * rápido e sem preparar nada. Quem chama converte a entidade neste record.
 *
 * <p>Um record é uma classe imutável curta: o Java gera construtor, getters
 * (id(), date()...), equals e toString sozinho.
 *
 * @param odometerKm leitura do odômetro (km total do carro) no momento do abastecimento
 * @param fullTank   true se o tanque foi enchido até o topo (só esses fecham um ciclo)
 */
public record RefuelingData(
        long id,
        LocalDate date,
        int odometerKm,
        BigDecimal liters,
        BigDecimal totalPrice,
        FuelType fuelType,
        boolean fullTank) {
}
