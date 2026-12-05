package com.tanquecheio;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Ponto de entrada da aplicação (o "main" que o Java executa).
 *
 * @SpringBootApplication liga a "mágica" do Spring Boot: ele varre este pacote
 * (com.tanquecheio) e subpacotes procurando classes marcadas como @RestController,
 * @Configuration etc., e cria um "bean" para cada uma. Bean = objeto que o Spring cria
 * e gerencia por você, entregando-o a quem precisar (como um gerente de almoxarifado
 * que entrega a ferramenta certa a cada funcionário).
 */
@SpringBootApplication
public class TanqueCheioApplication {

    public static void main(String[] args) {
        SpringApplication.run(TanqueCheioApplication.class, args);
    }
}
