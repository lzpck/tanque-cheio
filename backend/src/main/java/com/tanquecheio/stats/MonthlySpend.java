package com.tanquecheio.stats;

import java.math.BigDecimal;

/**
 * Quanto foi gasto em um mês de calendário.
 *
 * @param month mês no formato "AAAA-MM" (ex.: "2026-03"); o Jackson escreve YearMonth assim
 *              como texto, e a tela usa como rótulo do eixo.
 * @param total soma dos valores pagos no mês, com 2 casas
 */
public record MonthlySpend(String month, BigDecimal total) {
}
