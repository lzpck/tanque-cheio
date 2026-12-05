package com.tanquecheio.consumption;

import static org.assertj.core.api.Assertions.assertThat;

import com.tanquecheio.refueling.FuelType;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;

/**
 * Testes do cálculo de consumo. É domínio puro: sem Spring, sem banco, só listas em memória.
 * Cada teste monta alguns abastecimentos e confere os ciclos que saem.
 */
class ConsumptionCalculatorTest {

    /** Atalho para montar um abastecimento de gasolina. A data é derivada do id (id maior = dia depois). */
    private static RefuelingData refuel(long id, int km, String liters, String price, boolean full) {
        return refuel(id, km, liters, price, FuelType.GASOLINE, full);
    }

    private static RefuelingData refuel(long id, int km, String liters, String price, FuelType fuel, boolean full) {
        return new RefuelingData(id, LocalDate.of(2026, 1, 1).plusDays(id), km,
                new BigDecimal(liters), new BigDecimal(price), fuel, full);
    }

    @Test
    void exampleFromSpecGives12KmPerLiter() {
        // O exemplo da especificação: 10000 completo; parcial de 20 L; 10600 completo com 30 L.
        List<RefuelingData> all = List.of(
                refuel(1, 10000, "40.000", "240.00", true),
                refuel(2, 10300, "20.000", "120.00", false),
                refuel(3, 10600, "30.000", "180.00", true));

        List<Cycle> cycles = ConsumptionCalculator.cycles(all);

        assertThat(cycles).hasSize(1);
        Cycle c = cycles.get(0);
        assertThat(c.endRefuelingId()).isEqualTo(3L);
        assertThat(c.endDate()).isEqualTo(LocalDate.of(2026, 1, 4));
        assertThat(c.km()).isEqualTo(600);
        assertThat(c.liters()).isEqualByComparingTo("50.000");
        assertThat(c.cost()).isEqualByComparingTo("300.00");
        // Aqui a escala (4 casas) importa: 12.0000 e não 12.
        assertThat(c.kmPerLiter()).isEqualTo(new BigDecimal("12.0000"));
        assertThat(c.costPerKm()).isEqualTo(new BigDecimal("0.5000"));
    }

    @Test
    void costPerKmIsRoundedHalfUpToFourDecimals() {
        // 500 / 900 = 0.55555... -> HALF_UP em 4 casas dá 0.5556 (truncar daria 0.5555).
        List<RefuelingData> all = List.of(
                refuel(1, 10000, "40.000", "200.00", true),
                refuel(2, 10900, "50.000", "500.00", true));

        Cycle c = ConsumptionCalculator.cycles(all).get(0);

        assertThat(c.costPerKm()).isEqualTo(new BigDecimal("0.5556"));
        assertThat(c.kmPerLiter()).isEqualTo(new BigDecimal("18.0000"));
    }

    @Test
    void kmPerLiterIsRoundedHalfUpToFourDecimals() {
        // 100 / 30 = 3.33333... -> 3.3333 ; 200 / 30 = 6.66666... -> 6.6667
        List<RefuelingData> all = List.of(
                refuel(1, 1000, "10.000", "50.00", true),
                refuel(2, 1100, "30.000", "150.00", true),
                refuel(3, 1300, "30.000", "150.00", true));

        List<Cycle> cycles = ConsumptionCalculator.cycles(all);

        assertThat(cycles.get(0).kmPerLiter()).isEqualTo(new BigDecimal("3.3333"));
        assertThat(cycles.get(1).kmPerLiter()).isEqualTo(new BigDecimal("6.6667"));
    }

    @Test
    void firstFullGeneratesNoCycle() {
        // O primeiro completo é só ponto de partida: não há "completo anterior" para medir.
        List<RefuelingData> all = List.of(
                refuel(1, 10000, "40.000", "240.00", true),
                refuel(2, 10600, "30.000", "180.00", true));

        List<Cycle> cycles = ConsumptionCalculator.cycles(all);

        assertThat(cycles).hasSize(1);
        assertThat(cycles.get(0).endRefuelingId()).isEqualTo(2L);
    }

    @Test
    void noFullGivesEmptyList() {
        List<RefuelingData> all = List.of(
                refuel(1, 10000, "20.000", "120.00", false),
                refuel(2, 10300, "20.000", "120.00", false));

        assertThat(ConsumptionCalculator.cycles(all)).isEmpty();
    }

    @Test
    void emptyInputGivesEmptyList() {
        assertThat(ConsumptionCalculator.cycles(List.of())).isEmpty();
    }

    @Test
    void onlyOneFullGivesEmptyList() {
        List<RefuelingData> all = List.of(
                refuel(1, 10000, "20.000", "120.00", false),
                refuel(2, 10300, "40.000", "240.00", true),
                refuel(3, 10500, "10.000", "60.00", false));

        assertThat(ConsumptionCalculator.cycles(all)).isEmpty();
    }

