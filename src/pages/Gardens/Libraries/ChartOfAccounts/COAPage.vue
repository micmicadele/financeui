<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import { onMounted, reactive, watch } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { ICurrentUser } from 'src/hooks/models';
import { SessionStorage, useQuasar } from 'quasar';
import { useNotify } from 'src/hooks/useNotify';
import { useCOAStore } from 'src/stores/gardens/Libraries/coa-store';
import { useLibraryStore } from 'src/stores/libraries/libraries-store';
import { AxiosResponse } from 'axios';
import { coa_columns } from './constants/columns';
import { redirect } from './constants/route-names';

const $q = useQuasar();
const { success, danger, warning, pageLoading } = useNotify();
const authStore = useAuthStore();
const link = redirect();
const coaStore = useCOAStore();
const libraryStore = useLibraryStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const company = SessionStorage.getItem('company');

interface options {
  company: string;
  mydb: string;
}

const formData = reactive({
  mydb: '',
  UserID: currentUser?.user?.EmpId,
});

const utilities = reactive({
  loading: false,
  filter: '',
  rows: [],
  companies: {
    main: [] as options[],
    dump: [] as options[],
  },
});

//
const getUtilities = async () => {
  const response: AxiosResponse<options[]> = await libraryStore.fetchAll(
    'companies'
  );

  const data = (response?.data ?? []) as options[];
  console.log(data);
  utilities.companies.main = data;
  utilities.companies.dump = data;
};

//get data
const getDetails = async () => {
  if (formData.mydb == '') {
    return;
  }

  const response = await coaStore.extractCOAList(formData);

  utilities.rows = response;
};

const printCoaList = async () => {
  if (formData.mydb == '') {
    return;
  }

  pageLoading(true);
  try {
    const response = await coaStore.printCOAList({
      company: formData.mydb,
      UserID: formData.UserID,
    });

    const blob = response.data;
    const url = window.URL.createObjectURL(blob);
    const win = window.open(
      url,
      'coa_list_' + formData.mydb,
      'width=1250,height=500,top=100,left=150,status=1,toolbar=1,menubar=1'
    );

    if (win) {
      win.focus();
    } else {
      warning(
        'Printing has failed, Please check your pop-up blocker settings.'
      );
    }
  } catch (e) {
    warning('Printing has failed.');
  }

  pageLoading(false);
};

watch(
  () => formData.mydb,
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
      :columns="coa_columns"
      :filter="utilities.filter"
      row-key="accountcode"
      :rows-per-page-options="[30, 50, 100, 150, 200, utilities.rows?.length]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          icon="add"
          class="col-xs-12 col-md-1"
          label="New"
          color="green-7"
          @click="link.new_page"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New
          </q-tooltip>
        </q-btn>

        <q-space />
        <q-select
          use-input
          outlined
          dense
          class="col-xs-12 col-md-2"
          :options="utilities.companies.main"
          hide-selected
          fill-input
          label="Company"
          v-model="formData.mydb"
          option-label="company"
          option-value="company"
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
        <q-btn
          v-if="formData.mydb"
          icon="print"
          class="col-xs-12 col-md-1 q-mr-sm"
          label="Print"
          color="green-7"
          @click="printCoaList()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Print
          </q-tooltip>
        </q-btn>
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
    </q-table>
  </PageWrapper>
</template>
