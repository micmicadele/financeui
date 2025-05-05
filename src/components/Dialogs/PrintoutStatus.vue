<script setup>
import { toRefs } from 'vue';
import { columns } from './constants/columns';
import ChipStatus from './components/ChipStatus.vue';

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

console.log(dialog.value.data);
console.log(dialog);
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" fullWidth persistent>
    <q-card>
      <q-card-section align="center">
        <q-avatar :icon="dialog.icon" color="green" text-color="white" />
        <span class="q-ml-sm">{{ dialog.title }}</span>
      </q-card-section>

      <q-card-section>
        <q-table
          flat
          :dense="$q.screen.lt.md"
          :rows="dialog.data"
          :columns="columns"
          row-key="id"
          :rows-per-page-options="[0]"
          no-data-label="No Records Available."
        >
          <template v-slot:body-cell-status="props">
            <q-td align="center">
              <ChipStatus :status="+props.row.status" />
            </q-td>
          </template>
        </q-table>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn
          dense
          flat
          label="Close"
          color="red"
          v-close-popup
          @click="() => (dialog.show = !dialog.show)"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
