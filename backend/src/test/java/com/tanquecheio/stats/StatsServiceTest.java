package com.tanquecheio.stats;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.tanquecheio.common.ApiException;
import com.tanquecheio.common.NotFoundException;
import com.tanquecheio.consumption.RefuelingData;
import com.tanquecheio.refueling.FuelType;
import com.tanquecheio.refueling.RefuelingService;
import com.tanquecheio.settings.SettingsService;
import com.tanquecheio.settings.UserSettings;
import com.tanquecheio.vehicle.VehicleService;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/**
 * Testes do StatsService SEM Spring e SEM banco. As três dependências são "dublês" do
 * Mockito (objetos de mentira que devolvem o que mandamos) e o relógio é fixo em
 * 15/06/2026, para o filtro de meses dar sempre o mesmo resultado.
 */
class StatsServiceTest {

    private static final long VEHICLE = 7L;
    private static final long USER = 3L;

    private VehicleService vehicleService;
    private RefuelingService refuelingService;
    private SettingsService settingsService;
    private StatsService service;

    @BeforeEach
    void setUp() {
        vehicleService = mock(VehicleService.class);
        refuelingService = mock(RefuelingService.class);
        settingsService = mock(SettingsService.class);
        Clock clock = Clock.fixed(Instant.parse("2026-06-15T12:00:00Z"), ZoneOffset.UTC);
        service = new StatsService(vehicleService, refuelingService, settingsService, clock);
        withSettings(false, "3", "40"); // padrão dos testes: aviso desligado
        withRefuelings(); // padrão: carro sem abastecimentos
    }

    // ------------------------------------------------------------------ ajudantes

    private void withSettings(boolean alertEnabled, String min, String max) {
        UserSettings settings = mock(UserSettings.class);
        when(settings.isAlertEnabled()).thenReturn(alertEnabled);
        when(settings.getMinKmPerLiter()).thenReturn(new BigDecimal(min));
        when(settings.getMaxKmPerLiter()).thenReturn(new BigDecimal(max));
        when(settingsService.forUser(USER)).thenReturn(settings);
    }

    /** O repositório real devolve do mais recente para o mais antigo; imitamos isso. */
    private void withRefuelings(RefuelingData... data) {
        List<RefuelingData> reversed = new java.util.ArrayList<>(List.of(data));
        java.util.Collections.reverse(reversed);
        when(refuelingService.listForVehicle(VEHICLE)).thenReturn(reversed);
    }

    private static RefuelingData r(long id, String date, int km, String liters, String price, FuelType fuel,
                                   boolean full) {
        return new RefuelingData(id, LocalDate.parse(date), km, new BigDecimal(liters), new BigDecimal(price),
                fuel, full);
    }

    private static RefuelingData full(long id, String date, int km, String liters, String price) {
        return r(id, date, km, liters, price, FuelType.GASOLINE, true);
    }

    private static BigDecimal bd(String value) {
        return new BigDecimal(value);
    }

    // ------------------------------------------------------------------ testes

    @Test
    void summaryOfSpecExample() {
        // 10000 completo; 20 L parcial; 10600 completo com 30 L -> 600 km / 50 L = 12 km/l.
        // Custo: 120 (parcial) + 180 (completo) = 300 -> 300 / 600 = 0,5 por km.
        withRefuelings(
                full(1, "2026-01-01", 10000, "40.0", "240.00"),
                r(2, "2026-01-10", 10300, "20.0", "120.00", FuelType.GASOLINE, false),
                full(3, "2026-01-20", 10600, "30.0", "180.00"));

        SummaryResponse summary = service.summary(VEHICLE, USER, null);

        assertThat(summary.averageKmPerLiter()).isEqualTo(bd("12.0000"));
        assertThat(summary.lastKmPerLiter()).isEqualTo(bd("12.0000"));
        assertThat(summary.averageCostPerKm()).isEqualTo(bd("0.5000"));
    }

