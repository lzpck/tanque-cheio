package com.tanquecheio.refueling;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;

/**
 * O que devolvemos ao cliente. Sem vehicleId/userId: o cliente já sabe de qual carro pediu.
 *
 * pricePerLiter (preço por litro) é calculado aqui, na hora, e não guardado no banco: é
 * derivado de dois campos que já temos, e guardar duplicaria a informação (e poderia ficar
 * desatualizada). Divisão em BigDecimal exige dizer quantas casas e como arredondar; usamos
 * 4 casas, HALF_UP (0,5 sobe, como na escola). O plano diz que o arredondamento "bonito" é
 * só na tela; 4 casas mantém precisão de sobra sem expor dízima infinita.
 */
public record RefuelingResponse(
        Long id,
        LocalDate date,
        int odometerKm,
        BigDecimal liters,
        BigDecimal totalPrice,
        FuelType fuelType,
        String station,
        boolean fullTank,
        BigDecimal pricePerLiter) {

    static RefuelingResponse from(Refueling r) {
        // liters nunca é zero (validado e CHECK no banco), então a divisão é segura.
        BigDecimal pricePerLiter = r.getTotalPrice().divide(r.getLiters(), 4, RoundingMode.HALF_UP);
        return new RefuelingResponse(r.getId(), r.getDate(), r.getOdometerKm(), r.getLiters(),
                r.getTotalPrice(), r.getFuelType(), r.getStation(), r.isFullTank(), pricePerLiter);
    }
}
