<script setup lang="ts">
import { PropType, ref } from 'vue';
import { QTableColumn, useDialogPluginComponent, useQuasar } from 'quasar';
import {
  useCRJStore,
  BalanceError,
  BalanceSnapshot,
} from 'src/stores/gardens/AccountsReceivable/CRJ/crj-store';

interface RecalibrateRowResult {
  status: string;
  message: string;
  before: BalanceSnapshot | null;
  after: BalanceSnapshot | null;
}

// One balance-error row augmented with per-row recalibrate state.
type BalanceRow = BalanceError & {
  recalibrating: boolean;
  result: RecalibrateRowResult | null;
};

const props = defineProps({
  errors: { type: Array as PropType<BalanceError[]>, required: true },
  brcode: { type: String, required: true },
});

const { dialogRef, dialogRefProps, onDialogOK } = useDialogPluginComponent();
const $q = useQuasar();
const crjStore = useCRJStore();

const fmt = (n: unknown) =>
  Number(n ?? 0).toLocaleString('en', { minimumFractionDigits: 2 });

// Bare QTableColumn (not QTableColumn<BalanceRow>): the 'action' column has no backing data
// field — it's a virtual column rendered entirely via the body-cell-action slot — so 'field'
// can't be constrained to keyof BalanceRow.
const columns: QTableColumn[] = [
  {
    name: 'contractnumber',
    label: 'Contract #',
    field: 'contractnumber',
    align: 'left',
  },
  {
    name: 'or',
    label: 'OR (src-no)',
    field: (row: BalanceRow) => `${row.orsource}-${row.ornumber}`,
    align: 'left',
  },
  {
    name: 'debit',
    label: 'Debit',
    field: 'debit',
    align: 'right',
    format: fmt,
  },
  {
    name: 'credit',
    label: 'Credit',
    field: 'credit',
    align: 'right',
    format: fmt,
  },
  {
    name: 'difference',
    label: 'Difference',
    field: 'difference',
    align: 'right',
    format: fmt,
  },
  { name: 'result', label: 'Result', field: 'result', align: 'left' },
  { name: 'action', label: '', field: 'action', align: 'right' },
];

// Local copy of the rows, each augmented with recalibrate state so the table can update
// per-row without mutating the props array directly.
const rows = ref<BalanceRow[]>(
  props.errors.map((e) => ({
    ...e,
    recalibrating: false,
    result: null as RecalibrateRowResult | null,
  }))
);

const anyFixed = ref(false);

const recalibrate = async (row: BalanceRow) => {
  row.recalibrating = true;
  const res = await crjStore.recalibrateOr({
    ornumber: row.ornumber,
    orsource: row.orsource,
    brcode: props.brcode,
  });
  row.recalibrating = false;

  if (!res.ok) {
    $q.notify({ type: 'negative', message: res.error });
    return;
  }

  row.result = {
    status: res.status,
    message: res.message,
    before: res.before,
    after: res.after,
  };

  if (res.status === 'fixed') {
    anyFixed.value = true;
    $q.notify({
      type: 'positive',
      message: `OR ${row.ornumber} recalibrated.`,
    });
  } else if (res.status === 'still_imbalanced') {
    $q.notify({ type: 'warning', message: res.message });
  } else {
    $q.notify({ type: 'negative', message: res.message });
  }
};

const close = () => {
  onDialogOK(anyFixed.value);
};
</script>

<template>
  <q-dialog ref="dialogRef" v-bind="dialogRefProps" persistent>
    <q-card style="width: 900px; max-width: 95vw">
      <q-card-section>
        <div class="text-h6 text-negative">
          Balance Warnings ({{ rows.length }} OR{{
            rows.length !== 1 ? 's' : ''
          }})
        </div>
        <div class="text-caption text-negative">
          The following ORs have debit/credit mismatches. Their lots and
          sundries were skipped; the OR header is kept. Use Recalibrate to
          unpost + rebuild an OR and verify it balances.
        </div>
      </q-card-section>

      <q-card-section style="max-height: 60vh" class="scroll">
        <q-table
          :rows="rows"
          :columns="columns"
          row-key="ornumber"
          flat
          dense
          :pagination="{ rowsPerPage: 0 }"
          hide-bottom
        >
          <template v-slot:body-cell-difference="scope">
            <q-td :props="scope">
              <span
                :class="
                  scope.value !== 0
                    ? 'text-negative text-weight-bold'
                    : 'text-positive'
                "
              >
                {{ fmt(scope.value) }}
              </span>
            </q-td>
          </template>

          <template v-slot:body-cell-result="scope">
            <q-td :props="scope">
              <template v-if="scope.row.result">
                <div
                  :class="
                    scope.row.result.status === 'fixed'
                      ? 'text-positive'
                      : 'text-warning'
                  "
                  style="font-size: 12px"
                >
                  {{
                    scope.row.result.status === 'fixed'
                      ? 'Fixed'
                      : 'Still imbalanced'
                  }}
                  <div v-if="scope.row.result.before && scope.row.result.after">
                    was {{ fmt(scope.row.result.before.difference) }} → now
                    {{ fmt(scope.row.result.after.difference) }}
                  </div>
                </div>
              </template>
            </q-td>
          </template>

          <template v-slot:body-cell-action="scope">
            <q-td :props="scope">
              <q-btn
                dense
                flat
                color="primary"
                label="Recalibrate"
                :loading="scope.row.recalibrating"
                :disable="scope.row.result?.status === 'fixed'"
                @click="recalibrate(scope.row)"
              />
            </q-td>
          </template>
        </q-table>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn label="Close" color="warning" flat @click="close" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
