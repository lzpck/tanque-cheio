package com.tanquecheio.auth;

import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Filtro = um posto de checagem pelo qual TODA requisição passa antes de chegar ao
 * controller. Este lê o cabeçalho "Authorization: Bearer <token>", valida o token e, se
 * estiver ok, registra "este é o usuário N" no contexto de segurança da requisição.
 *
 * Se não houver token ou ele for inválido, o filtro simplesmente NÃO identifica ninguém e
 * deixa a requisição seguir; quem barra (401) é a regra de autorização do SecurityConfig.
 * Assim cada peça tem uma responsabilidade só.
 *
 * Não é um @Component de propósito: se fosse, o Spring Boot o registraria uma segunda vez
 * como filtro comum. O SecurityConfig o cria e o encaixa na posição certa da cadeia.
 */
public class JwtAuthFilter extends OncePerRequestFilter {

    private static final String PREFIX = "Bearer ";

    private final JwtService jwtService;

    public JwtAuthFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith(PREFIX)) {
            try {
                Long userId = jwtService.extractUserId(header.substring(PREFIX.length()));
                // O "principal" (quem é o usuário) é só o id; sem papéis/permissões por enquanto.
                var authentication = new UsernamePasswordAuthenticationToken(userId, null, List.of());
                SecurityContextHolder.getContext().setAuthentication(authentication);
            } catch (JwtException | IllegalArgumentException e) {
                // Token inválido/expirado: segue sem autenticar; o resultado será 401.
                SecurityContextHolder.clearContext();
            }
        }
        chain.doFilter(request, response);
    }
}
