package com.tanquecheio.settings;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;

/**
 * Configurações de um usuário (linha da tabela user_settings, veja V3__user_settings.sql).
 *
 * O id é o próprio userId: cada usuário tem no máximo uma linha de configurações. Por isso
 * não há @GeneratedValue; quem define o id somos nós.
 *
 * Os valores padrão (alerta ligado, 3 e 40 km/l) vivem no banco (DEFAULT da tabela), e é o
 * banco que os aplica ao criar a linha; veja SettingsRepository.insertDefaultsIfMissing.
 */
@Entity
@Table(name = "user_settings")
public class UserSettings {

    @Id
    @Column(name = "user_id")
    private Long userId;

    @Column(name = "alert_enabled", nullable = false)
    private boolean alertEnabled;

    // BigDecimal (decimal exato) e NUMERIC(6,2), como a capacidade do tanque do carro.
    @Column(name = "min_km_per_liter", nullable = false, precision = 6, scale = 2)
    private BigDecimal minKmPerLiter;

    @Column(name = "max_km_per_liter", nullable = false, precision = 6, scale = 2)
    private BigDecimal maxKmPerLiter;

    // O Hibernate exige um construtor vazio para montar objetos a partir do banco.
    protected UserSettings() {
    }

    /** Troca os valores editáveis. O dono (userId) nunca muda. */
    public void update(boolean alertEnabled, BigDecimal minKmPerLiter, BigDecimal maxKmPerLiter) {
        this.alertEnabled = alertEnabled;
        this.minKmPerLiter = minKmPerLiter;
        this.maxKmPerLiter = maxKmPerLiter;
    }

    public Long getUserId() {
        return userId;
    }

    public boolean isAlertEnabled() {
        return alertEnabled;
    }

    public BigDecimal getMinKmPerLiter() {
        return minKmPerLiter;
    }

    public BigDecimal getMaxKmPerLiter() {
        return maxKmPerLiter;
    }
}
