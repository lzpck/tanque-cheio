package com.tanquecheio.consumption;

import com.tanquecheio.refueling.FuelType;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

/**
 * Calcula o consumo (km/l) do carro a partir dos abastecimentos.
 *
 * <p>É uma "função pura": só recebe uma lista e devolve outra, sem banco, sem estado, sem
 * Spring. Chamar duas vezes com a mesma lista dá sempre o mesmo resultado. Isso a torna
 * fácil de testar e de explicar. Veja docs/decisoes/0003-consumo-calculado-na-hora.md.
 */
public final class ConsumptionCalculator {

    /** Casas decimais de km/l e custo/km. */
    private static final int SCALE = 4;

    /**
     * Ordem de processamento: odômetro, depois data, depois id (todos crescentes).
     * O odômetro manda porque o carro só anda para a frente; data e id apenas desempatam
     * registros no mesmo km, para o resultado ser sempre determinístico.
     */
    private static final Comparator<RefuelingData> ORDER = Comparator
            .comparingInt(RefuelingData::odometerKm)
            .thenComparing(RefuelingData::date)
            .thenComparingLong(RefuelingData::id);

    private ConsumptionCalculator() {
        // Classe só com método estático: não faz sentido instanciar.
    }

    /**
     * Devolve um ciclo para cada abastecimento completo, exceto o primeiro (que só serve
     * de ponto de partida), na ordem do odômetro.
     */
    public static List<Cycle> cycles(List<RefuelingData> all) {
        // Copiamos antes de ordenar: a lista de quem chamou pode ser imutável (List.of)
        // e não é nossa para bagunçar.
        List<RefuelingData> sorted = new ArrayList<>(all);
        sorted.sort(ORDER);

        List<Cycle> result = new ArrayList<>();

        // Estado do ciclo "em andamento", desde o último completo visto.
        Integer previousFullKm = null; // null = ainda não vimos nenhum completo
        BigDecimal liters = BigDecimal.ZERO;
        BigDecimal cost = BigDecimal.ZERO;
        Set<FuelType> fuels = EnumSet.noneOf(FuelType.class);

        for (RefuelingData r : sorted) {
            if (previousFullKm == null) {
                // Antes do primeiro completo: nada é medido. Se este for o primeiro
                // completo, ele vira o ponto de partida; parciais anteriores são ignorados.
                if (r.fullTank()) {
                    previousFullKm = r.odometerKm();
                }
                continue;
            }

            // Todo abastecimento depois do completo anterior entra na soma (parciais
            // incluídos, e o próprio completo que fecha o ciclo).
            liters = liters.add(r.liters());
            cost = cost.add(r.totalPrice());
            fuels.add(r.fuelType());

            if (!r.fullTank()) {
                continue; // ainda não fechou o ciclo
            }

            int km = r.odometerKm() - previousFullKm;
            // Km ou litros <= 0 não dão uma razão com sentido (e dividir por zero lança
            // ArithmeticException). A API da Task 6 impede isso, mas esta função é pura e
            // não confia em quem chama: pulamos o ciclo. Mesmo assim, este completo vira
            // a nova referência, senão o próximo ciclo mediria a partir de um ponto velho.
            if (km > 0 && liters.signum() > 0) {
                result.add(new Cycle(
                        r.id(),
                        r.date(),
                        km,
                        liters,
                        cost,
                        BigDecimal.valueOf(km).divide(liters, SCALE, RoundingMode.HALF_UP),
                        cost.divide(BigDecimal.valueOf(km), SCALE, RoundingMode.HALF_UP),
                        fuels));
            }

            // Recomeça a contagem a partir deste completo.
            previousFullKm = r.odometerKm();
            liters = BigDecimal.ZERO;
            cost = BigDecimal.ZERO;
            fuels = EnumSet.noneOf(FuelType.class);
        }

        // O que sobrou em liters/cost são parciais depois do último completo: ignorados.
        return result;
    }
}
