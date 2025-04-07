<script setup>
import CardContainer from 'src/components/CardContainer.vue';
import { toRefs, reactive } from 'vue';

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

const buttonType = (type) => {
  if (type == 'before') {
    dialog.value.choice = '1';
  } else if (type == 'after') {
    dialog.value.choice = '2';
  } else if (type == 'consolidated') {
    dialog.value.choice = '3';
  }

  dialog.value.action();

  dialog.value.show = false;
};

console.log(dialog.value.branch_code);
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show">
    <q-card class="q-py-md">
      <q-card-section class="q-pt-none">
        <div class="row">
          <q-space />
          <div class="text-small text-bold text-center q-mt-sm q-mr-md">
            STATEMENT OF FINACIAL POSITION TO PRINT?
          </div>
          <q-space />
          <q-btn
            flat
            dense
            label="x"
            color="red"
            @click="dialog.show = !dialog.show"
          />
        </div>
      </q-card-section>
      <q-card-section>
        <div class="row">
          <q-btn
            label="BEFORE CLOSING"
            color="green"
            @click="buttonType('before')"
            class="q-mx-sm"
          />
          <q-btn
            label="AFTER CLOSING"
            color="green"
            @click="buttonType('after')"
            class="q-mx-sm"
          />
          <q-btn
            color="green"
            class="q-mx-sm"
            label="CONSOLIDATED"
            @click="buttonType('consolidated')"
            v-if="dialog.branch_code == `011` || dialog.branch_code == `004`"
          />
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>
