<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardCntainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { useQuasar } from 'quasar';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useNotify } from 'src/hooks/useNotify';
import { SessionStorage, useQuasar } from 'quasar';
import DateRangeAndBranch from 'src/components/AccountsReceivable/DateRangeAndBranch.vue';
import { useSJStore } from 'src/stores/gardens/FinancialStatement/print-store/sj-store';
import { log } from 'console';
const { success, danger, pageLoading } = useNotify();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const company = SessionStorage.getItem('company');
const loading = ref<boolean>(true);
const jsStore = useSJStore();
const $q = useQuasar();
const sjData = reactive({
  brcode: '',
  dateFrom: '',
  dateTo: '',
  contract_no: '',
  empID: currentUser.user.EmpId,
});

const getData = async () => {
  const response = await authStore.getBranchAccess(
    currentUser.user.EmpId,
    company
  );

  optionBranch.options = optionBranch.optionClone = response;

  loading.value = false;
  return;
};

onMounted(async () => {
  await getData();
});

watch(
  () => loading.value,
  (newValue) => {
    pageLoading(newValue);
  }
);

const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'branch_location',
  optionValue: 'branch_code',
  key: 'branch_location',
  model: sjData,
});

const extract = async () => {
  const data_check = [
    { name: 'branch code', value: crjData.brcode },
    { name: 'date from', value: crjData.dateFrom },
    { name: 'date to', value: crjData.dateTo },
  ];

  for (const check of data_check) {
    if (check.value == null || check.value == '') {
      $q.notify({
        message: 'Please provide ' + check.name + '.',
        type: 'negative',
      });

      return;
    }
  }

  const formData = {
    brcode: crjData.brcode.trim(),
    dateFrom: crjData.dateFrom.replace(/\//g, '-'),
    dateTo: crjData.dateTo.replace(/\//g, '-'),
  };

  const response = await crjStore.extractionCRJ(formData);
  rows.value = response;
};
const print = () => {
  console.log('print');
};
const post = () => {
  console.log('post');
};

const unpost = async () => {
  const formData = {
    brcode: crjData.brcode.trim(),
    dateFrom: crjData.dateFrom.replace(/\//g, '-'),
    dateTo: crjData.dateTo.replace(/\//g, '-'),
  };

  try {
    await crjStore.unpostCRJ(formData);
  } catch (e) {
    console.log(e);
  }
};
</script>
<template>
  <PageWrapper>
    <PageTittle />
    <CardCntainer>
      <div class="row">
        <DateRangeAndBranch
          :data="sjData"
          :branchLoading="loading"
          :optionBranch="optionBranch"
        />

        <div class="col-12 q-px-sm" align="right">
          <q-btn-group push>
            <q-btn
              push
              label="PRINT"
              color="cyan-7"
              icon="print"
              @click="print"
            />
          </q-btn-group>
          <div class="col-xs-12 col-md-12 q-pa-sm">
            <span class="text-negative text-caption">
              Note: Please check extracted report before posting this sales
              journal transactions!</span
            >
          </div>
        </div>
      </div>
    </CardCntainer>

    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="crj_columns"
      row-key="uid"
      :filter="filter"
      :loading="isExtract"
      :rows-per-page-options="[5, 10]"
      no-data-label="No Records Available."
      v-if="rows.length > 0"
    >
      <template v-slot:top>
        <q-space />
        <q-input dense debounce="300" v-model="filter" placeholder="Search">
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <!-- <template v-slot:body-cell-action="props">
          <q-td>
            <q-btn
              dense
              round
              flat
              icon="print"
              align="right"
              @click="print(props.row)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                Print
              </q-tooltip>
            </q-btn>
          </q-td>
        </template> -->
    </q-table>
  </PageWrapper>
</template>
