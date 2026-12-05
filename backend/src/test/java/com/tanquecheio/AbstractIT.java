package com.tanquecheio;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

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
@Testcontainers
public abstract class AbstractIT {

    // static: o container sobe uma vez só e é reaproveitado por todos os testes da classe,
    // o que deixa a suíte bem mais rápida.
    // @ServiceConnection: o Spring Boot descobre sozinho a URL/usuário/senha do container
    // e configura o DataSource; não precisamos escrever nada disso.
    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16");

    @Autowired
    protected MockMvc mockMvc;
}
