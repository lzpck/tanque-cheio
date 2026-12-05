package com.tanquecheio.stats;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Um ponto do gráfico de consumo: um ciclo (data em que fechou, km/l e custo por km).
 *
 * @param outOfRange true se o usuário ligou o aviso e o km/l ficou fora da faixa dele
 *                   (provável erro de digitação). A tela pode destacar o ponto.
 */
public record ConsumptionPoint(LocalDate date, BigDecimal kmPerLiter, BigDecimal costPerKm, boolean outOfRange) {
}
