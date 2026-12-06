package com.tanquecheio.refueling;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.tanquecheio.common.ApiException;
import com.tanquecheio.vehicle.Vehicle;
import com.tanquecheio.vehicle.VehicleService;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/**
 * Testa a regra "a data não pode ser no futuro" SEM Spring e SEM banco: repositório e serviço
 * de carros são dublês do Mockito, e o relógio é fixo. O ponto principal é o FUSO: o relógio do
 * projeto marca UTC, mas "hoje" para o dono é o dia de Brasília (UTC-3).
 */
class RefuelingServiceTest {

    private static final long VEHICLE = 7L;
    private static final long USER = 3L;

    private RefuelingRepository repository;
    private RefuelingService service;

    /**
     * Monta o serviço com o relógio parado em {@code utcInstant}. Em 2026-12-06T02:00Z ainda é
     * 05/12 às 23h em São Paulo: o "hoje" do dono é 05/12, embora em UTC já seja dia 06.
     */
    private void clockAt(String utcInstant) {
        repository = mock(RefuelingRepository.class);
        when(repository.saveAndFlush(any(Refueling.class))).thenAnswer(call -> call.getArgument(0));
        VehicleService vehicleService = mock(VehicleService.class);
        Vehicle vehicle = mock(Vehicle.class);
        when(vehicle.getId()).thenReturn(VEHICLE);
        when(vehicle.getTankCapacityLiters()).thenReturn(new BigDecimal("50.00"));
        when(vehicleService.getOwned(VEHICLE, USER)).thenReturn(vehicle);
        service = new RefuelingService(repository, vehicleService,
                Clock.fixed(Instant.parse(utcInstant), ZoneOffset.UTC));
    }

    private static RefuelingRequest requestOn(String date) {
        return new RefuelingRequest(LocalDate.parse(date), 1000, new BigDecimal("40.0"),
                new BigDecimal("240.00"), FuelType.GASOLINE, "Posto X", true);
    }

    @BeforeEach
    void setUp() {
        clockAt("2026-12-06T02:00:00Z"); // 05/12/2026 23:00 em São Paulo
    }

    @Test
    void todayInSaoPauloIsAcceptedEvenWhenUtcAlreadyIsTomorrow() {
        assertThatCode(() -> service.create(VEHICLE, USER, requestOn("2026-12-05"))).doesNotThrowAnyException();
    }

    @Test
    void tomorrowInSaoPauloIsRejectedWithAPortugueseMessage() {
        // 06/12 é o "hoje" em UTC, mas ainda é AMANHÃ para o dono: tem que ser recusado.
        assertThatThrownBy(() -> service.create(VEHICLE, USER, requestOn("2026-12-06")))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("não pode ser no futuro");
        verify(repository, never()).saveAndFlush(any());
    }

    @Test
    void aTypoLike2062IsRejected() {
        assertThatThrownBy(() -> service.create(VEHICLE, USER, requestOn("2062-01-10")))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("não pode ser no futuro");
    }

    @Test
    void pastDatesStillWork() {
        assertThatCode(() -> service.create(VEHICLE, USER, requestOn("2026-01-10"))).doesNotThrowAnyException();
        verify(repository).saveAndFlush(any(Refueling.class));
    }

    @Test
    void updateAlsoRejectsAFutureDate() {
        Refueling existing = new Refueling(VEHICLE, LocalDate.parse("2026-01-10"), 1000, new BigDecimal("40.0"),
                new BigDecimal("240.00"), FuelType.GASOLINE, null, true);
        when(repository.findByIdAndVehicleId(5L, VEHICLE)).thenReturn(java.util.Optional.of(existing));

        assertThatThrownBy(() -> service.update(VEHICLE, 5L, USER, requestOn("2027-01-10")))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("não pode ser no futuro");
        assertThat(existing.getDate()).isEqualTo(LocalDate.parse("2026-01-10")); // nada mudou
    }
}