    @Test
    void trailingPartialIsIgnored() {
        // O parcial depois do último completo ainda não fechou ciclo: não entra na conta.
        List<RefuelingData> all = List.of(
                refuel(1, 10000, "40.000", "240.00", true),
                refuel(2, 10600, "50.000", "300.00", true),
                refuel(3, 10900, "15.000", "90.00", false));

        List<Cycle> cycles = ConsumptionCalculator.cycles(all);

        assertThat(cycles).hasSize(1);
        assertThat(cycles.get(0).liters()).isEqualByComparingTo("50.000");
        assertThat(cycles.get(0).km()).isEqualTo(600);
    }

    @Test
    void partialsBeforeFirstFullAreIgnored() {
        // Os 99 L antes do primeiro completo não pertencem a nenhum ciclo medido.
        List<RefuelingData> all = List.of(
                refuel(1, 9000, "99.000", "500.00", false),
                refuel(2, 10000, "40.000", "240.00", true),
                refuel(3, 10600, "50.000", "300.00", true));

        List<Cycle> cycles = ConsumptionCalculator.cycles(all);

        assertThat(cycles).hasSize(1);
        assertThat(cycles.get(0).liters()).isEqualByComparingTo("50.000");
        assertThat(cycles.get(0).kmPerLiter()).isEqualTo(new BigDecimal("12.0000"));
    }

    @Test
    void unsortedInputIsSortedByOdometer() {
        // Mesma coisa do exemplo da spec, mas a lista chega embaralhada.
        List<RefuelingData> all = List.of(
                refuel(3, 10600, "30.000", "180.00", true),
                refuel(1, 10000, "40.000", "240.00", true),
                refuel(2, 10300, "20.000", "120.00", false));

        List<Cycle> cycles = ConsumptionCalculator.cycles(all);

        assertThat(cycles).hasSize(1);
        assertThat(cycles.get(0).kmPerLiter()).isEqualTo(new BigDecimal("12.0000"));
    }

    @Test
    void insertingRecordInTheMiddleChangesNeighbourCycles() {
        // Antes: completo 10000 -> completo 11000 (50 L). Um ciclo: 1000 / 50 = 20 km/l.
        RefuelingData first = refuel(1, 10000, "40.000", "240.00", true);
        RefuelingData last = refuel(3, 11000, "50.000", "300.00", true);

        List<Cycle> before = ConsumptionCalculator.cycles(List.of(first, last));

        assertThat(before).hasSize(1);
        assertThat(before.get(0).km()).isEqualTo(1000);
        assertThat(before.get(0).kmPerLiter()).isEqualTo(new BigDecimal("20.0000"));

        // Depois: um completo é inserido no meio (10400 km, 20 L). O ciclo antigo some e
        // dois novos vizinhos aparecem, com números diferentes: nada ficou "velho".
        RefuelingData middle = refuel(2, 10400, "20.000", "120.00", true);

        List<Cycle> after = ConsumptionCalculator.cycles(List.of(first, last, middle));

        assertThat(after).hasSize(2);
        assertThat(after.get(0).endRefuelingId()).isEqualTo(2L);
        assertThat(after.get(0).km()).isEqualTo(400);
        assertThat(after.get(0).kmPerLiter()).isEqualTo(new BigDecimal("20.0000"));
        assertThat(after.get(1).endRefuelingId()).isEqualTo(3L);
        assertThat(after.get(1).km()).isEqualTo(600);
        assertThat(after.get(1).liters()).isEqualByComparingTo("50.000");
        assertThat(after.get(1).kmPerLiter()).isEqualTo(new BigDecimal("12.0000"));
    }

    @Test
    void cycleWithTwoFuelsListsBoth() {
        List<RefuelingData> all = List.of(
                refuel(1, 10000, "40.000", "240.00", FuelType.GASOLINE, true),
                refuel(2, 10300, "20.000", "80.00", FuelType.ETHANOL, false),
                refuel(3, 10600, "30.000", "180.00", FuelType.GASOLINE, true));

        Cycle c = ConsumptionCalculator.cycles(all).get(0);

        // Ordem estável: a do enum (GASOLINE antes de ETHANOL), não a de inserção.
        assertThat(c.fuels()).containsExactly(FuelType.GASOLINE, FuelType.ETHANOL);
    }

    @Test
    void degenerateCycleWithZeroKmIsSkippedWithoutException() {
        // Dois completos no mesmo km (dado inválido que a API barra, mas o cálculo não
        // pode estourar com divisão por zero). O ciclo de 0 km é pulado; porém o segundo
        // completo vira a nova referência, então o ciclo seguinte mede a partir dele.
        List<RefuelingData> all = List.of(
                refuel(1, 10000, "40.000", "240.00", true),
                refuel(2, 10000, "30.000", "180.00", true),
                refuel(3, 10500, "20.000", "120.00", true));

        List<Cycle> cycles = ConsumptionCalculator.cycles(all);

        assertThat(cycles).hasSize(1);
        assertThat(cycles.get(0).endRefuelingId()).isEqualTo(3L);
        assertThat(cycles.get(0).km()).isEqualTo(500);
        assertThat(cycles.get(0).kmPerLiter()).isEqualTo(new BigDecimal("25.0000"));
    }
}
