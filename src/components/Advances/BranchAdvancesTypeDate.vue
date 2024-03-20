<script setup>
import SelectFilter from 'src/components/SelectFilter.vue';
import { advances_types, months } from 'src/hooks/options';
import { toRefs, reactive } from 'vue';

const props = defineProps({
  data: Object,
  optionBranch: Object,
  branchLoading: Boolean,
});
const { data } = toRefs(props);

const handleOnchange = (val, key) => {
  console.log(val[key]);
  data.value[key] = val[key];
};

const optionAdvances = reactive({
  label: 'Type',
  options: advances_types,
  optionClone: advances_types,
  optionLabel: 'type',
  optionValue: 'acctcode',
  key: 'type',
  model: data,
});

const optionMonths = reactive({
  label: 'Month',
  options: months,
  optionClone: months,
  optionLabel: 'month',
  optionValue: 'date',
  key: 'month',
  model: data,
});
</script>
<template>
  <!-- Branch -->
  <SelectFilter
    design="col-xs-12 col-md-3 q-px-sm"
    :optionProps="optionBranch"
    :action="(e) => handleOnchange(e, 'brcode')"
    icon="location_on"
    :single="false"
    :loading="branchLoading"
  />

  <!-- Type of Advances -->
  <SelectFilter
    design="col-xs-12 col-md-4 q-px-sm"
    :optionProps="optionAdvances"
    :action="(e) => handleOnchange(e, 'acctcode')"
    icon="checklist"
    :single="false"
  />

  <!-- Month -->
  <SelectFilter
    design="col-xs-12 col-md-3 q-px-sm"
    :optionProps="optionMonths"
    :action="(e) => handleOnchange(e, 'date')"
    icon="calendar_month"
    :single="false"
  />

  <!-- Year -->
  <q-select
    outlined
    class="col-xs-12 col-md-2 q-px-sm"
    :options="[
      { label: +data.year - 2, value: +data.year - 2 },
      { label: +data.year - 1, value: +data.year - 1 },
      { label: +data.year, value: +data.year },
      { label: +data.year + 1, value: +data.year + 1 },
    ]"
    label="Year"
    v-model="data.year"
    option-label="label"
    option-value="value"
    emit-value
    map-options
    lazy-rules
    :rules="[
      (val) =>
        (val !== null && val !== undefined && val !== '') ||
        'Pay Year is Required',
    ]"
  />
</template>
