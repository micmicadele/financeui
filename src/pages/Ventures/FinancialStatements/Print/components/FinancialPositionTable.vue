<script setup lang="ts">
import { computed } from 'vue';
import type {
  PositionAmounts,
  PositionRow,
  PositionSection,
  PositionTotals,
} from 'src/stores/ventures/FinancialStatement/financial-position-statement-store';

const props = defineProps<{
  rows: PositionRow[];
  totals: PositionTotals;
}>();

interface SectionConfig {
  key: PositionSection;
  label: string;
  totalLabel: string;
  totalsKey: 'assets' | 'liabilities' | 'equity';
}

interface AccountGroup {
  parentCode: string;
  parentName: string;
  rows: PositionRow[];
  amount: number;
  openingAmount: number;
  hasDetails: boolean;
}

const sections: SectionConfig[] = [
  {
    key: 'asset',
    label: 'ASSETS',
    totalLabel: 'Total Assets',
    totalsKey: 'assets',
  },
  {
    key: 'liability',
    label: 'LIABILITIES',
    totalLabel: 'Total Liabilities',
    totalsKey: 'liabilities',
  },
  {
    key: 'equity',
    label: 'EQUITY',
    totalLabel: 'Total Equity',
    totalsKey: 'equity',
  },
];

const roundCents = (v: number) => Math.round(v * 100) / 100;

const sumOf = (rows: PositionRow[], key: 'amount' | 'opening_amount') =>
  roundCents(rows.reduce((acc, r) => acc + r[key], 0));

const groupsFor = (section: PositionSection): AccountGroup[] => {
  const byParent = new Map<string, PositionRow[]>();
  for (const row of props.rows) {
    if (row.section !== section) continue;
    byParent.set(row.parent_code, [
      ...(byParent.get(row.parent_code) ?? []),
      row,
    ]);
  }

  return [...byParent.entries()].map(([parentCode, rows]) => ({
    parentCode,
    parentName: rows[0].parent_name,
    rows,
    amount: sumOf(rows, 'amount'),
    openingAmount: sumOf(rows, 'opening_amount'),
    // A lone parent account is its own line; only list children when there is more to show.
    hasDetails: rows.length > 1 || rows[0].acctcode !== parentCode,
  }));
};

const groupsBySection = computed(
  () =>
    Object.fromEntries(
      sections.map((s) => [s.key, groupsFor(s.key)])
    ) as Record<PositionSection, AccountGroup[]>
);

const fmt = (v: number) =>
  v.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const amountsOf = (t: PositionAmounts) => [t.amount, t.opening_amount];
</script>

<template>
  <div class="overflow-auto">
    <q-markup-table dense flat bordered separator="horizontal">
      <thead>
        <tr class="bg-grey-3">
          <th class="text-left">Account Code</th>
          <th class="text-left">Particulars</th>
          <th class="text-right">Current</th>
          <th class="text-right">Beginning of Year</th>
        </tr>
      </thead>

      <tbody v-for="section in sections" :key="section.key">
        <tr class="bg-grey-2 text-weight-bold">
          <td colspan="4">{{ section.label }}</td>
        </tr>

        <template
          v-for="group in groupsBySection[section.key]"
          :key="group.parentCode"
        >
          <tr class="text-weight-medium">
            <td>{{ group.parentCode }}</td>
            <td>{{ group.parentName }}</td>
            <td
              class="text-right"
              :class="{ 'text-negative': group.amount < 0 }"
            >
              {{ fmt(group.amount) }}
            </td>
            <td
              class="text-right"
              :class="{ 'text-negative': group.openingAmount < 0 }"
            >
              {{ fmt(group.openingAmount) }}
            </td>
          </tr>
          <template v-if="group.hasDetails">
            <tr
              v-for="row in group.rows"
              :key="row.acctcode"
              class="text-grey-8"
            >
              <td class="q-pl-lg">{{ row.acctcode }}</td>
              <td class="q-pl-lg">{{ row.acctname }}</td>
              <td
                class="text-right"
                :class="{ 'text-negative': row.amount < 0 }"
              >
                {{ fmt(row.amount) }}
              </td>
              <td
                class="text-right"
                :class="{ 'text-negative': row.opening_amount < 0 }"
              >
                {{ fmt(row.opening_amount) }}
              </td>
            </tr>
          </template>
        </template>

        <tr v-if="groupsBySection[section.key].length === 0">
          <td colspan="4" class="text-center text-grey-6">
            No {{ section.label.toLowerCase() }} accounts for this period.
          </td>
        </tr>

        <tr class="text-weight-bold">
          <td colspan="2" class="text-right">{{ section.totalLabel }}</td>
          <td
            v-for="(cell, i) in amountsOf(totals[section.totalsKey])"
            :key="i"
            class="text-right"
          >
            {{ fmt(cell) }}
          </td>
        </tr>

        <tr v-if="section.key === 'equity'">
          <td></td>
          <td>Current Year Net Income</td>
          <td
            v-for="(cell, i) in amountsOf(totals.net_income)"
            :key="i"
            class="text-right"
            :class="{ 'text-negative': cell < 0 }"
          >
            {{ fmt(cell) }}
          </td>
        </tr>
      </tbody>

      <tfoot>
        <tr class="bg-grey-3 text-weight-bold">
          <td colspan="2" class="text-right">TOTAL LIABILITIES AND EQUITY</td>
          <td
            v-for="(cell, i) in amountsOf(totals.liabilities_and_equity)"
            :key="i"
            class="text-right"
          >
            {{ fmt(cell) }}
          </td>
        </tr>
      </tfoot>
    </q-markup-table>
  </div>
</template>
