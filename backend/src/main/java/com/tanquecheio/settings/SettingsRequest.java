package com.tanquecheio.settings;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

/**
 * O que o cliente envia ao salvar as configurações. Os três campos são obrigatórios (PUT
 * substitui tudo). Falhou qualquer regra = 400 pelo handler que já existe.
 *
 * Boolean (e não boolean) para podermos distinguir "false" de "campo ausente": um boolean
 * simples viraria false em silêncio quando o campo faltasse.
 *
 * Os limites combinam com a coluna NUMERIC(6,2): mínimo 0,01 (0.001 viraria 0.00 no banco e
 * estouraria o CHECK com erro 500), máximo 9999,99 e no máximo 2 casas (senão o banco
 * arredondaria em silêncio). Assim nenhum valor "passa na validação mas o banco recusa".
 */
public record SettingsRequest(
        @NotNull(message = "Informe se o aviso está ligado") Boolean alertEnabled,
        @NotNull(message = "O consumo mínimo é obrigatório")
        @DecimalMin(value = "0.01", message = "O consumo mínimo deve ser de pelo menos 0,01 km/l")
        @DecimalMax(value = "9999.99", message = "O consumo mínimo deve ser de no máximo 9999,99 km/l")
        @Digits(integer = 4, fraction = 2, message = "O consumo mínimo aceita no máximo 2 casas decimais")
        BigDecimal minKmPerLiter,
        @NotNull(message = "O consumo máximo é obrigatório")
        @DecimalMin(value = "0.01", message = "O consumo máximo deve ser de pelo menos 0,01 km/l")
        @DecimalMax(value = "9999.99", message = "O consumo máximo deve ser de no máximo 9999,99 km/l")
        @Digits(integer = 4, fraction = 2, message = "O consumo máximo aceita no máximo 2 casas decimais")
        BigDecimal maxKmPerLiter) {

    /**
     * Regra entre dois campos (min < max). Escolhemos @AssertTrue, como no RegisterRequest:
     * fica junto das demais regras do DTO e já resulta em 400 pelo mesmo caminho, sem exceção
     * nova. Se algum valor for null, devolvemos true: o erro certo ("obrigatório") já é dado
     * pelo @NotNull, e assim não dobramos mensagens nem estouramos NullPointerException.
     * (@JsonIgnore: é só uma regra de validação, não um campo do JSON.)
     */
    @JsonIgnore
    @AssertTrue(message = "O consumo mínimo deve ser menor que o máximo")
    public boolean isMinLessThanMax() {
        return minKmPerLiter == null || maxKmPerLiter == null || minKmPerLiter.compareTo(maxKmPerLiter) < 0;
    }
}
