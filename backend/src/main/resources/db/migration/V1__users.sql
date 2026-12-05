-- Tabela de usuários. Chama-se "users" (plural) porque "user" é palavra reservada no PostgreSQL.
-- Precisa bater EXATAMENTE com a entidade User (o Hibernate está em ddl-auto=validate).
CREATE TABLE users (
    id            BIGSERIAL    PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    -- UNIQUE: o próprio banco impede dois cadastros com o mesmo e-mail, mesmo se duas
    -- requisições chegarem ao mesmo tempo (a checagem no Java sozinha não garante isso).
    email         VARCHAR(255) NOT NULL UNIQUE,
    -- Guardamos o HASH da senha (BCrypt), nunca a senha em si. BCrypt gera 60 caracteres.
    password_hash VARCHAR(100) NOT NULL,
    created_at    TIMESTAMP WITH TIME ZONE NOT NULL
);
