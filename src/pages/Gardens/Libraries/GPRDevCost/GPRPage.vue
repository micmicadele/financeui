<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import { onMounted, reactive, watch } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { ICurrentUser } from 'src/hooks/models';
import { SessionStorage, useQuasar } from 'quasar';
import { useNotify } from 'src/hooks/useNotify';
import { useGPRStore } from 'src/stores/gardens/Libraries/gpr-store';
import { AxiosResponse } from 'axios';
import { gpr_columns } from './constants/columns';

const $q = useQuasar();
const { success, danger, pageLoading } = useNotify();
const authStore = useAuthStore();
const gprStore = useGPRStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const company = SessionStorage.getItem('company');

interface options {
  branch_code: string;
  branch_location: string;
}

const params = reactive({
  branch_code: '',
  UserID: currentUser?.user?.EmpId,
});

const statusMap: object = {
  0: { label: 'No', color: 'red' },
  1: { label: 'Yes', color: 'green' },
};

const utilities = reactive({
  loading: false,
  filter: '',
  rows: [],
  branches: {
    main: [] as options[],
    dump: [] as options[],
  },
});

//
const getUtilities = async () => {
  const response: AxiosResponse<options[]> = await authStore.getBranchAccess(
    currentUser.user.EmpId,
    company
  );

  const data = (response ?? []) as options[];
  console.log(response);
  utilities.branches.main = data;
  utilities.branches.dump = data;
};

const filterFn = (val: string, update) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    utilities.branches.main = utilities.branches.dump.filter(
      (v) => v['branch_location'].toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

//get data
const getDetails = async () => {
  if (params.branch_code == '') {
    return;
  }

  const response = await gprStore.extractGPRDetails(params);

  utilities.rows = response;
};

watch(
  () => params.branch_code,
  async (newVal) => {
    if (!newVal) return;
    await getDetails();
  }
);

onMounted(async () => {
  await getUtilities();
});
</script>
<template>
  <PageWrapper>
    <PageTitle />

    <q-table
      :dense="$q.screen.lt.md"
      :rows="utilities.rows"
      :columns="gpr_columns"
      :filter="utilities.filter"
      row-key="accountcode"
      :rows-per-page-options="[30, 50, 100, 150, 200, utilities.rows?.length]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          v-if="params.branch_code != ''"
          icon="add"
          class="col-xs-12 col-md-1"
          label="New"
          color="green-7"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Add Data
          </q-tooltip>
        </q-btn>

        <q-space />
        <q-select
          use-input
          outlined
          dense
          class="col-xs-12 col-md-2"
          :options="utilities.branches.main"
          hide-selected
          fill-input
          label="Branch"
          @filter="filterFn"
          v-model="params.branch_code"
          option-label="branch_location"
          option-value="branch_code"
          emit-value
          map-options
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-black"> No results </q-item-section>
            </q-item>
          </template>
        </q-select>
        <q-space />
        <q-input
          outlined
          dense
          class="q-mr-sm col-xs-12 col-md-2"
          debounce="300"
          v-model="utilities.filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template v-slot:body-cell-expansion="props">
        <q-td>
          <q-chip
            size="sm"
            rounded
            :color="statusMap[+props.row.expansion]?.color || 'grey'"
            :label="
              statusMap[+props.row.expansion]?.label || +props.row.expansion
            "
            text-color="white"
          />
        </q-td>
      </template>
    </q-table>
  </PageWrapper>
</template>
