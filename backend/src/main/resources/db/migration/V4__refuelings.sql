-- Abastecimentos. Precisa bater EXATAMENTE com a entidade Refueling (ddl-auto=validate).
CREATE TABLE refuelings (
    id          BIGSERIAL     PRIMARY KEY,
    -- ON DELETE CASCADE: apagar o carro apaga os abastecimentos dele (sem sobras orfas).
    -- A Task 3 deixou isso combinado de proposito para esta tabela.
    vehicle_id  BIGINT        NOT NULL REFERENCES vehicles (id) ON DELETE CASCADE,
    date        DATE          NOT NULL,
    -- INTEGER aguenta ate ~2,1 bilhoes; a aplicacao limita a 9.999.999 km (ver RefuelingRequest).
    odometer_km INTEGER       NOT NULL,
    -- NUMERIC = decimal exato (nunca float para dinheiro/litros).
    -- (8,3) = ate 99999,999 litros; (10,2) = ate 99.999.999,99 reais.
    liters      NUMERIC(8,3)  NOT NULL,
    total_price NUMERIC(10,2) NOT NULL,
    -- O enum e guardado pelo NOME ("GASOLINE"), nunca pela posicao: reordenar o enum no
    -- codigo nao muda o significado dos dados antigos. O CHECK e uma rede de seguranca.
    fuel_type   VARCHAR(20)   NOT NULL CHECK (fuel_type IN ('GASOLINE', 'ETHANOL', 'DIESEL', 'CNG')),
    station     VARCHAR(100),
    full_tank   BOOLEAN       NOT NULL,
    -- Rede de seguranca do banco: a aplicacao ja valida tudo isso, mas se um bug passar,
    -- o banco recusa em vez de guardar lixo.
    CONSTRAINT ck_refuelings_liters_positive CHECK (liters > 0),
    CONSTRAINT ck_refuelings_price_positive CHECK (total_price > 0),
    CONSTRAINT ck_refuelings_odometer_non_negative CHECK (odometer_km >= 0),
    -- Dois abastecimentos do MESMO carro nao podem ter o mesmo km. Mesmo que duas requisicoes
    -- simultaneas passem pela checagem do servico, so uma entra; a outra bate aqui.
    CONSTRAINT uq_refuelings_vehicle_odometer UNIQUE (vehicle_id, odometer_km)
);

-- Toda consulta e "os abastecimentos DESTE carro". (O UNIQUE acima ja cria um indice que
-- comeca por vehicle_id, mas o indice explicito deixa a intencao clara e a listagem ordenada
-- por data tambem se beneficia de um indice proprio.)
CREATE INDEX idx_refuelings_vehicle_id ON refuelings (vehicle_id);
