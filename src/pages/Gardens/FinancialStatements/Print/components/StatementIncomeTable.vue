<script setup lang="ts">
import { useQuasar } from 'quasar';
import { toRefs } from 'vue';
import { Schedule } from '../constants/interface';
import { soi_columns } from '../constants/columns';

const props = defineProps<{
  data: Schedule[];
}>();
const $q = useQuasar();

const emits = defineEmits(['print', 'printall']);

const viewMe = async (acctcode: string) => {
  const confirm = $q.dialog({
    title: 'Confirmation',
    message: 'Are you sure you want to print this schedule?',
    persistent: true,
  });

  return confirm
    .onOk(() => {
      emits('print', acctcode);
    })
    .onCancel(() => {
      console.log('Action cancelled');
    });
};

const printAll = async () => {
  const confirm = $q.dialog({
    title: 'Confirmation',
    message: 'Are you sure you want to print all?',
    persistent: true,
  });

  return confirm
    .onOk(() => {
      emits('printall');
    })
    .onCancel(() => {
      console.log('Action cancelled');
    });
};

const { data } = toRefs(props);
</script>

<template>
  <q-table
    :dense="$q.screen.lt.md"
    :rows="data"
    :columns="soi_columns"
    row-key="acctcode"
    :rows-per-page-options="[10]"
    no-data-label="No Records Available."
  >
    <template v-slot:top>
      <q-space />
      <q-btn color="green" icon="print" label="View All" @click="printAll"
        ><q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
          PRINT ALL
        </q-tooltip>
      </q-btn>
    </template>
    <template v-slot:body-cell-view="props">
      <q-td>
        <q-btn
          v-if="props.row.sched != ''"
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
      </q-td>
    </template>
  </q-table>
</template>
