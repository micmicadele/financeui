<script setup lang="ts">
import { useQuasar } from 'quasar';
import { toRefs } from 'vue';
import { FinancialPosition } from '../constants/interface';
import { sfp_columns } from '../constants/columns';

const props = defineProps<{
  data: FinancialPosition[];
}>();

const $q = useQuasar();

const emits = defineEmits(['print', 'printall', 'show']);

const { data } = toRefs(props);

const confirmAction = (
  type: string,
  reference: string | number | null = null
) => {
  $q.dialog({
    title: 'Confirmation',
    message: 'Are you sure?',
    persistent: true,
    ok: {
      label: 'Yes',
      color: 'primary',
    },
    cancel: {
      label: 'No',
      color: 'negative',
    },
  }).onOk(async () => {
    switch (type) {
      case 'show':
        emits('show', reference);
        break;
      case 'print':
        emits('print', reference);
        break;
      case 'printall':
        emits('printall');
        break;
    }
  });
};
</script>

<template>
  <q-table
    :dense="$q.screen.lt.md"
    :rows="data"
    :columns="sfp_columns"
    row-key="acctcode"
    no-data-label="No Records Available."
  >
    <template v-slot:top v-if="data.length > 0">
      <q-space />
      <q-btn
        color="green"
        icon="print"
        label="View All"
        @click="confirmAction('printall', null)"
        ><q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
          PRINT ALL
        </q-tooltip>
      </q-btn>
    </template>
    <template v-slot:body-cell-action="props">
      <q-td class="q-gutter-sm">
        <q-btn
          v-if="props.row.sched"
          dense
          round
          flat
          icon="print"
          align="center"
          @click="confirmAction('print', props.row.acctcode)"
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
            @click="confirmAction('show', 1)"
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
            @click="confirmAction('show', 2)"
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
