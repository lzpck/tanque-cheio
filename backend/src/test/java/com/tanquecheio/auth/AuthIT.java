package com.tanquecheio.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tanquecheio.AbstractIT;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

/**
 * Testes de integração do fluxo de autenticação: cadastro, login e proteção das rotas.
 * Cada teste usa um e-mail único para não depender da ordem de execução (o banco é
 * compartilhado entre os testes da classe).
 */
class AuthIT extends AbstractIT {

    @Autowired
    ObjectMapper objectMapper;

    private static String uniqueEmail() {
        return "user-" + UUID.randomUUID() + "@example.com";
    }

    private ResultActions register(String name, String email, String password) throws Exception {
        return mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new RegisterRequest(name, email, password))));
    }

    private ResultActions login(String email, String password) throws Exception {
        return mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new LoginRequest(email, password))));
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        String body = login(email, password).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(body).get("token").asText();
    }

    @Test
    void registerThenLoginReturnsToken() throws Exception {
        String email = uniqueEmail();
        register("Ana", email, "senha-forte-123").andExpect(status().isCreated());

        login(email, "senha-forte-123")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void emailIsCaseInsensitive() throws Exception {
        String email = uniqueEmail();
        register("Ana", email.toUpperCase(), "senha-forte-123").andExpect(status().isCreated());

        login(email, "senha-forte-123").andExpect(status().isOk());
        register("Outra Ana", email, "senha-forte-123").andExpect(status().isConflict());
    }

    @Test
    void duplicateEmailReturns409() throws Exception {
        String email = uniqueEmail();
        register("Ana", email, "senha-forte-123").andExpect(status().isCreated());
        register("Ana de novo", email, "outra-senha-123").andExpect(status().isConflict());
    }

    @Test
    void shortPasswordReturns400() throws Exception {
        register("Ana", uniqueEmail(), "1234567").andExpect(status().isBadRequest());
    }

    @Test
    void passwordOver72BytesButUnder72CharsReturns400() throws Exception {
        // 24 x "ção" = 72 caracteres, mas 96 bytes em UTF-8: acima do limite do BCrypt.
        String password = "ção".repeat(24);
        register("Ana", uniqueEmail(), password).andExpect(status().isBadRequest());
    }

    @Test
    void veryLongPasswordOnLoginReturns401() throws Exception {
        String email = uniqueEmail();
        register("Ana", email, "senha-forte-123").andExpect(status().isCreated());
        login(email, "a".repeat(10_000)).andExpect(status().isUnauthorized());
    }

    @Test
    void invalidEmailReturns400() throws Exception {
        register("Ana", "isto-nao-e-email", "senha-forte-123").andExpect(status().isBadRequest());
    }

    @Test
    void wrongPasswordReturns401() throws Exception {
        String email = uniqueEmail();
        register("Ana", email, "senha-forte-123").andExpect(status().isCreated());
        login(email, "senha-errada-999").andExpect(status().isUnauthorized());
    }

    @Test
    void unknownEmailReturnsSameResponseAsWrongPassword() throws Exception {
        String email = uniqueEmail();
        register("Ana", email, "senha-forte-123").andExpect(status().isCreated());

        String wrongPassword = login(email, "senha-errada-999").andExpect(status().isUnauthorized())
                .andReturn().getResponse().getContentAsString();
        String unknownEmail = login(uniqueEmail(), "senha-errada-999").andExpect(status().isUnauthorized())
                .andReturn().getResponse().getContentAsString();

        // Mesma mensagem: quem ataca não descobre se o e-mail existe.
        assertThat(unknownEmail).isEqualTo(wrongPassword);
    }

    @Test
    void sixthAttemptAfterFiveFailuresReturns429() throws Exception {
        String email = uniqueEmail();
        register("Ana", email, "senha-forte-123").andExpect(status().isCreated());

        for (int i = 0; i < 5; i++) {
            login(email, "senha-errada-999").andExpect(status().isUnauthorized());
        }
        // Mesmo com a senha certa, fica bloqueado até a janela de 15 minutos passar.
        login(email, "senha-forte-123").andExpect(status().isTooManyRequests());
    }

    @Test
    void protectedRouteWithoutTokenReturns401() throws Exception {
        mockMvc.perform(get("/api/test/protected")).andExpect(status().isUnauthorized());
    }

    @Test
    void protectedRouteWithGarbageTokenReturns401() throws Exception {
        mockMvc.perform(get("/api/test/protected").header("Authorization", "Bearer lixo"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void protectedRouteWithValidTokenReturns200() throws Exception {
        String email = uniqueEmail();
        register("Ana", email, "senha-forte-123").andExpect(status().isCreated());
        String token = loginAndGetToken(email, "senha-forte-123");

        mockMvc.perform(get("/api/test/protected").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userId").isNumber());
    }
}
