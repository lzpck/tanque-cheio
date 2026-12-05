package com.tanquecheio.settings;

import java.math.BigDecimal;

/** O que devolvemos ao cliente. Sem userId: ele já sabe quem é. */
public record SettingsResponse(boolean alertEnabled, BigDecimal minKmPerLiter, BigDecimal maxKmPerLiter) {

    static SettingsResponse from(UserSettings s) {
        return new SettingsResponse(s.isAlertEnabled(), s.getMinKmPerLiter(), s.getMaxKmPerLiter());
    }
}