    @Test
    void emptyVehicleReturnsNullsAndEmptyLists() {
        assertEmpty(); // nenhum abastecimento

        // Um único completo: serve só de ponto de partida, ainda não há ciclo.
        withRefuelings(full(1, "2026-01-01", 1000, "40.0", "240.00"));
        SummaryResponse summary = service.summary(VEHICLE, USER, null);
        assertThat(summary).isEqualTo(new SummaryResponse(null, null, null));
        assertThat(service.consumption(VEHICLE, USER, null)).isEmpty();
        assertThat(service.fuelComparison(VEHICLE, USER, null)).isEmpty();
        // Mas os gráficos de registros já têm o que mostrar.
        assertThat(service.pricePerLiter(VEHICLE, USER, null)).hasSize(1);
        assertThat(service.monthlySpend(VEHICLE, USER, null)).hasSize(1);

        // Só parciais: nenhum ciclo.
        withRefuelings(
                r(1, "2026-01-01", 1000, "10.0", "60.00", FuelType.GASOLINE, false),
                r(2, "2026-01-05", 1100, "10.0", "60.00", FuelType.GASOLINE, false));
        assertThat(service.summary(VEHICLE, USER, null)).isEqualTo(new SummaryResponse(null, null, null));
        assertThat(service.consumption(VEHICLE, USER, null)).isEmpty();
        assertThat(service.fuelComparison(VEHICLE, USER, null)).isEmpty();
    }

    private void assertEmpty() {
        assertThat(service.summary(VEHICLE, USER, null)).isEqualTo(new SummaryResponse(null, null, null));
        assertThat(service.consumption(VEHICLE, USER, null)).isEmpty();
        assertThat(service.pricePerLiter(VEHICLE, USER, null)).isEmpty();
        assertThat(service.monthlySpend(VEHICLE, USER, null)).isEmpty();
        assertThat(service.fuelComparison(VEHICLE, USER, null)).isEmpty();
    }

    @Test
    void mixedFuelCycleCountsInSummaryButNotInComparison() {
        withRefuelings(
                full(1, "2026-01-01", 1000, "40.0", "240.00"),
                // ciclo 1: só gasolina, 400 km / 40 L, custo 240
                full(2, "2026-02-01", 1400, "40.0", "240.00"),
                // ciclo 2: etanol parcial + gasolina completa = misto, 400 km / 50 L, custo 300
                r(3, "2026-02-10", 1600, "20.0", "80.00", FuelType.ETHANOL, false),
                full(4, "2026-03-01", 1800, "30.0", "220.00"));

        // resumo: (400 + 400) / (40 + 50) = 8,8889
        assertThat(service.summary(VEHICLE, USER, null).averageKmPerLiter()).isEqualTo(bd("8.8889"));
        assertThat(service.consumption(VEHICLE, USER, null)).hasSize(2);

        // comparação: só o ciclo 1 (gasolina). 240 / 400 = 0,6
        assertThat(service.fuelComparison(VEHICLE, USER, null))
                .containsExactly(new FuelComparison(FuelType.GASOLINE, bd("0.6000"), 1));
    }

    @Test
    void outOfRangeFlaggedOnlyWhenAlertEnabled() {
        // Todos com 10 L, então km/l = km rodados / 10. Faixa do usuário: 8 a 15.
        withRefuelings(
                full(1, "2026-01-01", 0, "10.0", "60.00"),
                full(2, "2026-01-02", 80, "10.0", "60.00"),   // 8  = mínimo exato
                full(3, "2026-01-03", 230, "10.0", "60.00"),  // 15 = máximo exato
                full(4, "2026-01-04", 300, "10.0", "60.00"),  // 7  abaixo
                full(5, "2026-01-05", 460, "10.0", "60.00"),  // 16 acima
                full(6, "2026-01-06", 560, "10.0", "60.00")); // 10 normal

        withSettings(true, "8", "15");
        assertThat(service.consumption(VEHICLE, USER, null))
                .extracting(ConsumptionPoint::outOfRange)
                .containsExactly(false, false, true, true, false);

        withSettings(false, "8", "15"); // mesmos dados, aviso desligado
        assertThat(service.consumption(VEHICLE, USER, null))
                .extracting(ConsumptionPoint::outOfRange)
                .containsOnly(false);
    }

