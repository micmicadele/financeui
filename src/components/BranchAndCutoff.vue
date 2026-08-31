<script setup>
import SelectFilter from 'src/components/SelectFilter.vue';
import { toRefs } from 'vue';

const props = defineProps({
  data: Object,
  optionBranch: Object,
  optionMonths: Object,
  branchLoading: Boolean,
});
const { data } = toRefs(props);

const handleOnchange = (val, key) => {
  data.value[key] = val[key];
};
</script>
<template>
  <SelectFilter
    design="col-xs-12 col-md-4 q-px-sm "
    :optionProps="optionBranch"
    :action="(e) => handleOnchange(e, 'branch_code')"
    icon="location_on"
    :single="false"
    :loading="branchLoading"
  />
  <SelectFilter
    v-if="optionMonths"
    design="col-xs-12 col-md-4 q-px-sm"
    :optionProps="optionMonths"
    :action="(e) => handleOnchange(e, 'date')"
    icon="calendar_month"
    :single="false"
  />
  <q-select
    v-if="data.year !== undefined"
    outlined
    class="col-xs-12 col-md-4 q-px-sm"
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
