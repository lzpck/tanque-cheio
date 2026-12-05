package com.tanquecheio.settings;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Repositório das configurações. A chave é o userId, então findById(userId) já é "as do usuário". */
interface SettingsRepository extends JpaRepository<UserSettings, Long> {

    /**
     * Cria a linha com os valores padrão do banco, a menos que ela já exista.
     *
     * Por que SQL puro com ON CONFLICT DO NOTHING? Imagine duas requisições simultâneas de um
     * usuário novo: as duas veriam "não existe" e as duas tentariam inserir; uma estouraria
     * erro de chave duplicada. (Capturar esse erro dentro da transação não resolve: no
     * PostgreSQL, depois de um erro a transação inteira fica inutilizável.) Com ON CONFLICT
     * o banco resolve a corrida sozinho: quem chega depois simplesmente não insere nada.
     *
     * Só informamos user_id; as demais colunas recebem os DEFAULT da tabela.
     */
    @Modifying
    @Query(value = "INSERT INTO user_settings (user_id) VALUES (:userId) ON CONFLICT (user_id) DO NOTHING",
            nativeQuery = true)
    void insertDefaultsIfMissing(@Param("userId") Long userId);
}