    @Test
    void monthsFilterKeepsOnlyRecentRecords() {
        // "Hoje" = 15/06/2026; months=3 -> corte em 15/03/2026 (inclusive).
        withRefuelings(
                full(1, "2026-01-10", 1000, "40.0", "240.00"),
                r(5, "2026-02-01", 1200, "10.0", "60.00", FuelType.GASOLINE, false),
                full(2, "2026-02-10", 1400, "40.0", "240.00"),  // ciclo 1 (fecha 10/02): fora
                full(3, "2026-03-15", 1800, "40.0", "260.00"),  // ciclo 2 (fecha 15/03): dentro (no limite)
                full(4, "2026-05-05", 2200, "20.0", "140.00")); // ciclo 3 (fecha 05/05): dentro

        List<ConsumptionPoint> all = service.consumption(VEHICLE, USER, null);
        List<ConsumptionPoint> recent = service.consumption(VEHICLE, USER, 3);

        // ciclos filtrados pela data de FECHAMENTO
        assertThat(recent).extracting(ConsumptionPoint::date)
                .containsExactly(LocalDate.parse("2026-03-15"), LocalDate.parse("2026-05-05"));
        // os números de um ciclo mantido são idênticos aos do histórico inteiro
        assertThat(all).hasSize(3);
        assertThat(recent).isEqualTo(all.subList(1, 3));
        assertThat(all.get(0).kmPerLiter()).isEqualTo(bd("8.0000")); // ciclo 1 tinha o parcial: 400 / 50

        // preço por litro filtrado pela data do registro
        assertThat(service.pricePerLiter(VEHICLE, USER, 3)).extracting(PricePoint::date)
                .containsExactly(LocalDate.parse("2026-03-15"), LocalDate.parse("2026-05-05"));
        // gasto mensal filtrado pelo mês dos registros mantidos
        assertThat(service.monthlySpend(VEHICLE, USER, 3)).containsExactly(
                new MonthlySpend("2026-03", bd("260.00")),
                new MonthlySpend("2026-05", bd("140.00")));
        // o resumo e a comparação também respeitam o filtro: (400 + 400) / (40 + 20) = 13,3333
        assertThat(service.summary(VEHICLE, USER, 3).averageKmPerLiter()).isEqualTo(bd("13.3333"));
        assertThat(service.fuelComparison(VEHICLE, USER, 3))
                .containsExactly(new FuelComparison(FuelType.GASOLINE, bd("0.5000"), 2)); // 400 / 800
        // sem filtro continua valendo o histórico todo: jan, fev, mar e mai
        assertThat(service.monthlySpend(VEHICLE, USER, null)).hasSize(4);
    }

    @Test
    void monthlySpendWithMonthsFilterStartsAtTheFirstDayOfTheCutoffMonth() {
        // "Hoje" = 15/06/2026; months=3 -> corte por dia em 15/03/2026, mas o gasto mensal soma
        // por MES: o primeiro mes precisa vir inteiro (a partir de 01/03), senao pareceria barato.
        withRefuelings(
                full(1, "2026-02-27", 1000, "40.0", "200.00"),  // fevereiro: antes do mes de corte, fora
                full(2, "2026-03-02", 1400, "40.0", "100.00"),  // marco, ANTES do dia 15: tem que entrar
                full(3, "2026-03-20", 1800, "40.0", "150.00"),  // marco, depois do dia 15
                full(4, "2026-05-05", 2200, "20.0", "140.00"));

        assertThat(service.monthlySpend(VEHICLE, USER, 3)).containsExactly(
                new MonthlySpend("2026-03", bd("250.00")),   // 100 + 150, e nao so 150
                new MonthlySpend("2026-05", bd("140.00")));
        // Os outros graficos continuam cortando pelo DIA (o registro de 02/03 fica de fora).
        assertThat(service.pricePerLiter(VEHICLE, USER, 3)).extracting(PricePoint::date)
                .containsExactly(LocalDate.parse("2026-03-20"), LocalDate.parse("2026-05-05"));
    }

    @Test
    void monthlySpendIncludesPartials() {
        withRefuelings(
                full(1, "2026-01-05", 1000, "40.0", "240.00"),
                r(2, "2026-01-20", 1200, "10.0", "50.5", FuelType.GASOLINE, false), // parcial conta
                full(3, "2026-01-28", 1400, "40.0", "240.25"),
                full(4, "2026-03-02", 1800, "40.0", "100.00"));

        assertThat(service.monthlySpend(VEHICLE, USER, null)).containsExactly(
                new MonthlySpend("2026-01", bd("530.75")),
                new MonthlySpend("2026-03", bd("100.00"))); // fevereiro não aparece (sem zero)
        assertThat(service.monthlySpend(VEHICLE, USER, null).get(0).total().scale()).isEqualTo(2);
    }

