<script setup lang="ts">
import { useQuasar } from 'quasar';
import { toRefs } from 'vue';
import { TrialBalanceTable } from '../constants/interface';
import { tb_columns } from '../constants/columns';

const props = defineProps<{
  data: TrialBalanceTable[];
}>();
const { data } = toRefs(props);
const $q = useQuasar();
</script>

<template>
  <q-table
    :dense="$q.screen.lt.md"
    :rows="data"
    :columns="tb_columns"
    row-key="acctcode"
    :rows-per-page-options="[10, 20, 50]"
    no-data-label="No Records Available."
  >
    <template v-slot:header="props">
      <tr>
        <th>ACCOUNT TITLE</th>
        <th colspan="2">BEGINNING<br />BALANCE</th>
        <th colspan="2">CRJ</th>
        <th colspan="2">CRB</th>
        <th colspan="2">SJ</th>
        <th colspan="2">VRB</th>
        <th colspan="2">JV</th>
        <th colspan="2">ENDING<br />BALANCE</th>
      </tr>
      <tr>
        <th v-for="col in props.cols" :key="col.name">
          {{ col.label }}
        </th>
      </tr>
    </template>
    <template v-slot:body-cell-acctname="props">
      <q-td>
        <div style="font-size: x-small">
          {{ props.row.acctcode }}<br />{{ props.row.acctname }}
        </div>
      </q-td>
    </template>
  </q-table>
</template>
