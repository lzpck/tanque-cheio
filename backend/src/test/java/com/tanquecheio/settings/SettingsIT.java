package com.tanquecheio.settings;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.tanquecheio.AbstractIT;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

/**
 * Testes da configuração do aviso de consumo. Cada teste cria os próprios usuários.
 *
 * Os números são comparados como BigDecimal com compareTo (3 e 3.00 são "iguais"), para o teste
 * não quebrar se o banco devolver outra quantidade de casas decimais.
 */
class SettingsIT extends AbstractIT {

    private static String bearer(String token) {
        return "Bearer " + token;
    }

    private static String json(Object alertEnabled, Object min, Object max) {
        return "{\"alertEnabled\":" + alertEnabled + ",\"minKmPerLiter\":" + min
                + ",\"maxKmPerLiter\":" + max + "}";
    }

    private JsonNode getSettings(String token) throws Exception {
        String body = mockMvc.perform(get("/api/settings").header("Authorization", bearer(token)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(body);
    }

    private org.springframework.test.web.servlet.ResultActions putSettings(String token, String body)
            throws Exception {
        return mockMvc.perform(put("/api/settings")
                .header("Authorization", bearer(token))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private static void assertNumber(JsonNode node, String expected) {
        assertThat(node.decimalValue()).isEqualByComparingTo(new BigDecimal(expected));
    }

    @Test
    void getReturnsDefaultsForNewUser() throws Exception {
        JsonNode s = getSettings(registerAndLogin());
        assertThat(s.get("alertEnabled").asBoolean()).isTrue();
        assertNumber(s.get("minKmPerLiter"), "3");
        assertNumber(s.get("maxKmPerLiter"), "40");
        assertThat(s.has("userId")).isFalse();
    }

    @Test
    void putUpdatesValues() throws Exception {
        String token = registerAndLogin();
        putSettings(token, json(false, "5.5", "25")).andExpect(status().isOk())
                .andExpect(jsonPath("$.alertEnabled").value(false));

        JsonNode s = getSettings(token); // PUT seguido de GET: os valores foram persistidos
        assertThat(s.get("alertEnabled").asBoolean()).isFalse();
        assertNumber(s.get("minKmPerLiter"), "5.5");
        assertNumber(s.get("maxKmPerLiter"), "25");
    }

    @Test
    void putCreatesRowWhenMissingAndSecondPutReplaces() throws Exception {
        String token = registerAndLogin(); // sem nenhum GET antes: a linha ainda não existe
        putSettings(token, json(true, "4", "30")).andExpect(status().isOk());
        putSettings(token, json(true, "6", "35")).andExpect(status().isOk());
        JsonNode s = getSettings(token);
        assertNumber(s.get("minKmPerLiter"), "6");
        assertNumber(s.get("maxKmPerLiter"), "35");
    }

    @Test
    void minGreaterOrEqualMaxReturns400() throws Exception {
        String token = registerAndLogin();
        putSettings(token, json(true, "20", "10")).andExpect(status().isBadRequest());
        putSettings(token, json(true, "10", "10")).andExpect(status().isBadRequest()); // min == max
        // Nada foi gravado: continua com os padrões.
        assertNumber(getSettings(token).get("minKmPerLiter"), "3");
    }

    @Test
    void nonPositiveValuesReturn400() throws Exception {
        String token = registerAndLogin();
        putSettings(token, json(true, "0", "40")).andExpect(status().isBadRequest());
        putSettings(token, json(true, "-1", "40")).andExpect(status().isBadRequest());
        putSettings(token, json(true, "3", "0")).andExpect(status().isBadRequest());
        putSettings(token, json(true, "3", "-5")).andExpect(status().isBadRequest());
        // alertEnabled=false não dispensa a validação.
        putSettings(token, json(false, "0", "40")).andExpect(status().isBadRequest());
    }

    @Test
    void missingOrNullFieldReturns400() throws Exception {
        String token = registerAndLogin();
        putSettings(token, "{\"minKmPerLiter\":3,\"maxKmPerLiter\":40}").andExpect(status().isBadRequest());
        putSettings(token, "{\"alertEnabled\":true,\"maxKmPerLiter\":40}").andExpect(status().isBadRequest());
        putSettings(token, "{\"alertEnabled\":true,\"minKmPerLiter\":3}").andExpect(status().isBadRequest());
        putSettings(token, json(null, "3", "40")).andExpect(status().isBadRequest());
        putSettings(token, json(true, "null", "40")).andExpect(status().isBadRequest());
        putSettings(token, json(true, "3", "null")).andExpect(status().isBadRequest());
    }

    @Test
    void tooManyDecimalsOrOverflowReturn400() throws Exception {
        String token = registerAndLogin();
        putSettings(token, json(true, "3.001", "40")).andExpect(status().isBadRequest());
        putSettings(token, json(true, "3", "40.123")).andExpect(status().isBadRequest());
        putSettings(token, json(true, "3", "10000")).andExpect(status().isBadRequest()); // estoura NUMERIC(6,2)
        putSettings(token, json(true, "3", "99999999")).andExpect(status().isBadRequest());
        putSettings(token, json(true, "0.001", "40")).andExpect(status().isBadRequest());
        // Limites aceitos pelo banco passam.
        putSettings(token, json(true, "0.01", "9999.99")).andExpect(status().isOk());
    }

    @Test
    void usersHaveIndependentSettings() throws Exception {
        String a = registerAndLogin();
        String b = registerAndLogin();
        putSettings(a, json(false, "7", "20")).andExpect(status().isOk());

        JsonNode sb = getSettings(b);
        assertThat(sb.get("alertEnabled").asBoolean()).isTrue();
        assertNumber(sb.get("minKmPerLiter"), "3");
        assertNumber(sb.get("maxKmPerLiter"), "40");
        assertNumber(getSettings(a).get("minKmPerLiter"), "7");
    }

    @Test
    void withoutTokenReturns401() throws Exception {
        mockMvc.perform(get("/api/settings")).andExpect(status().isUnauthorized());
        mockMvc.perform(put("/api/settings").contentType(MediaType.APPLICATION_JSON)
                .content(json(true, "3", "40"))).andExpect(status().isUnauthorized());
    }
}
