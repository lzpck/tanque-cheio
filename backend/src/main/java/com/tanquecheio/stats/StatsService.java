package com.tanquecheio.stats;

import com.tanquecheio.common.ApiException;
import com.tanquecheio.consumption.ConsumptionCalculator;
import com.tanquecheio.consumption.Cycle;
import com.tanquecheio.consumption.RefuelingData;
import com.tanquecheio.refueling.FuelType;
import com.tanquecheio.refueling.RefuelingResponse;
import com.tanquecheio.refueling.RefuelingService;
import com.tanquecheio.settings.SettingsService;
import com.tanquecheio.settings.UserSettings;
import com.tanquecheio.vehicle.VehicleService;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Clock;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

/**
 * Monta as estatísticas e os dados dos gráficos a partir dos abastecimentos do carro.
 *
 * <p>Nada é guardado no banco: a cada pedido lemos os abastecimentos, calculamos os ciclos
 * e montamos a resposta (veja docs/decisoes/0003-consumo-calculado-na-hora.md).
 *
 * <p>Por que esta classe NÃO tem {@code @Transactional(readOnly = true)}? Porque
 * {@code SettingsService.forUser} pode ESCREVER: se o usuário ainda não tem configurações,
 * ela cria a linha com os valores padrão. Uma transação "somente leitura" recusaria essa
 * escrita. Cada serviço que chamamos abre a própria transação, e isso basta aqui.
 *
 * <p>Todo método público começa conferindo que o carro é do usuário (404 se não for): é
 * essa conferência que autoriza chamar {@code RefuelingService.listForVehicle}, que não
 * confere o dono sozinho.
 */
@Service
public class StatsService {

    /** Casas decimais das médias; o mesmo que o ConsumptionCalculator usa nos ciclos. */
    private static final int SCALE = 4;

    private final VehicleService vehicleService;
    private final RefuelingService refuelingService;
    private final SettingsService settingsService;
    private final Clock clock;

    public StatsService(VehicleService vehicleService, RefuelingService refuelingService,
                        SettingsService settingsService, Clock clock) {
        this.vehicleService = vehicleService;
        this.refuelingService = refuelingService;
        this.settingsService = settingsService;
        this.clock = clock;
    }

    public SummaryResponse summary(Long vehicleId, Long userId, Integer months) {
        List<Cycle> cycles = cyclesInPeriod(vehicleId, userId, months);
        if (cycles.isEmpty()) {
            // Sem ciclo não há o que calcular: tudo null, e a resposta segue sendo 200.
            return new SummaryResponse(null, null, null);
        }
        // Média PONDERADA: soma dos km / soma dos litros, e não a média dos km/l de cada ciclo.
        // Um ciclo de 600 km pesa mais que um de 100 km, como é na vida real (veja o relatório
        // da Task 7 para um exemplo numérico).
        BigDecimal totalKm = sumKm(cycles);
        BigDecimal totalLiters = cycles.stream().map(Cycle::liters).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalCost = sumCost(cycles);

        // O mais recente é o de maior data. Percorremos na ordem do calculador e trocamos
        // também quando a data é igual, assim num empate vence o último da ordem.
        Cycle last = cycles.get(0);
        for (Cycle c : cycles) {
            if (!c.endDate().isBefore(last.endDate())) {
                last = c;
            }
        }
        return new SummaryResponse(
                totalKm.divide(totalLiters, SCALE, RoundingMode.HALF_UP),
                last.kmPerLiter(),
                totalCost.divide(totalKm, SCALE, RoundingMode.HALF_UP));
    }

    public List<ConsumptionPoint> consumption(Long vehicleId, Long userId, Integer months) {
        List<Cycle> cycles = cyclesInPeriod(vehicleId, userId, months);
        // As configurações são lidas a cada pedido (e não guardadas): se o usuário mudar a
        // faixa de km/l, o próximo gráfico já reflete a mudança.
        UserSettings settings = settingsService.forUser(userId);
        return cycles.stream()
                .sorted(Comparator.comparing(Cycle::endDate)) // sorted() é estável: empate mantém a ordem do calculador
                .map(c -> new ConsumptionPoint(c.endDate(), c.kmPerLiter(), c.costPerKm(), isOutOfRange(c, settings)))
                .toList();
    }

    public List<PricePoint> pricePerLiter(Long vehicleId, Long userId, Integer months) {
        return refuelingsInPeriod(vehicleId, userId, months).stream()
                .sorted(Comparator.comparing(RefuelingData::date)
                        .thenComparingInt(RefuelingData::odometerKm)
                        .thenComparingLong(RefuelingData::id))
                .map(r -> new PricePoint(r.date(), RefuelingResponse.pricePerLiter(r.totalPrice(), r.liters()),
                        r.fuelType()))
                .toList();
    }

