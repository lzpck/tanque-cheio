-- Configurações de cada usuário (por enquanto: o aviso de consumo fora da faixa).
-- Tabela própria, e não colunas em users: users cuida de "quem é você" (login); aqui ficam
-- "preferências", que vão crescer com o app sem mexer na tabela de autenticação.
-- Precisa bater EXATAMENTE com a entidade UserSettings (ddl-auto=validate).
CREATE TABLE user_settings (
    -- Chave primária E chave estrangeira ao mesmo tempo: no máximo UMA linha por usuário,
    -- garantido pelo próprio banco. ON DELETE CASCADE: apagou o usuário, apagam-se as configurações.
    user_id            BIGINT       PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    alert_enabled      BOOLEAN      NOT NULL DEFAULT TRUE,
    -- NUMERIC(6,2): decimal exato, até 9999,99 km/l com 2 casas. Os DEFAULTs são os valores
    -- iniciais do aviso (3 e 40 km/l); o INSERT de "criar com padrões" usa só o user_id.
    min_km_per_liter   NUMERIC(6,2) NOT NULL DEFAULT 3,
    max_km_per_liter   NUMERIC(6,2) NOT NULL DEFAULT 40,
    -- Rede de segurança: a validação da API recusa antes (400); estes CHECKs impedem dado
    -- inválido mesmo que um bug ou um acesso direto ao banco tente gravá-lo.
    CONSTRAINT chk_settings_min_positive CHECK (min_km_per_liter > 0),
    CONSTRAINT chk_settings_max_positive CHECK (max_km_per_liter > 0),
    CONSTRAINT chk_settings_min_lt_max   CHECK (min_km_per_liter < max_km_per_liter)
);
