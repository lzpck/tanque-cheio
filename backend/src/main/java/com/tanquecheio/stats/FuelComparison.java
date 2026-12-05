package com.tanquecheio.stats;

import com.tanquecheio.refueling.FuelType;
import java.math.BigDecimal;

/**
 * Custo por km de um combustível (gasolina x etanol...), usando só ciclos de um combustível.
 *
 * @param cycles quantos ciclos entraram na média (a tela pode avisar "poucos dados")
 */
public record FuelComparison(FuelType fuelType, BigDecimal averageCostPerKm, int cycles) {
}
