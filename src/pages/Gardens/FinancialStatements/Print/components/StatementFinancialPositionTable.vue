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
    // UI-8: this object previously had two `cancel` keys — `cancel: true`
    // was immediately overwritten by the object literal below and never
    // took effect. Removed the dead duplicate.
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
          dense
          round
          flat
          icon="print"
          align="right"
          @click="confirmAction('print', props.row.acctcode)"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Print
          </q-tooltip>
        </q-btn>
        <!--
          UI-2 (documented, not changed): these two buttons only emit
          `show` -> StatementFinancialPosition.vue's showModify(choice), which
          sets formdata.choice and nothing else. No API request is sent, and
          the parent page has no dvno input to submit anyway, so this
          Add/Delete VP-schedule feature is currently inert. See the longer
          note above showModify() in StatementFinancialPosition.vue for what
          it would take to wire this up. Left as-is per product decision.
        -->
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
