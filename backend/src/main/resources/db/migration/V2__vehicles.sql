-- Carros dos usuários. Precisa bater EXATAMENTE com a entidade Vehicle (ddl-auto=validate).
CREATE TABLE vehicles (
    id                   BIGSERIAL    PRIMARY KEY,
    -- ON DELETE CASCADE: se o usuário for apagado, os carros dele vão junto (sem sobras órfãs).
    user_id              BIGINT       NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    name                 VARCHAR(100) NOT NULL,
    plate                VARCHAR(10),
    manufacture_year     INTEGER,
    -- NUMERIC(6,2): decimal exato, até 9999,99 litros. CHECK: o banco também recusa <= 0.
    tank_capacity_liters NUMERIC(6,2) NOT NULL CHECK (tank_capacity_liters > 0)
);

-- Quase toda consulta é "os carros DESTE usuário"; o índice evita varrer a tabela inteira.
CREATE INDEX idx_vehicles_user_id ON vehicles (user_id);
-- Nota (Task 6): a tabela de abastecimentos deve criar sua FK para vehicles com
-- ON DELETE CASCADE, para excluir o carro apagar seus abastecimentos.
