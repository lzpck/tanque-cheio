package com.tanquecheio.stats;

import java.math.BigDecimal;

/**
 * Os três números do "resumo" da tela. Todos são null quando não há nenhum ciclo no período
 * (o carro ainda não tem dois abastecimentos completos): "sem dados" não é um erro, então a
 * resposta continua sendo 200 e a tela decide mostrar "-".
 *
 * @param averageKmPerLiter média ponderada: soma dos km / soma dos litros
 * @param lastKmPerLiter    km/l do ciclo mais recente
 * @param averageCostPerKm  soma do custo / soma dos km
 */
public record SummaryResponse(BigDecimal averageKmPerLiter, BigDecimal lastKmPerLiter, BigDecimal averageCostPerKm) {
}
