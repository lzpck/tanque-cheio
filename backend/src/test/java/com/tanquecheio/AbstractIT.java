package com.tanquecheio;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.PostgreSQLContainer;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Classe base de todos os testes de integração ("IT" = Integration Test).
 *
 * Teste de integração sobe a aplicação inteira (controllers, segurança, banco) e testa
 * como um usuário faria, em vez de testar uma classe isolada.
 *
 * Testcontainers é uma biblioteca que, durante o teste, pede ao Docker um PostgreSQL
 * descartável. Assim o teste roda contra o mesmo banco da produção (e não um banco de
 * mentirinha como o H2) e não suja o seu banco de desenvolvimento.
 */
@SpringBootTest
@AutoConfigureMockMvc // MockMvc = "navegador de mentira": faz requisições HTTP sem abrir porta de rede
public abstract class AbstractIT {

    // Padrão "container singleton": um único PostgreSQL para a suíte inteira, iniciado
    // uma vez (bloco static) e encerrado pelo Testcontainers ao fim da JVM.
    // Por que não @Container? Ele sobe e DERRUBA o container a cada classe de teste, mas o
    // Spring reaproveita o contexto (cache) com a URL do container antigo; a segunda classe
    // de teste com banco falharia com "Connection is not available".
    // @ServiceConnection: o Spring Boot descobre sozinho a URL/usuário/senha do container
    // e configura o DataSource; não precisamos escrever nada disso.
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16");

    static {
        postgres.start();
    }

    @Autowired
    protected MockMvc mockMvc;

    @Autowired
    protected ObjectMapper objectMapper;

    /**
     * Cadastra um usuário NOVO (e-mail único por chamada) e devolve o token JWT dele.
     * O e-mail precisa ser único porque o container do banco é compartilhado entre os testes
     * da classe: duas chamadas com o mesmo e-mail dariam 409. Chamar duas vezes = dois
     * usuários diferentes, o que os testes de "dado de outro usuário" precisam.
     */
    protected String registerAndLogin() throws Exception {
        String email = "user-" + UUID.randomUUID() + "@example.com";
        String password = "senha-forte-123";
        String credentials = objectMapper.writeValueAsString(
                java.util.Map.of("name", "Teste", "email", email, "password", password));
        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(credentials))
                .andExpect(status().isCreated());

        String loginBody = objectMapper.writeValueAsString(java.util.Map.of("email", email, "password", password));
        String response = mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(loginBody))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(response).get("token").asText();
    }
}
