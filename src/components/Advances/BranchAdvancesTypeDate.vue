<script setup>
import SelectFilter from 'src/components/SelectFilter.vue';
import { toRefs, reactive } from 'vue';

const props = defineProps({
  data: Object,
  optionBranch: Object,
  branchLoading: Boolean,
});
const { data } = toRefs(props);
const handleBranchOnChange = (branch) => {
  console.log(branch);
  data.value.brcode = branch.brcode;
};

const handleAdvancesTypes = (types) => {
  console.log(types);
  data.value.type = types.type;
};

const advances_types = [
  { type: 'ADVANCES TO OFFICERS AND EMPLOYEES', value: 1 },
  { type: 'ADVANCES FROM RETIREMENT FUND', value: 2 },
  { type: 'OTHER ADVANCES', value: 3 },
];

const optionAdvances = reactive({
  label: 'Advances Type',
  options: advances_types,
  optionClone: advances_types,
  optionLabel: 'type',
  optionValue: 'value',
  key: 'type',
  model: data,
});
</script>
<template>
  <SelectFilter
    design="col-xs-12 col-md-3 q-px-sm text-h1"
    :optionProps="optionBranch"
    :action="handleBranchOnChange"
    icon="location_on"
    :single="false"
    :loading="branchLoading"
  />

  <SelectFilter
    design="col-xs-12 col-md-6 q-px-sm text-h1"
    :optionProps="optionAdvances"
    :action="handleAdvancesTypes"
    icon="location_on"
    :single="false"
  />

  <div class="col-xs-12 col-md-3 q-px-sm">
    <q-input
      filled
      v-model="data.date"
      mask="date"
      :rules="['date']"
      label="Cut off Date"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date v-model="data.date" minimal>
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
