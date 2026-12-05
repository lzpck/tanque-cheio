package com.tanquecheio.auth;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repository = a "porta de acesso" à tabela. Só declaramos a interface; o Spring Data
 * escreve a implementação sozinho a partir dos nomes dos métodos
 * (findByEmail vira "SELECT ... WHERE email = ?").
 */
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
}
