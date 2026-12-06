package com.tanquecheio.refueling;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.tanquecheio.AbstractIT;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * Testes dos abastecimentos. Cada teste cria os próprios usuários e carros (e-mails únicos),
 * então não dependem da ordem de execução. O carro padrao tem tanque de 50 litros.
 */
class RefuelingIT extends AbstractIT {

    @Autowired
    private JdbcTemplate jdbc;

    private static String bearer(String token) {
        return "Bearer " + token;
    }

    private long createVehicle(String token) throws Exception {
        String body = mockMvc.perform(post("/api/vehicles")
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Gol\",\"tankCapacityLiters\":50.0}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(body).get("id").asLong();
    }

    /** Monta o JSON de um abastecimento. Os valores entram "crus" para testar formatos ruins. */
    private static String json(String date, String km, String liters, String price) {
        return "{\"date\":" + date + ",\"odometerKm\":" + km + ",\"liters\":" + liters
                + ",\"totalPrice\":" + price + ",\"fuelType\":\"GASOLINE\",\"station\":\"Posto X\","
                + "\"fullTank\":true}";
    }

    private static String ok(String date, int km) {
        return json("\"" + date + "\"", String.valueOf(km), "40.0", "240.00");
    }

    private static String url(long vehicleId) {
        return "/api/vehicles/" + vehicleId + "/refuelings";
    }

    private org.springframework.test.web.servlet.ResultActions send(
            org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder builder,
            String token, String body) throws Exception {
        return mockMvc.perform(builder.header("Authorization", bearer(token))
                .contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private org.springframework.test.web.servlet.ResultActions create(long vehicleId, String token, String body)
            throws Exception {
        return send(post(url(vehicleId)), token, body);
    }

    private long createOk(long vehicleId, String token, String body) throws Exception {
        String response = create(vehicleId, token, body).andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(response).get("id").asLong();
    }

    private static void assertNumber(JsonNode node, String expected) {
        assertThat(node.decimalValue()).isEqualByComparingTo(new BigDecimal(expected));
    }

    @Test
    void createRefuelingReturnsPricePerLiter() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);

        String body = create(vehicleId, token, json("\"2026-01-10\"", "1000", "40.0", "240.00"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.date").value("2026-01-10"))
                .andExpect(jsonPath("$.odometerKm").value(1000))
                .andExpect(jsonPath("$.fuelType").value("GASOLINE"))
                .andExpect(jsonPath("$.station").value("Posto X"))
                .andExpect(jsonPath("$.fullTank").value(true))
                .andExpect(jsonPath("$.vehicleId").doesNotExist())
                .andExpect(jsonPath("$.userId").doesNotExist())
                .andReturn().getResponse().getContentAsString();
        JsonNode node = objectMapper.readTree(body);
        assertNumber(node.get("liters"), "40");
        assertNumber(node.get("totalPrice"), "240");
        assertNumber(node.get("pricePerLiter"), "6");

        // 100.00 / 30.000 = 3.3333... -> 4 casas, HALF_UP
        long id2 = createOk(vehicleId, token, json("\"2026-01-20\"", "1500", "30.0", "100.00"));
        String list = mockMvc.perform(get(url(vehicleId)).header("Authorization", bearer(token)))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        JsonNode first = objectMapper.readTree(list).get(0);
        assertThat(first.get("id").asLong()).isEqualTo(id2);
        assertNumber(first.get("pricePerLiter"), "3.3333");
    }

    @Test
    void litersAboveTankCapacityReturns400() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);
        create(vehicleId, token, json("\"2026-01-10\"", "1000", "50.001", "300.00"))
                .andExpect(status().isBadRequest())
                // A mensagem aponta o caminho da correção: o tanque cadastrado pode estar errado.
                .andExpect(jsonPath("$.error").value(org.hamcrest.Matchers.containsString("edite o carro")));
    }

    @Test
    void validationMessageHasNoEnglishFieldNamePrefix() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);
        // Antes saia "liters: Os litros devem ser maiores que zero"; agora só a frase.
        create(vehicleId, token, json("\"2026-01-10\"", "1000", "0", "240"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Os litros devem ser maiores que zero"));
    }

    @Test
    void tomorrowInSaoPauloIsRejectedAndTodayIsAccepted() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);
        // O serviço mede "hoje" em America/Sao_Paulo; o teste usa o mesmo fuso para não
        // falhar à noite (quando em UTC já é o dia seguinte).
        LocalDate today = LocalDate.now(java.time.ZoneId.of("America/Sao_Paulo"));
        create(vehicleId, token, ok(today.plusDays(1).toString(), 1000))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value(org.hamcrest.Matchers.containsString("não pode ser no futuro")));
        create(vehicleId, token, ok(today.toString(), 1000)).andExpect(status().isCreated());
    }

    @Test
    void litersEqualToCapacityIsAccepted() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);
        create(vehicleId, token, json("\"2026-01-10\"", "1000", "50.000", "300.00"))
                .andExpect(status().isCreated());
    }

    @Test
    void duplicateOdometerReturns400() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);
        createOk(vehicleId, token, ok("2026-01-10", 1000));
        create(vehicleId, token, ok("2026-01-11", 1000))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").isNotEmpty());
    }

    @Test
    void odometerLowerThanEarlierDateReturns400() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);
        createOk(vehicleId, token, ok("2026-01-10", 1000));
        // data posterior mas km menor: o carro "voltou no tempo"
        create(vehicleId, token, ok("2026-01-20", 900)).andExpect(status().isBadRequest());
    }

    @Test
    void odometerHigherThanLaterDateReturns400() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);
        createOk(vehicleId, token, ok("2026-01-20", 1000));
        // data anterior mas km maior
        create(vehicleId, token, ok("2026-01-10", 1100)).andExpect(status().isBadRequest());
        // data anterior com km menor e coerente: ok
        create(vehicleId, token, ok("2026-01-10", 900)).andExpect(status().isCreated());
    }

    @Test
    void sameDateDifferentKmIsAllowedBothWays() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);
        createOk(vehicleId, token, ok("2026-01-10", 1000));
        create(vehicleId, token, ok("2026-01-10", 1100)).andExpect(status().isCreated());
        create(vehicleId, token, ok("2026-01-10", 900)).andExpect(status().isCreated());
    }

    @Test
    void zeroOrNegativeValuesReturn400() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);
        String d = "\"2026-01-10\"";
        create(vehicleId, token, json(d, "1000", "0", "240.00")).andExpect(status().isBadRequest());
        create(vehicleId, token, json(d, "1000", "-5", "240.00")).andExpect(status().isBadRequest());
        create(vehicleId, token, json(d, "1000", "40", "0")).andExpect(status().isBadRequest());
        create(vehicleId, token, json(d, "1000", "40", "-1")).andExpect(status().isBadRequest());
        create(vehicleId, token, json(d, "-1", "40", "240")).andExpect(status().isBadRequest());
        // km zero e permitido
        create(vehicleId, token, json(d, "0", "40", "240")).andExpect(status().isCreated());
    }

    @Test
    void precisionAndRangeCasesReturn400() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);
        String d = "\"2026-01-10\"";
        create(vehicleId, token, json(d, "1000", "0.0005", "10.00")).andExpect(status().isBadRequest());
        create(vehicleId, token, json(d, "1000", "10.1234", "10.00")).andExpect(status().isBadRequest());
        create(vehicleId, token, json(d, "1000", "10", "0.001")).andExpect(status().isBadRequest());
        create(vehicleId, token, json(d, "1000", "10", "10.123")).andExpect(status().isBadRequest());
        create(vehicleId, token, json(d, "10000000", "10", "10")).andExpect(status().isBadRequest());
        create(vehicleId, token, json(d, "2147483648", "10", "10")).andExpect(status().isBadRequest());
        // menores valores aceitos
        create(vehicleId, token, json(d, "1000", "0.001", "0.01")).andExpect(status().isCreated());
    }

    @Test
    void invalidEnumDateAndMissingFieldsReturn400() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);
        create(vehicleId, token, ok("2026-01-10", 1000).replace("GASOLINE", "WATER"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.error").isNotEmpty());
        create(vehicleId, token, json("\"2026-13-45\"", "1000", "40", "240")).andExpect(status().isBadRequest());
        create(vehicleId, token, json("\"ontem\"", "1000", "40", "240")).andExpect(status().isBadRequest());
        create(vehicleId, token, ok("2026-01-10", 1000).replace(",\"fullTank\":true", ""))
                .andExpect(status().isBadRequest());
        create(vehicleId, token, ok("2026-01-10", 1000).replace("\"fuelType\":\"GASOLINE\",", ""))
                .andExpect(status().isBadRequest());
        create(vehicleId, token, "{not json").andExpect(status().isBadRequest());
    }

    @Test
    void listIsSortedNewestFirst() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);
        long a = createOk(vehicleId, token, ok("2026-01-10", 1000));
        long b = createOk(vehicleId, token, ok("2026-02-10", 2000));
        long c = createOk(vehicleId, token, ok("2026-02-10", 2100)); // mesma data, km maior
        long d = createOk(vehicleId, token, ok("2026-01-20", 1500));

        String body = mockMvc.perform(get(url(vehicleId)).header("Authorization", bearer(token)))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        JsonNode list = objectMapper.readTree(body);
        assertThat(list).hasSize(4);
        assertThat(list.get(0).get("id").asLong()).isEqualTo(c);
        assertThat(list.get(1).get("id").asLong()).isEqualTo(b);
        assertThat(list.get(2).get("id").asLong()).isEqualTo(d);
        assertThat(list.get(3).get("id").asLong()).isEqualTo(a);
        for (JsonNode item : list) {
            assertThat(item.has("pricePerLiter")).isTrue();
        }
    }

    @Test
    void editAndDeleteWork() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);
        long id = createOk(vehicleId, token, ok("2026-01-10", 1000));

        String body = send(put(url(vehicleId) + "/" + id), token,
                "{\"date\":\"2026-01-12\",\"odometerKm\":1050,\"liters\":20.5,\"totalPrice\":123.00,"
                        + "\"fuelType\":\"ETHANOL\",\"station\":null,\"fullTank\":false}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.date").value("2026-01-12"))
                .andExpect(jsonPath("$.odometerKm").value(1050))
                .andExpect(jsonPath("$.fuelType").value("ETHANOL"))
                .andExpect(jsonPath("$.station").doesNotExist())
                .andExpect(jsonPath("$.fullTank").value(false))
                .andReturn().getResponse().getContentAsString();
        assertNumber(objectMapper.readTree(body).get("pricePerLiter"), "6.0000");

        mockMvc.perform(delete(url(vehicleId) + "/" + id).header("Authorization", bearer(token)))
                .andExpect(status().isNoContent());
        mockMvc.perform(get(url(vehicleId)).header("Authorization", bearer(token)))
                .andExpect(jsonPath("$.length()").value(0));
        mockMvc.perform(delete(url(vehicleId) + "/" + id).header("Authorization", bearer(token)))
                .andExpect(status().isNotFound());
    }

    @Test
    void editingKeepingOwnKmWorksAndConflictingKmIsRefused() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);
        long first = createOk(vehicleId, token, ok("2026-01-10", 1000));
        createOk(vehicleId, token, ok("2026-02-10", 2000));

        // mesmo km do proprio registro (so muda os litros): o registro nao conflita consigo mesmo
        send(put(url(vehicleId) + "/" + first), token, json("\"2026-01-10\"", "1000", "35.5", "200.00"))
                .andExpect(status().isOk());
        // km igual ao de outro registro: duplicado
        send(put(url(vehicleId) + "/" + first), token, ok("2026-01-10", 2000)).andExpect(status().isBadRequest());
        // km maior que o de um registro posterior
        send(put(url(vehicleId) + "/" + first), token, ok("2026-01-15", 1000)).andExpect(status().isOk());
        send(put(url(vehicleId) + "/" + first), token, ok("2026-01-15", 2500)).andExpect(status().isBadRequest());
        // litros acima do tanque tambem na edicao
        send(put(url(vehicleId) + "/" + first), token, json("\"2026-01-15\"", "1000", "60", "300"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void otherUsersVehicleRefuelingsReturn404() throws Exception {
        String owner = registerAndLogin();
        String intruder = registerAndLogin();
        long vehicleId = createVehicle(owner);
        long id = createOk(vehicleId, owner, ok("2026-01-10", 1000));

        mockMvc.perform(get(url(vehicleId)).header("Authorization", bearer(intruder)))
                .andExpect(status().isNotFound());
        create(vehicleId, intruder, ok("2026-03-10", 3000)).andExpect(status().isNotFound());
        send(put(url(vehicleId) + "/" + id), intruder,
                "{\"date\":\"2026-05-05\",\"odometerKm\":7777,\"liters\":11.0,\"totalPrice\":99.00,"
                        + "\"fuelType\":\"DIESEL\",\"station\":\"Hacker\",\"fullTank\":false}")
                .andExpect(status().isNotFound());
        mockMvc.perform(delete(url(vehicleId) + "/" + id).header("Authorization", bearer(intruder)))
                .andExpect(status().isNotFound());

        // dados da vitima intactos
        String body = mockMvc.perform(get(url(vehicleId)).header("Authorization", bearer(owner)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(id))
                .andExpect(jsonPath("$[0].date").value("2026-01-10"))
                .andExpect(jsonPath("$[0].odometerKm").value(1000))
                .andExpect(jsonPath("$[0].fuelType").value("GASOLINE"))
                .andExpect(jsonPath("$[0].station").value("Posto X"))
                .andExpect(jsonPath("$[0].fullTank").value(true))
                .andReturn().getResponse().getContentAsString();
        assertNumber(objectMapper.readTree(body).get(0).get("liters"), "40");
        assertNumber(objectMapper.readTree(body).get(0).get("totalPrice"), "240");
    }

    @Test
    void refuelingThroughAnotherVehicleOfSameUserReturns404() throws Exception {
        String token = registerAndLogin();
        long carA = createVehicle(token);
        long carB = createVehicle(token);
        long id = createOk(carA, token, ok("2026-01-10", 1000));

        send(put(url(carB) + "/" + id), token, ok("2026-01-10", 4000)).andExpect(status().isNotFound());
        mockMvc.perform(delete(url(carB) + "/" + id).header("Authorization", bearer(token)))
                .andExpect(status().isNotFound());

        mockMvc.perform(get(url(carA)).header("Authorization", bearer(token)))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].odometerKm").value(1000));
        mockMvc.perform(get(url(carB)).header("Authorization", bearer(token)))
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void sameKmOnDifferentVehiclesIsAllowed() throws Exception {
        String token = registerAndLogin();
        long carA = createVehicle(token);
        long carB = createVehicle(token);
        createOk(carA, token, ok("2026-01-10", 1000));
        createOk(carB, token, ok("2026-01-10", 1000));
    }

    @Test
    void deletingVehicleRemovesItsRefuelings() throws Exception {
        String token = registerAndLogin();
        long vehicleId = createVehicle(token);
        createOk(vehicleId, token, ok("2026-01-10", 1000));
        createOk(vehicleId, token, ok("2026-02-10", 2000));
        Integer before = jdbc.queryForObject(
                "SELECT count(*) FROM refuelings WHERE vehicle_id = ?", Integer.class, vehicleId);
        assertThat(before).isEqualTo(2);

        mockMvc.perform(delete("/api/vehicles/" + vehicleId).header("Authorization", bearer(token)))
                .andExpect(status().isNoContent());

        Integer after = jdbc.queryForObject(
                "SELECT count(*) FROM refuelings WHERE vehicle_id = ?", Integer.class, vehicleId);
        assertThat(after).isZero();
    }

    @Test
    void withoutTokenReturns401() throws Exception {
        mockMvc.perform(get("/api/vehicles/1/refuelings")).andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/vehicles/1/refuelings").contentType(MediaType.APPLICATION_JSON)
                .content(ok("2026-01-10", 1000))).andExpect(status().isUnauthorized());
    }
}
