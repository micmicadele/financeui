<script setup>
import SelectFilter from 'src/components/SelectFilter.vue';
import { toRefs, watch } from 'vue';

const props = defineProps({
  data: Object,
  optionBranch: Object,
  branchLoading: Boolean,
});
const { data } = toRefs(props);
const handleBranchOnChange = (branch) => {
  data.value = branch;
  console.log(branch);
  data.value.brcode = branch.branch_code;
};
watch(
  () => data.value.dateFrom,
  (newDate) => {
    if (!newDate) return;

    const selectedDate = new Date(newDate);
    const lastDay = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth() + 1,
      0
    );

    const yyyy = lastDay.getFullYear();
    const mm = String(lastDay.getMonth() + 1).padStart(2, '0');
    const dd = String(lastDay.getDate()).padStart(2, '0');

    data.value.dateTo = `${yyyy}-${mm}-${dd}`;
  }
);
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

  <div class="col-xs-12 col-md-4 q-px-sm">
    <q-input
      outlined
      readonly
      v-model="data.dateFrom"
      mask="date"
      :rules="['date']"
      label="Date From"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date v-model="data.dateFrom" minimal>
              <div class="row items-center justify-end">
                <q-btn v-close-popup label="Close" color="primary" flat />
              </div>
            </q-date>
          </q-popup-proxy>
        </q-icon>
      </template>
    </q-input>
  </div>

  <div class="col-xs-12 col-md-4 q-px-sm">
    <q-input
      outlined
      readonly
      v-model="data.dateTo"
      mask="date"
      :rules="['date']"
      label="Date To"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date v-model="data.dateTo" minimal>
              <div class="row items-center justify-end">
                <q-btn v-close-popup label="Close" color="primary" flat />
              </div>
            </q-date>
          </q-popup-proxy>
        </q-icon>
      </template>
    </q-input>
  </div>
</template>
