<script setup>
import { toRefs } from 'vue';

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

const formatCN = () => {
  if (dialog.value.model[dialog.value.key]) {
    // Remove any non-numeric characters from the input value
    let numericValue = dialog.value.model[dialog.value.key].replace(/\D/g, '');

    // Apply the format (###-########)
    let formatted = numericValue.slice(0, 3) + '-' + numericValue.slice(3, 11);

    // Update the input value
    dialog.value.model[dialog.value.key] = formatted;
  }
};
</script>

<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent position="top">
    <q-card>
      <q-card-section class="row items-center">
        <span class="text-subtitle1 text-weight-bold">{{ dialog.title }}</span>
        <q-input
          v-model="dialog.model['contract_no']"
          class="col-md-12 col-xs-12"
          label="Enter Contract Number! (FORMAT: ###-########)"
          lazy-rules
          :rules="[
            (val) => (val && val.length > 0) || `Contract Number is Required`,
          ]"
          @update:model-value="formatCN"
        >
        </q-input>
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
        <q-btn
          dense
          flat
          label="Ok"
          color="green"
          @click="dialog.action"
          v-close-popup
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