    public List<MonthlySpend> monthlySpend(Long vehicleId, Long userId, Integer months) {
        // TreeMap mantém as chaves ordenadas (YearMonth é comparável), então o resultado já sai
        // em ordem cronológica. Só existem meses que têm registros: não preenchemos com zero.
        Map<YearMonth, BigDecimal> totals = new TreeMap<>();
        // O corte do filtro é por DIA ("hoje menos N meses"), mas aqui os valores são somados por
        // MÊS. Se usássemos o corte cru, o primeiro mês do gráfico só teria os abastecimentos a
        // partir do dia de corte e pareceria artificialmente barato (gasto pela metade).
        // Por isso começamos no dia 1 do mês da data de corte: o primeiro mês sai COMPLETO.
        LocalDate cutoff = cutoff(months);
        LocalDate firstDay = cutoff == null ? null : cutoff.withDayOfMonth(1);
        for (RefuelingData r : refuelingsFrom(vehicleId, userId, firstDay)) {
            totals.merge(YearMonth.from(r.date()), r.totalPrice(), BigDecimal::add);
        }
        return totals.entrySet().stream()
                .map(e -> new MonthlySpend(e.getKey().toString(), e.getValue().setScale(2, RoundingMode.HALF_UP)))
                .toList();
    }

    public List<FuelComparison> fuelComparison(Long vehicleId, Long userId, Integer months) {
        // Só ciclos de UM combustível: num ciclo misto não dá para dizer de quem é o custo.
        // Esses ciclos ainda contam no resumo e no gráfico de consumo, só não aqui.
        // EnumMap itera na ordem do enum, que é a ordem pedida na resposta.
        Map<FuelType, List<Cycle>> byFuel = new EnumMap<>(FuelType.class);
        for (Cycle c : cyclesInPeriod(vehicleId, userId, months)) {
            if (c.fuels().size() == 1) {
                byFuel.computeIfAbsent(c.fuels().iterator().next(), f -> new ArrayList<>()).add(c);
            }
        }
        return byFuel.entrySet().stream()
                .map(e -> new FuelComparison(
                        e.getKey(),
                        sumCost(e.getValue()).divide(sumKm(e.getValue()), SCALE, RoundingMode.HALF_UP),
                        e.getValue().size()))
                .toList();
    }

    // ---------------------------------------------------------------- peças compartilhadas

    /**
     * Ciclos do carro dentro do período pedido. É o único lugar onde "ciclos + filtro de
     * meses" acontece, e todos os endpoints baseados em ciclos passam por aqui.
     *
     * <p>Por que calcular os ciclos no histórico INTEIRO e só depois filtrar? Um ciclo vai de
     * um abastecimento completo ao próximo. Se filtrássemos os abastecimentos ANTES, o
     * primeiro completo do período perderia o seu "ponto de partida" e o ciclo que cruza a
     * borda da janela sumiria ou seria medido errado. Calculando tudo e filtrando pela data
     * de fechamento, os números de um ciclo nunca mudam por causa do filtro.
     */
    private List<Cycle> cyclesInPeriod(Long vehicleId, Long userId, Integer months) {
        LocalDate cutoff = cutoff(months); // valida months antes de qualquer acesso a dados
        vehicleService.getOwned(vehicleId, userId);
        List<RefuelingData> all = refuelingService.listForVehicle(vehicleId);
        return ConsumptionCalculator.cycles(all).stream()
                .filter(c -> cutoff == null || !c.endDate().isBefore(cutoff))
                .toList();
    }

    /** Abastecimentos (parciais incluídos) do período, para os gráficos que não dependem de ciclo. */
    private List<RefuelingData> refuelingsInPeriod(Long vehicleId, Long userId, Integer months) {
        return refuelingsFrom(vehicleId, userId, cutoff(months));
    }

    /** Abastecimentos do carro a partir de uma data (inclusive); {@code null} = todos. */
    private List<RefuelingData> refuelingsFrom(Long vehicleId, Long userId, LocalDate cutoff) {
        vehicleService.getOwned(vehicleId, userId);
        return refuelingService.listForVehicle(vehicleId).stream()
                .filter(r -> cutoff == null || !r.date().isBefore(cutoff))
                .toList();
    }

    /**
     * Data de corte do filtro: hoje menos N meses (inclusive: itens nessa data entram).
     * null = sem filtro. "Hoje" vem do Clock injetado para o teste poder fixar a data.
     */
    private LocalDate cutoff(Integer months) {
        if (months == null) {
            return null;
        }
        if (months <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "O parâmetro months deve ser um número inteiro maior que zero");
        }
        return LocalDate.now(clock).minusMonths(months);
    }

    /** Fora da faixa só se o aviso estiver ligado; exatamente no mínimo ou no máximo ainda é normal. */
    private static boolean isOutOfRange(Cycle cycle, UserSettings settings) {
        return settings.isAlertEnabled()
                && (cycle.kmPerLiter().compareTo(settings.getMinKmPerLiter()) < 0
                || cycle.kmPerLiter().compareTo(settings.getMaxKmPerLiter()) > 0);
    }

    private static BigDecimal sumKm(List<Cycle> cycles) {
        return BigDecimal.valueOf(cycles.stream().mapToLong(Cycle::km).sum());
    }

    private static BigDecimal sumCost(List<Cycle> cycles) {
        return cycles.stream().map(Cycle::cost).reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
