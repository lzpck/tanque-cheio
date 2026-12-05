package com.tanquecheio.stats;

import com.tanquecheio.refueling.FuelType;
import java.math.BigDecimal;
import java.time.LocalDate;

/** Um ponto do gráfico de preço por litro: um abastecimento (parciais incluídos). */
public record PricePoint(LocalDate date, BigDecimal pricePerLiter, FuelType fuelType) {
}
