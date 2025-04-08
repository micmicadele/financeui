<script setup>
import SelectFilter from 'src/components/SelectFilter.vue';
import { toRefs } from 'vue';

const props = defineProps({
  data: Object,
  optionBranch: Object,
  branchLoading: Boolean,
});
const { data } = toRefs(props);

const handleOnchange = (val, key) => {
  data.value[key] = val[key];
};
</script>
<template>
  <SelectFilter
    design="col-xs-12 col-md-6 q-px-sm "
    :optionProps="optionBranch"
    :action="(e) => handleOnchange(e, 'branch_code')"
    icon="location_on"
    :single="false"
    :loading="branchLoading"
  />

  <q-input
    class="col-xs-12 col-md-6 q-px-sm"
    outlined
    readonly
    use-input
    fill-input
    v-model="data.dateFrom"
    label="Date"
  >
    <template v-slot:prepend>
      <q-icon name="event" class="cursor-pointer">
        <q-popup-proxy cover transition-show="scale" transition-hide="scale">
          <q-date v-model="data.dateFrom" minimal mask="YYYY-MM-DD">
            <div class="row items-center justify-end">
              <q-btn v-close-popup label="Close" color="primary" flat />
            </div>
          </q-date>
        </q-popup-proxy>
      </q-icon>
    </template>
  </q-input>
</template>
