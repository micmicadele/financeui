<script setup lang="ts">
import { computed } from 'vue';
import type {
  IncomeSection,
  IncomeStatementAmounts,
  IncomeStatementRow,
  IncomeStatementTotals,
} from 'src/stores/ventures/FinancialStatement/statement-of-income-store';

const props = defineProps<{
  rows: IncomeStatementRow[];
  totals: IncomeStatementTotals;
}>();

// TODO(Q1): split "Expenses" into Cost of Sales vs Operating Expenses and add
// Schedule A–E once the dealership grouping map is confirmed.
const sections: { key: IncomeSection; label: string; totalLabel: string }[] = [
  { key: 'income', label: 'INCOME', totalLabel: 'Total Income' },
  { key: 'expense', label: 'EXPENSES', totalLabel: 'Total Expenses' },
];

const rowsBySection = computed(() => ({
  income: props.rows.filter((r) => r.section === 'income'),
  expense: props.rows.filter((r) => r.section === 'expense'),
}));

const fmt = (v: number) =>
  v.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const fmtPct = (v: number) => `${fmt(v)}%`;

const varianceOf = (actual: number, budget: number) =>
  Math.round((actual - budget) * 100) / 100;

const percentOf = (variance: number, budget: number) =>
  budget === 0 ? 0 : Math.round((variance / budget) * 10000) / 100;

const summaryCells = (t: IncomeStatementAmounts) => {
  const v1 = varianceOf(t.gl_amount, t.bg_amount);
  const v2 = varianceOf(t.gl_amount2, t.bg_amount2);
  return [
    fmt(t.gl_amount),
    fmt(t.bg_amount),
    fmt(v1),
    fmtPct(percentOf(v1, t.bg_amount)),
    fmt(t.gl_amount2),
    fmt(t.bg_amount2),
    fmt(v2),
    fmtPct(percentOf(v2, t.bg_amount2)),
  ];
};
</script>

<template>
  <div class="overflow-auto">
    <q-markup-table dense flat bordered separator="horizontal">
      <thead>
        <tr class="bg-grey-3">
          <th rowspan="2" class="text-left">Account Code</th>
          <th rowspan="2" class="text-left">Particulars</th>
          <th colspan="4" class="text-center">Month To Date</th>
          <th colspan="4" class="text-center">Year To Date</th>
        </tr>
        <tr class="bg-grey-3">
          <th class="text-right">Actual</th>
          <th class="text-right">Budget</th>
          <th class="text-right">Variance</th>
          <th class="text-right">%</th>
          <th class="text-right">Actual</th>
          <th class="text-right">Budget</th>
          <th class="text-right">Variance</th>
          <th class="text-right">%</th>
        </tr>
      </thead>

      <tbody v-for="section in sections" :key="section.key">
        <tr class="bg-grey-2 text-weight-bold">
          <td colspan="10">{{ section.label }}</td>
        </tr>
        <tr v-for="row in rowsBySection[section.key]" :key="row.acctcode">
          <td>{{ row.acctcode }}</td>
          <td>{{ row.acctname }}</td>
          <td class="text-right">{{ fmt(row.gl_amount) }}</td>
          <td class="text-right">{{ fmt(row.bg_amount) }}</td>
          <td class="text-right">{{ fmt(row.variance) }}</td>
          <td class="text-right">{{ fmtPct(row.percentage) }}</td>
          <td class="text-right">{{ fmt(row.gl_amount2) }}</td>
          <td class="text-right">{{ fmt(row.bg_amount2) }}</td>
          <td class="text-right">{{ fmt(row.variance2) }}</td>
          <td class="text-right">{{ fmtPct(row.percentage2) }}</td>
        </tr>
        <tr v-if="rowsBySection[section.key].length === 0">
          <td colspan="10" class="text-center text-grey-6">
            No {{ section.label.toLowerCase() }} accounts for this period.
          </td>
        </tr>
        <tr class="text-weight-bold">
          <td colspan="2" class="text-right">{{ section.totalLabel }}</td>
          <td
            v-for="(cell, i) in summaryCells(totals[section.key])"
            :key="i"
            class="text-right"
          >
            {{ cell }}
          </td>
        </tr>
      </tbody>

      <tfoot>
        <tr class="bg-grey-3 text-weight-bold">
          <td colspan="2" class="text-right">NET INCOME</td>
          <td
            v-for="(cell, i) in summaryCells(totals.net_income)"
            :key="i"
            class="text-right"
            :class="{
              'text-negative':
                (i < 4
                  ? totals.net_income.gl_amount
                  : totals.net_income.gl_amount2) < 0,
            }"
          >
            {{ cell }}
          </td>
        </tr>
      </tfoot>
    </q-markup-table>
  </div>
</template>
