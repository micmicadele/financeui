<script setup>
import { toRefs } from 'vue';
import { onMounted, ref } from 'vue';
import { useUtilityStore } from 'src/stores/Others/Utilities/utility-store';
const props = defineProps({
  data: Object,
  columnSize: Number,
  customLabel: String,
});
const options = ref([]);
const employees = ref([]);
const utilityStore = useUtilityStore();
const { data, columnSize, customLabel } = toRefs(props);

const getDetails = async () => {
  const response = await utilityStore.getActiveEmployees();
  return response;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    options.value = employees.value.filter(
      (v) => v.wname.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(async () => {
  employees.value = options.value = await getDetails();
});
</script>
<template>
  <q-select
    use-input
    outlined
    v-bind:class="
      columnSize == 1
        ? 'col-xs-12 col-md-6'
        : columnSize == 2
        ? 'col-xs-12 col-md-4'
        : 'col-12'
    "
    class="q-py-md q-px-md"
    :options="options"
    hide-selected
    fill-input
    :label="customLabel"
    v-model="data.Employee"
    @filter="filterFn"
    option-label="wname"
    option-value="EmpID"
    emit-value
    map-options
  >
    <template v-slot:no-option>
      <q-item>
        <q-item-section class="text-black"> No results </q-item-section>
      </q-item>
    </template>
  </q-select>
</template>
