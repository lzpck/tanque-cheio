import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MonthlySpend } from "../api/types";
import { formatMoney, formatMonth } from "../format";
import ChartFrame from "./ChartFrame";

export default function MonthlySpendChart({ months }: { months: MonthlySpend[] }) {
  const total = months.reduce((sum, m) => sum + m.total, 0);
  return (
    <ChartFrame
      title="Gasto por mês"
      summary={`${months.length} mês(es) com abastecimento; total de ${formatMoney(total)} no período.`}
      items={months.map((m) => `${formatMonth(m.month)}: ${formatMoney(m.total)}`)}
    >
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={months}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" tickFormatter={formatMonth} />
          <YAxis />
          <Tooltip />
          <Bar dataKey="total" name="Gasto (R$)" fill="#1b4d9c" />
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
