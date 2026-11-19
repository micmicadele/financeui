<script setup lang="ts">
import type {
  CostAmounts,
  CostSchedule,
} from 'src/stores/kia/FinancialStatement/print-store/direct-cost-store';

const props = defineProps<{
  schedules: CostSchedule[];
  grand: CostAmounts;
}>();

const scheduleLabel = (index: number) => ['A.1', 'A.2', 'A.3'][index] ?? '';

const fmt = (v: number) =>
  v.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const fmtPct = (v: number) => `${fmt(v)}%`;

const amountCells = (a: CostAmounts) => [
  fmt(a.gl_amount),
  fmt(a.bg_amount),
  fmt(a.variance),
  fmtPct(a.percentage),
  fmt(a.gl_amount2),
  fmt(a.bg_amount2),
  fmt(a.variance2),
  fmtPct(a.percentage2),
];

void props;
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

      <tbody
        v-for="(schedule, index) in schedules"
        :key="schedule.group"
      >
        <tr class="bg-grey-2 text-weight-bold">
          <td colspan="10">
            Schedule {{ scheduleLabel(index) }} — {{ schedule.title }}
          </td>
        </tr>
        <tr v-for="line in schedule.lines" :key="line.acctcode">
          <td>{{ line.acctcode }}</td>
          <td>{{ line.acctname }}</td>
          <td
            v-for="(cell, i) in amountCells(line)"
            :key="i"
            class="text-right"
          >
            {{ cell }}
          </td>
        </tr>
        <tr v-if="schedule.lines.length === 0">
          <td colspan="10" class="text-center text-grey-6">
            No activity for this schedule.
          </td>
        </tr>
        <tr class="text-weight-bold">
          <td colspan="2" class="text-right">Total {{ schedule.title }}</td>
          <td
            v-for="(cell, i) in amountCells(schedule.totals)"
            :key="i"
            class="text-right"
          >
            {{ cell }}
          </td>
        </tr>
      </tbody>

      <tfoot>
        <tr class="bg-grey-3 text-weight-bold">
          <td colspan="2" class="text-right">TOTAL COST OF SALES</td>
          <td
            v-for="(cell, i) in amountCells(grand)"
            :key="i"
            class="text-right"
          >
            {{ cell }}
          </td>
        </tr>
      </tfoot>
    </q-markup-table>
  </div>
</template>
