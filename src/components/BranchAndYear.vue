<script setup>
import SelectFilter from 'src/components/SelectFilter.vue';
import { toRefs } from 'vue';

const props = defineProps({
  data: Object,
  optionBranch: Object,
  branchLoading: Boolean,
});
const { data } = toRefs(props);
const currentYear = new Date().getFullYear();
if (!data.value.yearFrom) {
  data.value.yearFrom = new Date().getFullYear();
}
const handleBranchOnChange = (branch) => {
  console.log(branch);
  data.value.brcode = branch.brcode;
};
</script>
<template>
  <SelectFilter
    design="col-xs-12 col-md-4 q-px-sm "
    :optionProps="optionBranch"
    :action="handleBranchOnChange"
    icon="location_on"
    :single="false"
    :loading="branchLoading"
  />
  <div class="col-xs-12 col-md-4 q-px-sm q-mb-md">
    <q-input
      outlined
      type="number"
      v-model="data.yearFrom"
      label="Year"
      :min="1900"
      :max="currentYear"
      :step="1"
    >
      <template v-slot:prepend>
        <q-icon name="event" />
      </template>
    </q-input>
  </div>
</template>
