<script setup>
import { toRefs } from 'vue';
import SelectFilter from 'src/components/SelectFilter.vue';
import { months } from '../constants/options';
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
          <q-select
            outlined
            class="col-xs-12 col-md-6 q-px-sm q-pb-md"
            :options="months"
            label="Month"
            v-model="dialog.model.month"
            option-label="month"
            option-value="date"
            emit-value
            map-options
            lazy-rules
            :rules="[(val) => (val && val.length > 0) || `Month is Required`]"
          />

          <q-select
            outlined
            class="col-xs-12 col-md-6 q-px-sm q-pb-m"
            :options="[
              { label: +dialog.model.year - 2, value: +dialog.model.year - 2 },
              { label: +dialog.model.year - 1, value: +dialog.model.year - 1 },
              { label: +dialog.model.year, value: +dialog.model.year },
              { label: +dialog.model.year + 1, value: +dialog.model.year + 1 },
            ]"
            label="Year"
            v-model="dialog.model.year"
            option-label="label"
            option-value="value"
            emit-value
            map-options
          />

          <SelectFilter
            design="col-xs-12 col-md-6 q-pa-sm"
            :optionProps="dialog.optionNewBranch"
            icon="location_on"
            emit-value
            map-options
            :action="dialog.functionBrchange"
            :single="false"
            :required="false"
            :rules="[]"
          />
          <SelectFilter
            design="col-xs-12 col-md-6 q-pa-sm"
            :optionProps="dialog.optionOrNumber"
            emit-value
            map-options
            :action="dialog.functionOrChange"
            :single="false"
            :required="false"
            :rules="[]"
            :showicon="false"
          />
          <q-input
            flat
            outlined
            label="Tax Month"
            v-model="dialog.model.tax_month"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            flat
            outlined
            label="TIN"
            v-model="dialog.model.tin"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            flat
            outlined
            label="Registered Name"
            v-model="dialog.model.registered_name"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            flat
            outlined
            label="Customer Address"
            v-model="dialog.model.address1"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            flat
            outlined
            label="Gross Sales"
            v-model="dialog.model.gross_sales"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            flat
            outlined
            label="Exempt Sales"
            v-model="dialog.model.exempt_sales"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            flat
            outlined
            label="Zero Rated Sales"
            v-model="dialog.model.zero_rated_sales"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            flat
            outlined
            label="Tax Sales"
            v-model="dialog.model.taxable_sales"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            flat
            outlined
            label="Output Tax"
            v-model="dialog.model.outputamt"
            class="col-xs-12 col-md-6 q-pa-sm"
          />
          <q-input
            flat
            outlined
            v-model="dialog.model.gtaxablesales"
            label="Gross Tax Sales"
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
