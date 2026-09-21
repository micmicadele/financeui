<script setup lang="ts">
import { reactive, toRefs } from 'vue';
import { onMounted } from 'vue';
import { useLibraryStore } from 'src/stores/libraries/libraries-store';
import { EmployeeSelector } from 'src/hooks/models';
import { AxiosResponse } from 'axios';

interface Data {
  codes: string | null | undefined;
  Employee: string | null | number;
  user_access: number | null | undefined;
}

const props = defineProps({
  data: {
    type: Object as () => Data,
    default: () => ({
      codes: null,
      Employee: null,
      user_access: null,
    }),
  },
  css: { String, default: 'q-pa-md' },
  label: { String, default: 'Search Employees' },
  // Library type to fetch — 'employees' (default, EmpID<4000) or
  // 'kia-employees' (no ID cutoff, for Kia/PLMI menu access).
  type: { type: String, default: 'employees' },
});

interface Employee {
  wname: string;
  EmpID: string | number;
}

const employees: EmployeeSelector = reactive({
  main: [],
  dump: [],
});

const librarStore = useLibraryStore();

const { data, css, label, type } = toRefs(props);

const getDetails = async (): Promise<Employee[]> => {
  const response: AxiosResponse<Employee[]> = await librarStore.fetchAll(
    type.value
  );

  return response.data;
};

type UpdateFn = (callback: () => void) => void;
type AbortFn = () => void;

const filterFn = (val: string, update: UpdateFn, abort: AbortFn) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    employees.main = employees.dump.filter(
      (v: Employee) =>
        v.wname.toLocaleLowerCase().indexOf(needle) > -1 ||
        v.EmpID.toString().toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(async () => {
  employees.main = employees.dump = await getDetails();
});
</script>
<template>
  <q-select
    use-input
    outlined
    v-bind:class="css"
    :options="employees.main"
    hide-selected
    fill-input
    :label="label"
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
