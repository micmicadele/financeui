<script setup lang="ts">
import { toRefs } from 'vue';
import { TrialBalanceTable, TrialBalanceTotal } from '../constants/interface';
import { tb_columns } from '../constants/columns';

const props = defineProps<{
  data: TrialBalanceTable[];
  total?: TrialBalanceTotal;
}>();
const { data } = toRefs(props);
</script>

<template>
  <q-table
    :dense="true"
    :rows="data"
    :columns="tb_columns"
    row-key="acctcode"
    class="my-sticky-header-table"
    virtual-scroll
    :pagination="{ rowsPerPage: 0 }"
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
    <template v-slot:bottom-row>
      <q-tr>
        <q-td class="text-left">
          <strong>Total:</strong>
        </q-td>
        <q-td class="text-right font-bold"> {{ total?.tcoa_debit }} </q-td>
        <q-td class="text-right font-bold"> {{ total?.tcoa_credit }} </q-td>
        <q-td class="text-right font-bold"> {{ total?.tcrj_debit }} </q-td>
        <q-td class="text-right font-bold"> {{ total?.tcrj_credit }} </q-td>
        <q-td class="text-right font-bold"> {{ total?.tcrb_debit }} </q-td>
        <q-td class="text-right font-bold"> {{ total?.tcrb_credit }} </q-td>
        <q-td class="text-right font-bold"> {{ total?.tsj_debit }} </q-td>
        <q-td class="text-right font-bold"> {{ total?.tsj_credit }} </q-td>
        <q-td class="text-right font-bold"> {{ total?.tdv_debit }} </q-td>
        <q-td class="text-right font-bold"> {{ total?.tdv_credit }} </q-td>
        <q-td class="text-right font-bold"> {{ total?.tjv_debit }} </q-td>
        <q-td class="text-right font-bold"> {{ total?.tjv_credit }} </q-td>
        <q-td class="text-right font-bold"> {{ total?.tend_debit }} </q-td>
        <q-td class="text-right font-bold"> {{ total?.tend_credit }} </q-td>
      </q-tr>
    </template>
  </q-table>
</template>

<style scoped>
.my-sticky-header-table {
  height: 310px;
}

.my-sticky-header-table table {
  border-spacing: 0;
  border-collapse: separate;
}

.q-table__top,
.q-table__bottom,
thead tr th {
  background-color: #ffffff;
}

thead tr th {
  position: sticky;
  z-index: 1;
}

thead tr:first-child th {
  top: 0;
  z-index: 3;
}

thead tr:nth-child(2) th {
  top: 45px;
  z-index: 2;
}

.my-sticky-header-table.q-table--loading thead tr:first-child th {
  top: 0;
}

.my-sticky-header-table.q-table--loading thead tr:nth-child(2) th {
  top: 45px;
}

tbody {
  scroll-margin-top: 96px;
}
</style>
