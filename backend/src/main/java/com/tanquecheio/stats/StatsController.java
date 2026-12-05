package com.tanquecheio.stats;

import com.tanquecheio.auth.CurrentUser;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Porta HTTP das estatísticas e dos dados dos gráficos. Só leitura (GET).
 *
 * <p>Todas as rotas aceitam {@code ?months=N} (opcional): considera só os últimos N meses.
 * Sem o parâmetro, vale todo o histórico. A conferência de que o carro é do usuário logado
 * acontece no serviço.
 */
@RestController
@RequestMapping("/api/vehicles/{vehicleId}/stats")
public class StatsController {

    private final StatsService service;

    public StatsController(StatsService service) {
        this.service = service;
    }

    @GetMapping("/summary")
    public SummaryResponse summary(@PathVariable Long vehicleId, @RequestParam(required = false) Integer months) {
        return service.summary(vehicleId, CurrentUser.id(), months);
    }

    @GetMapping("/consumption")
    public List<ConsumptionPoint> consumption(@PathVariable Long vehicleId,
                                              @RequestParam(required = false) Integer months) {
        return service.consumption(vehicleId, CurrentUser.id(), months);
    }

    @GetMapping("/price-per-liter")
    public List<PricePoint> pricePerLiter(@PathVariable Long vehicleId,
                                          @RequestParam(required = false) Integer months) {
        return service.pricePerLiter(vehicleId, CurrentUser.id(), months);
    }

    @GetMapping("/monthly-spend")
    public List<MonthlySpend> monthlySpend(@PathVariable Long vehicleId,
                                           @RequestParam(required = false) Integer months) {
        return service.monthlySpend(vehicleId, CurrentUser.id(), months);
    }

    @GetMapping("/fuel-comparison")
    public List<FuelComparison> fuelComparison(@PathVariable Long vehicleId,
                                               @RequestParam(required = false) Integer months) {
        return service.fuelComparison(vehicleId, CurrentUser.id(), months);
    }
}
