package com.tanquecheio.vehicle;

import java.math.BigDecimal;

/** DTO com o que devolvemos ao cliente. Propositalmente sem userId: o cliente já sabe quem é. */
public record VehicleResponse(Long id, String name, String plate, Integer year, BigDecimal tankCapacityLiters) {

    static VehicleResponse from(Vehicle v) {
        return new VehicleResponse(v.getId(), v.getName(), v.getPlate(), v.getYear(), v.getTankCapacityLiters());
    }
}
