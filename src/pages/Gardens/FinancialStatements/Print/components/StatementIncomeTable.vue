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

const { data } = toRefs(props);

const confirmAction = (type: string, acctcode = null) => {
  const confirm = $q.dialog({
    title: 'Print this period?',
    message: 'Would you like to proceed?',
    persistent: true,
    ok: {
      label: 'Yes',
      color: 'primary',
    },
    cancel: {
      label: 'No',
      color: 'negative',
    },
  });
  return confirm
    .onOk(() => {
      if (type == 'all') {
        emits('printall');
      } else {
        emits('print', acctcode);
      }
    })
    .onCancel(() => {
      console.log('Action cancelled');
    });
};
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
      <q-btn
        color="cyan-7"
        icon="print"
        label="PRINT All"
        @click="confirmAction('all', null)"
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
          @click="confirmAction('', props.row.acctcode)"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Print
          </q-tooltip>
        </q-btn>
      </q-td>
    </template>
  </q-table>
</template>
