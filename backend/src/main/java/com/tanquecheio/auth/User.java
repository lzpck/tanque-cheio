package com.tanquecheio.auth;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/**
 * Um usuário do sistema. @Entity diz ao Hibernate (a biblioteca que conversa com o banco)
 * "cada objeto desta classe é uma linha da tabela users". É o chamado mapeamento
 * objeto-relacional (ORM): você mexe com objetos Java, e o Hibernate escreve o SQL.
 */
@Entity
@Table(name = "users")
public class User {

    @Id
    // IDENTITY: o próprio PostgreSQL gera o número do id (BIGSERIAL na migration).
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    // Sempre guardado em minúsculas (AuthService normaliza) para que "Ana@x.com" e
    // "ana@x.com" sejam a mesma pessoa.
    @Column(nullable = false, unique = true)
    private String email;

    // Hash BCrypt da senha. Nunca a senha original.
    @Column(name = "password_hash", nullable = false, length = 100)
    private String passwordHash;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    // O Hibernate exige um construtor vazio para montar objetos a partir do banco.
    protected User() {
    }

    public User(String name, String email, String passwordHash) {
        this.name = name;
        this.email = email;
        this.passwordHash = passwordHash;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
