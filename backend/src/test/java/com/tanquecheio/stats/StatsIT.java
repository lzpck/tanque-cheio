package com.tanquecheio.stats;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.tanquecheio.AbstractIT;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

/** Testes de ponta a ponta (HTTP + segurança + banco) das rotas de estatísticas. */
class StatsIT extends AbstractIT {

    private static final List<String> ENDPOINTS =
            List.of("summary", "consumption", "price-per-liter", "monthly-spend", "fuel-comparison");

    private static String bearer(String token) {
        return "Bearer " + token;
    }

    private long createVehicle(String token) throws Exception {
        String body = mockMvc.perform(post("/api/vehicles")
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Gol\",\"tankCapacityLiters\":80.0}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(body).get("id").asLong();
    }

    private void refuel(long vehicleId, String token, String date, int km, String liters, String price,
                        boolean fullTank) throws Exception {
        String body = "{\"date\":\"" + date + "\",\"odometerKm\":" + km + ",\"liters\":" + liters
                + ",\"totalPrice\":" + price + ",\"fuelType\":\"GASOLINE\",\"station\":\"Posto X\","
                + "\"fullTank\":" + fullTank + "}";
        mockMvc.perform(post("/api/vehicles/" + vehicleId + "/refuelings")
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated());
    }

    private String getJson(String token, long vehicleId, String endpoint, String query, int expectedStatus)
            throws Exception {
        return mockMvc.perform(get("/api/vehicles/" + vehicleId + "/stats/" + endpoint + query)
                        .header("Authorization", bearer(token)))
                .andExpect(status().is(expectedStatus))
                .andReturn().getResponse().getContentAsString();
    }

    @Test
    void otherUsersVehicleReturns404() throws Exception {
        String owner = registerAndLogin();
        String intruder = registerAndLogin();
        long vehicleId = createVehicle(owner);

        for (String endpoint : ENDPOINTS) {
            getJson(intruder, vehicleId, endpoint, "", 404);
            getJson(owner, 999_999_999L, endpoint, "", 404); // carro que não existe
        }
    }

    @Test
    void summaryAndConsumptionOfSpecExample() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);
        refuel(vehicleId, token, "2026-01-01", 10000, "40.0", "240.00", true);
        refuel(vehicleId, token, "2026-01-10", 10300, "20.0", "120.00", false);
        refuel(vehicleId, token, "2026-01-20", 10600, "30.0", "180.00", true);

        JsonNode summary = objectMapper.readTree(getJson(token, vehicleId, "summary", "", 200));
        assertThat(summary.get("averageKmPerLiter").decimalValue()).isEqualByComparingTo(new BigDecimal("12"));
        assertThat(summary.get("lastKmPerLiter").decimalValue()).isEqualByComparingTo(new BigDecimal("12"));
        assertThat(summary.get("averageCostPerKm").decimalValue()).isEqualByComparingTo(new BigDecimal("0.5"));

        JsonNode consumption = objectMapper.readTree(getJson(token, vehicleId, "consumption", "", 200));
        assertThat(consumption).hasSize(1);
        assertThat(consumption.get(0).get("date").asText()).isEqualTo("2026-01-20"); // texto ISO, não array
        assertThat(consumption.get(0).get("kmPerLiter").decimalValue()).isEqualByComparingTo(new BigDecimal("12"));
        assertThat(consumption.get(0).get("outOfRange").asBoolean()).isFalse();

        JsonNode prices = objectMapper.readTree(getJson(token, vehicleId, "price-per-liter", "", 200));
        assertThat(prices).hasSize(3);
        assertThat(prices.get(0).get("fuelType").asText()).isEqualTo("GASOLINE");

        JsonNode spend = objectMapper.readTree(getJson(token, vehicleId, "monthly-spend", "", 200));
        assertThat(spend).hasSize(1);
        assertThat(spend.get(0).get("month").asText()).isEqualTo("2026-01");
        assertThat(spend.get(0).get("total").decimalValue()).isEqualByComparingTo(new BigDecimal("540"));

        JsonNode comparison = objectMapper.readTree(getJson(token, vehicleId, "fuel-comparison", "", 200));
        assertThat(comparison).hasSize(1);
        assertThat(comparison.get(0).get("cycles").asInt()).isEqualTo(1);

        // months válido e grande mantém tudo; pequeno demais (os dados são de jan/2026) pode esvaziar
        getJson(token, vehicleId, "summary", "?months=1200", 200);
    }

    @Test
    void invalidMonthsReturns400() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);
        for (String endpoint : ENDPOINTS) {
            for (String bad : List.of("0", "-3", "abc")) {
                mockMvc.perform(get("/api/vehicles/" + vehicleId + "/stats/" + endpoint + "?months=" + bad)
                                .header("Authorization", bearer(token)))
                        .andExpect(status().isBadRequest())
                        .andExpect(jsonPath("$.error").isNotEmpty());
            }
        }
    }

    @Test
    void withoutTokenReturns401() throws Exception {
        mockMvc.perform(get("/api/vehicles/1/stats/summary")).andExpect(status().isUnauthorized());
    }

    @Test
    void vehicleWithoutRefuelingsReturnsNullsAndEmptyLists() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);

        mockMvc.perform(get("/api/vehicles/" + vehicleId + "/stats/summary")
                        .header("Authorization", bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.averageKmPerLiter").value((Object) null))
                .andExpect(jsonPath("$.lastKmPerLiter").value((Object) null))
                .andExpect(jsonPath("$.averageCostPerKm").value((Object) null));
        for (String endpoint : ENDPOINTS.subList(1, ENDPOINTS.size())) {
            assertThat(objectMapper.readTree(getJson(token, vehicleId, endpoint, "", 200))).isEmpty();
        }
    }
}
