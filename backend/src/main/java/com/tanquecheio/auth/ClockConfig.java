package com.tanquecheio.auth;

import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Fornece o relógio do sistema como uma peça injetável. Em vez de cada classe chamar
 * "agora" diretamente, ela recebe um Clock; nos testes entregamos um relógio falso e
 * conseguimos simular 1 hora passando sem esperar 1 hora de verdade.
 */
@Configuration
class ClockConfig {

    @Bean
    Clock clock() {
        return Clock.systemUTC();
    }
}
