<script setup>
import { toRefs } from 'vue';
import SelectFilter from 'src/components/SelectFilter.vue';

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
</script>

<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <q-card style="width: 700px; max-width: 80vw">
      <q-card-section class="row items-center">
        <span class="text-subtitle1 text-weight-bold">{{ dialog.title }}</span>
      </q-card-section>
      <q-card-section class="row items-center">
        <div class="row">
          <q-input
            flat
            outlined
            label="TIN"
            @blur="dialog.blurTin"
            v-model="dialog.model.Tin"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            v-if="dialog.type == 'ITP'"
            flat
            outlined
            label="Dv Date"
            v-model="dialog.model.DvDate"
            class="col-xs-12 col-md-6 q-pa-sm"
          />

          <q-input
            v-if="dialog.type == 'ITP'"
            flat
            outlined
            label="Dv No."
            v-model="dialog.model.DvNo"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            v-if="dialog.type == 'ITP'"
            flat
            outlined
            label="Ref Doc"
            v-model="dialog.model.RefDoc"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            flat
            outlined
            label="Registered Name"
            v-model="dialog.model.RegName"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            flat
            outlined
            label="Customer Address 1"
            v-model="dialog.model.Add1"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            flat
            outlined
            label="Customer Address 2"
            v-model="dialog.model.Add2"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            v-if="dialog.type == 'WTP'"
            flat
            outlined
            label="Gross"
            v-model="dialog.model.Gross"
            @blur="dialog.computeFunction"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            v-if="dialog.type == 'ITP'"
            flat
            outlined
            label="Services"
            v-model="dialog.model.Services"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            v-if="dialog.type == 'ITP'"
            flat
            outlined
            label="Capital Goods"
            v-model="dialog.model.Capital"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            v-if="dialog.type == 'ITP'"
            flat
            outlined
            label="Other Capital Goods"
            v-model="dialog.model.OtherCapital"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            v-if="dialog.type == 'ITP'"
            flat
            outlined
            label="Input Tax"
            v-model="dialog.model.IntTax"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            v-if="dialog.type == 'ITP'"
            flat
            outlined
            label="Input Tax [from DV]"
            v-model="dialog.model.IntTaxDv"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            v-if="dialog.type == 'WTP'"
            flat
            outlined
            label="Tax Code"
            v-model="dialog.model.TaxCode"
            @blur="dialog.computeFunction"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            v-if="dialog.type == 'WTP'"
            flat
            outlined
            label="Tax Rate"
            v-model="dialog.model.TaxRate"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            v-if="dialog.type == 'WTP'"
            flat
            outlined
            label="Tax Amount"
            v-model="dialog.model.TaxAmount"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
        </div>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn
          flat
          dense
          label="Close"
          color="red"
          v-close-popup
          @click="() => (dialog.show = !dialog.show)"
        />
        <q-btn
          dense
          flat
          label="Save"
          color="green"
          @click="dialog.action()"
          v-close-popup
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
