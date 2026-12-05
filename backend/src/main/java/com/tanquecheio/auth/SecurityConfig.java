package com.tanquecheio.auth;

import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

/**
 * A "portaria" do prédio (SecurityFilterChain): define quem entra sem crachá, quem precisa
 * de crachá e como o crachá (JWT) é conferido. Regra geral: tudo fechado, abre-se só o
 * necessário.
 */
@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, JwtService jwtService) throws Exception {
        http
                // CSRF protege contra sites maliciosos que se aproveitam de COOKIES enviados
                // automaticamente pelo navegador. Nosso token vai num cabeçalho que o front
                // coloca manualmente, então esse ataque não se aplica. Se um dia migrarmos
                // para cookie httpOnly, será preciso religar (ver docs/decisoes/0002).
                .csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> { }) // usa o bean CorsConfigurationSource abaixo
                // Stateless: o servidor não cria sessão nem lembra de ninguém entre
                // requisições; cada uma prova quem é pelo token.
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll() // pré-requisição CORS do navegador
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/health").permitAll()
                        // /error é para onde o servidor redireciona erros internos; se fosse
                        // protegido, um erro 400/404/500 viraria um 401 enganoso.
                        .requestMatchers("/error").permitAll()
                        .anyRequest().authenticated())
                // Sem token: 401 "não autenticado". O padrão do Spring seria 403, que
                // significa outra coisa ("autenticado, mas sem permissão").
                .exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                // Nosso filtro roda antes do filtro padrão de login, para já ter o usuário
                // identificado quando a regra de autorização for avaliada.
                .addFilterBefore(new JwtAuthFilter(jwtService), UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    /**
     * Sem este bean o Spring Security cria, por conta própria, um usuário "user" com senha
     * aleatória impressa no log. Não usamos esse mecanismo (o login é nosso, via JWT), então
     * declaramos um serviço de usuários que não conhece ninguém e a criação automática some.
     */
    @Bean
    UserDetailsService userDetailsService() {
        return username -> {
            throw new UsernameNotFoundException("Login é feito por /api/auth/login");
        };
    }

    /** BCrypt: algoritmo de hash feito para senhas (lento de propósito, com "sal" aleatório). */
    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * CORS: por padrão o navegador proíbe uma página em localhost:5173 (front) de chamar
     * localhost:8081 (API), pois são "origens" diferentes. Aqui a API declara que aceita
     * chamadas vindas da origem do nosso front, e só dela.
     */
    @Bean
    CorsConfigurationSource corsConfigurationSource(@Value("${app.cors-origin}") String origin) {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of(origin));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
