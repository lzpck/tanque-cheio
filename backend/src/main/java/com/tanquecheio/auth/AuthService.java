package com.tanquecheio.auth;

import com.tanquecheio.common.ApiException;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/** Regras de cadastro e login. O controller só recebe/devolve HTTP; a lógica fica aqui. */
@Service
public class AuthService {

    // Mesma mensagem para "e-mail não existe" e "senha errada": quem ataca não descobre
    // quais e-mails estão cadastrados.
    private static final String BAD_CREDENTIALS = "E-mail ou senha inválidos";

    private static final int MAX_PASSWORD_BYTES = 72;

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final LoginRateLimiter rateLimiter;
    // Hash de uma senha qualquer, usado só para gastar o MESMO tempo de CPU quando o e-mail
    // não existe. Sem isso, o login de e-mail inexistente seria visivelmente mais rápido
    // e revelaria quem é cadastrado (ataque de "temporização").
    private final String dummyHash;

    public AuthService(UserRepository users, PasswordEncoder passwordEncoder,
                       JwtService jwtService, LoginRateLimiter rateLimiter) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.rateLimiter = rateLimiter;
        this.dummyHash = passwordEncoder.encode("senha-descartavel");
    }

    public UserResponse register(RegisterRequest request) {
        String email = normalize(request.email());
        if (users.existsByEmail(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "E-mail já cadastrado");
        }
        // BCrypt: transforma a senha num "hash", uma impressão digital irreversível.
        // Guardamos só o hash; no login comparamos o hash da senha digitada com o salvo.
        String hash = passwordEncoder.encode(request.password());
        try {
            User saved = users.saveAndFlush(new User(request.name().trim(), email, hash));
            return new UserResponse(saved.getId(), saved.getName(), saved.getEmail());
        } catch (DataIntegrityViolationException e) {
            // Duas requisições simultâneas passaram pelo existsByEmail; o UNIQUE do banco pegou.
            throw new ApiException(HttpStatus.CONFLICT, "E-mail já cadastrado");
        }
    }

    public TokenResponse login(LoginRequest request) {
        String email = normalize(request.email());
        if (rateLimiter.isBlocked(email)) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS,
                    "Muitas tentativas. Tente novamente em alguns minutos.");
        }
        User user = users.findByEmail(email).orElse(null);
        boolean ok;
        if (request.password().getBytes(StandardCharsets.UTF_8).length > MAX_PASSWORD_BYTES) {
            // Nenhuma senha cadastrada passa de 72 bytes (o cadastro recusa), então esta
            // só pode estar errada. Tratamos como credencial inválida (401), sem gastar BCrypt
            // e sem uma resposta diferente que denunciaria a regra.
            ok = false;
        } else if (user == null) {
            passwordEncoder.matches(request.password(), dummyHash); // só para gastar tempo
            ok = false;
        } else {
            ok = passwordEncoder.matches(request.password(), user.getPasswordHash());
        }
        if (!ok) {
            rateLimiter.recordFailure(email);
            throw new ApiException(HttpStatus.UNAUTHORIZED, BAD_CREDENTIALS);
        }
        rateLimiter.reset(email);
        return new TokenResponse(jwtService.generate(user));
    }

    private static String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
