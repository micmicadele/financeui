<script setup lang="ts">
import { useQuasar } from 'quasar';
import { reactive, toRefs } from 'vue';
import { FinancialPosition } from '../constants/interface';
import { sfp_columns } from '../constants/columns';

const props = defineProps<{
  data: FinancialPosition[];
}>();
const $q = useQuasar();

const emits = defineEmits(['print', 'printall', 'show']);

const viewMe = async (acctcode: string) => {
  emits('print', acctcode);
};

const printAll = async () => {
  emits('printall');
};

const showModify = async (choice: number) => {
  emits('show', choice);
};

const { data } = toRefs(props);
</script>

<template>
  <q-table
    :dense="$q.screen.lt.md"
    :rows="data"
    :columns="sfp_columns"
    row-key="acctcode"
    :rows-per-page-options="[10]"
    no-data-label="No Records Available."
  >
    <template v-slot:top v-if="data.length > 0">
      <q-space />
      <q-btn color="green" icon="print" label="View All" @click="printAll"
        ><q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
          PRINT ALL
        </q-tooltip>
      </q-btn>
    </template>
    <template v-slot:body-cell-action="props">
      <q-td class="q-gutter-sm">
        <q-btn
          dense
          round
          flat
          icon="print"
          align="right"
          @click="viewMe(props.row.acctcode)"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Print
          </q-tooltip>
        </q-btn>
        <template v-if="props.row.acctcode == '200 100'">
          <q-btn
            dense
            round
            flat
            color="green"
            icon="add"
            @click="showModify(1)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Add record to VP schedule
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            color="red"
            icon="delete"
            @click="showModify(2)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Delete record to VP schedule
            </q-tooltip>
          </q-btn>
        </template>
      </q-td>
    </template>
  </q-table>
</template>
