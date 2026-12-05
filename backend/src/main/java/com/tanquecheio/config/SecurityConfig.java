package com.tanquecheio.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Configuração MÍNIMA e PROVISÓRIA de segurança (a Task 2 vai substituí-la pelo login real).
 *
 * Por que ela existe: só de ter o Spring Security no projeto, TODA rota passa a exigir
 * login. O health check precisa ser público, então abrimos só ele e deixamos o resto
 * protegido (a regra segura é "tudo fechado, abre só o necessário").
 *
 * SecurityFilterChain = a "portaria" do prédio: uma sequência de filtros pelos quais
 * toda requisição passa antes de chegar aos controllers.
 */
@Configuration
public class SecurityConfig {

    // @Bean: o método fabrica um objeto que o Spring guarda e usa na portaria.
    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // CSRF protege formulários com cookie de sessão. Nossa API usará token (JWT)
                // no cabeçalho, sem cookie, então esse ataque não se aplica; desligamos.
                .csrf(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.GET, "/api/health").permitAll()
                        .anyRequest().authenticated());
        return http.build();
    }
}