    @Test
    void averagesAreWeightedNotMeanOfRatios() {
        // Ciclo A: 100 km com 10 L = 10 km/l. Ciclo B: 600 km com 20 L = 30 km/l.
        // Média das razões seria 20. A correta (ponderada) é 700 / 30 = 23,3333.
        withRefuelings(
                full(1, "2026-01-01", 1000, "30.0", "180.00"),
                full(2, "2026-01-10", 1100, "10.0", "50.00"),
                full(3, "2026-01-20", 1700, "20.0", "100.00"));

        SummaryResponse summary = service.summary(VEHICLE, USER, null);

        assertThat(summary.averageKmPerLiter()).isEqualTo(bd("23.3333"));
        assertThat(summary.averageCostPerKm()).isEqualTo(bd("0.2143")); // 150 / 700
    }

    @Test
    void lastKmPerLiterComesFromMostRecentCycle() {
        withRefuelings(
                full(1, "2026-01-01", 1000, "30.0", "180.00"),
                full(2, "2026-01-10", 1100, "10.0", "50.00"),   // 10 km/l
                full(3, "2026-01-20", 1700, "20.0", "100.00"),  // 30 km/l
                full(4, "2026-02-01", 1900, "20.0", "100.00")); // 10 km/l, o mais recente

        assertThat(service.summary(VEHICLE, USER, null).lastKmPerLiter()).isEqualTo(bd("10.0000"));
    }

    @Test
    void pricePerLiterIncludesPartialsInChronologicalOrder() {
        withRefuelings(
                full(1, "2026-01-01", 1000, "40.0", "240.00"),
                r(3, "2026-01-10", 1300, "30.0", "100.00", FuelType.ETHANOL, false), // 3,3333, parcial
                r(2, "2026-01-10", 1200, "10.0", "40.00", FuelType.GASOLINE, false), // mesma data, km menor vem antes
                full(4, "2026-01-20", 1600, "40.0", "260.00"));

        assertThat(service.pricePerLiter(VEHICLE, USER, null)).containsExactly(
                new PricePoint(LocalDate.parse("2026-01-01"), bd("6.0000"), FuelType.GASOLINE),
                new PricePoint(LocalDate.parse("2026-01-10"), bd("4.0000"), FuelType.GASOLINE),
                new PricePoint(LocalDate.parse("2026-01-10"), bd("3.3333"), FuelType.ETHANOL),
                new PricePoint(LocalDate.parse("2026-01-20"), bd("6.5000"), FuelType.GASOLINE));
    }

    @Test
    void fuelComparisonGroupsFuelsSeparatelyInEnumOrder() {
        withRefuelings(
                r(1, "2026-01-01", 1000, "40.0", "240.00", FuelType.GASOLINE, true),
                // primeiro ciclo cronológico: etanol, 400 km, custo 200 -> 0,5
                r(2, "2026-02-01", 1400, "40.0", "200.00", FuelType.ETHANOL, true),
                // segundo: gasolina, 300 km, custo 240 -> 0,8
                r(3, "2026-03-01", 1700, "40.0", "240.00", FuelType.GASOLINE, true),
                // terceiro: etanol, 100 km, custo 100 -> etanol: 300 / 500 = 0,6
                r(4, "2026-04-01", 1800, "20.0", "100.00", FuelType.ETHANOL, true));

        assertThat(service.fuelComparison(VEHICLE, USER, null)).containsExactly(
                new FuelComparison(FuelType.GASOLINE, bd("0.8000"), 1),
                new FuelComparison(FuelType.ETHANOL, bd("0.6000"), 2));
    }

    @Test
    void monthsMustBePositive() {
        for (int invalid : new int[] {0, -1}) {
            assertThatThrownBy(() -> service.summary(VEHICLE, USER, invalid))
                    .isInstanceOf(ApiException.class)
                    .hasMessageContaining("months");
            assertThatThrownBy(() -> service.monthlySpend(VEHICLE, USER, invalid))
                    .isInstanceOf(ApiException.class);
        }
    }

    @Test
    void foreignVehicleIsRejectedBeforeReadingAnyData() {
        when(vehicleService.getOwned(VEHICLE, USER)).thenThrow(new NotFoundException("Carro não encontrado"));

        assertThatThrownBy(() -> service.summary(VEHICLE, USER, null)).isInstanceOf(NotFoundException.class);
        assertThatThrownBy(() -> service.pricePerLiter(VEHICLE, USER, null)).isInstanceOf(NotFoundException.class);
        verify(refuelingService, never()).listForVehicle(any());
    }
}
