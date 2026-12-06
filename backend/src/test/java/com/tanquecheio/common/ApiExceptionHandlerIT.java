package com.tanquecheio.common;

import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.tanquecheio.AbstractIT;
import org.junit.jupiter.api.Test;

/**
 * Prova que TODO erro sai como {"error": "frase em português"} e que o tratador genérico
 * (rede de segurança para exceções inesperadas) não engole o que já tinha tratamento próprio.
 */
class ApiExceptionHandlerIT extends AbstractIT {

    private static String bearer(String token) {
        return "Bearer " + token;
    }

    @Test
    void unexpectedExceptionReturns500InPortugueseWithoutLeakingDetails() throws Exception {
        String token = registerAndLogin();
        mockMvc.perform(get("/api/test/boom").header("Authorization", bearer(token)))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.error").value("Erro inesperado. Tente novamente."))
                // O texto da exceção (que citava um endereço de banco) NÃO pode chegar ao cliente.
                .andExpect(content().string(not(containsString("jdbc"))))
                .andExpect(content().string(not(containsString("detalhe-interno"))));
    }

    @Test
    void unknownRouteReturns404InPortuguese() throws Exception {
        String token = registerAndLogin();
        mockMvc.perform(get("/api/rota-que-nao-existe").header("Authorization", bearer(token)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Recurso não encontrado"));
    }

    @Test
    void wrongMethodReturns405InPortuguese() throws Exception {
        String token = registerAndLogin();
        // A rota de teste só aceita GET; um POST nela é "método não permitido".
        mockMvc.perform(post("/api/test/boom").header("Authorization", bearer(token)))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.error").value("Método não permitido para este endereço"));
    }

    @Test
    void missingTokenStillReturns401NotAGenericError() throws Exception {
        mockMvc.perform(get("/api/vehicles")).andExpect(status().isUnauthorized());
        // Nem a rota de teste que lança exceção deixa passar sem token: continua 401, não 500.
        mockMvc.perform(get("/api/test/boom")).andExpect(status().isUnauthorized());
    }

    @Test
    void existingHandlersKeepWinningOverTheGenericOne() throws Exception {
        String token = registerAndLogin();
        // 404 de recurso do próprio dono (NotFoundException -> ApiException) segue com a mensagem dele.
        mockMvc.perform(get("/api/vehicles/999999/refuelings").header("Authorization", bearer(token)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").isNotEmpty())
                .andExpect(jsonPath("$.error").value(not("Erro inesperado. Tente novamente.")));
        // JSON quebrado segue 400 com a mensagem própria.
        mockMvc.perform(post("/api/vehicles").header("Authorization", bearer(token))
                        .contentType("application/json").content("{quebrado"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value(containsString("Corpo da requisição inválido")));
    }
}
