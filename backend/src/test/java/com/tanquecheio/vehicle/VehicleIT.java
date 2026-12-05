package com.tanquecheio.vehicle;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.tanquecheio.AbstractIT;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

/**
 * Testes do cadastro do carro. Cada teste cria os próprios usuários (registerAndLogin gera
 * e-mail único), então não dependem da ordem de execução nem uns dos outros.
 */
class VehicleIT extends AbstractIT {

    private static final String VALID_JSON =
            "{\"name\":\"Gol\",\"plate\":\"ABC1D23\",\"year\":2015,\"tankCapacityLiters\":50.0}";

    private static String bearer(String token) {
        return "Bearer " + token;
    }

    /** Cria um carro e devolve o id gerado. */
    private long createVehicle(String token, String json) throws Exception {
        String body = mockMvc.perform(post("/api/vehicles")
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(body).get("id").asLong();
    }

    @Test
    void createAndListVehicle() throws Exception {
        String token = registerAndLogin();
        long id = createVehicle(token, VALID_JSON);

        mockMvc.perform(get("/api/vehicles").header("Authorization", bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(id))
                .andExpect(jsonPath("$[0].name").value("Gol"))
                .andExpect(jsonPath("$[0].plate").value("ABC1D23"))
                .andExpect(jsonPath("$[0].year").value(2015))
                .andExpect(jsonPath("$[0].tankCapacityLiters").value(50.0))
                .andExpect(jsonPath("$[0].userId").doesNotExist());
    }

    @Test
    void capacityMustBePositive() throws Exception {
        String token = registerAndLogin();
        for (String capacity : new String[] {"0", "-5"}) {
            mockMvc.perform(post("/api/vehicles")
                            .header("Authorization", bearer(token))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"name\":\"Gol\",\"tankCapacityLiters\":" + capacity + "}"))
                    .andExpect(status().isBadRequest());
        }
    }

    @Test
    void otherUsersVehicleReturns404() throws Exception {
        String owner = registerAndLogin();
        String intruder = registerAndLogin();
        long id = createVehicle(owner, VALID_JSON);

        mockMvc.perform(get("/api/vehicles/" + id).header("Authorization", bearer(intruder)))
                .andExpect(status().isNotFound());
        mockMvc.perform(put("/api/vehicles/" + id)
                        .header("Authorization", bearer(intruder))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Hacked\",\"plate\":\"ZZZ9Z99\",\"year\":1999,"
                                + "\"tankCapacityLiters\":10.5}"))
                .andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/vehicles/" + id).header("Authorization", bearer(intruder)))
                .andExpect(status().isNotFound());

        // O intruso também não vê o carro na listagem, e o carro continua intacto para o dono.
        mockMvc.perform(get("/api/vehicles").header("Authorization", bearer(intruder)))
                .andExpect(jsonPath("$.length()").value(0));
        mockMvc.perform(get("/api/vehicles/" + id).header("Authorization", bearer(owner)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Gol"))
                .andExpect(jsonPath("$.plate").value("ABC1D23"))
                .andExpect(jsonPath("$.year").value(2015))
                .andExpect(jsonPath("$.tankCapacityLiters").value(50.0));
    }

    @Test
    void capacityWithTooManyDecimalsOrTooSmallReturns400() throws Exception {
        String token = registerAndLogin();
        // 0.001 arredondaria para 0.00 no banco; 50.123 seria arredondado em silêncio.
        for (String capacity : new String[] {"0.001", "0.004", "50.123"}) {
            mockMvc.perform(post("/api/vehicles")
                            .header("Authorization", bearer(token))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"name\":\"Gol\",\"tankCapacityLiters\":" + capacity + "}"))
                    .andExpect(status().isBadRequest());
        }
    }

    @Test
    void smallestCapacityIsAccepted() throws Exception {
        String token = registerAndLogin();
        createVehicle(token, "{\"name\":\"Mini\",\"tankCapacityLiters\":0.01}");
    }

    @Test
    void deleteRemovesVehicle() throws Exception {
        String token = registerAndLogin();
        long id = createVehicle(token, VALID_JSON);

        mockMvc.perform(delete("/api/vehicles/" + id).header("Authorization", bearer(token)))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/vehicles/" + id).header("Authorization", bearer(token)))
                .andExpect(status().isNotFound());
    }

    @Test
    void updateChangesVehicle() throws Exception {
        String token = registerAndLogin();
        long id = createVehicle(token, VALID_JSON);

        mockMvc.perform(put("/api/vehicles/" + id)
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Gol G6\",\"tankCapacityLiters\":55}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Gol G6"))
                .andExpect(jsonPath("$.tankCapacityLiters").value(55))
                .andExpect(jsonPath("$.plate").doesNotExist());
    }

    @Test
    void withoutTokenReturns401() throws Exception {
        mockMvc.perform(get("/api/vehicles")).andExpect(status().isUnauthorized());
    }
}
