package com.tanquecheio.consumption;

import com.tanquecheio.refueling.FuelType;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collections;
import java.util.EnumSet;
import java.util.Set;

/**
 * Um "ciclo de consumo": o trecho entre dois abastecimentos de tanque cheio.
 * Analogia: é como medir quanto você gastou de água entre duas vezes que encheu a jarra
 * até a borda, somando também os copos parciais que colocou no meio.
 *
 * @param endRefuelingId id do abastecimento completo que FECHOU o ciclo
 * @param endDate        data desse abastecimento de fechamento
 * @param km             km rodados no ciclo (odômetro atual - odômetro do completo anterior)
 * @param liters         soma dos litros colocados no ciclo (parciais + o de fechamento)
 * @param cost           soma dos valores pagos no ciclo
 * @param kmPerLiter     km / liters, com 4 casas (HALF_UP)
 * @param costPerKm      cost / km, com 4 casas (HALF_UP)
 * @param fuels          combustíveis usados no ciclo, em ordem estável (a do enum)
 */
public record Cycle(
        long endRefuelingId,
        LocalDate endDate,
        int km,
        BigDecimal liters,
        BigDecimal cost,
        BigDecimal kmPerLiter,
        BigDecimal costPerKm,
        Set<FuelType> fuels) {

    /**
     * Construtor compacto: roda antes de guardar os campos. Copiamos o conjunto para um
     * EnumSet (ordem estável, a mesma do enum) e o embrulhamos como somente-leitura, para
     * que ninguém de fora altere o ciclo depois de criado (defesa contra mudança acidental).
     */
    public Cycle {
        EnumSet<FuelType> copy = EnumSet.noneOf(FuelType.class);
        copy.addAll(fuels);
        fuels = Collections.unmodifiableSet(copy);
    }
}
