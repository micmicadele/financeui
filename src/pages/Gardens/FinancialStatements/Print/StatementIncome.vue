<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import StatementIncomeTable from './components/StatementIncomeTable.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useSOIStore } from 'src/stores/gardens/FinancialStatement/print-store/soi-store';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { useQuasar, SessionStorage } from 'quasar';
import BranchAndCutoff from 'src/components/BranchAndCutoff.vue';
import { Schedule, StatementIncomeForm } from './constants/interface';
import { useNotify } from 'src/hooks/useNotify';

const $q = useQuasar();
const authStore = useAuthStore();
const soiStore = useSOIStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const showTable = ref(false);
const soiTable = ref<Schedule[]>([]);
const loading = ref(true);
const company = SessionStorage.getItem('company');
const { pageLoading } = useNotify();
const income = reactive({
  branch_code: '',
  dateFrom: '',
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
  key: 'branch_code',
  model: income,
});

const printSched = async (acctcode: string) => {
  loading.value = true;
  await soiStore.printSchedStatementIncome(
    acctcode,
    income.branch_code.trim(),
    income.dateFrom
  );
  loading.value = false;
};

const print = async () => {
  loading.value = true;
  const result = await soiStore.extractStatementOfIncome(
    income.branch_code.trim(),
    income.dateFrom
  );

  const { message, list, status } = result;

  if (status == 201) {
    const { disarrayA, disarrayB, disarrayC, disarrayD, disarrayE } = list;

    const arr: Schedule[] = [
      ...disarrayA,
      ...disarrayB,
      ...disarrayC,
      ...disarrayD,
      ...disarrayE,
    ];

    const data: StatementIncomeForm = {
      disarrayA: disarrayA ?? [],
      disarrayB: disarrayB ?? [],
      disarrayC: disarrayC ?? [],
      disarrayD: disarrayD ?? [],
      disarrayE: disarrayE ?? [],
    };

    await soiStore.printAllStatementOfIncome(
      data,
      income.branch_code.trim(),
      income.dateFrom
    );

    soiTable.value = arr;
    showTable.value = true;
  } else {
    $q.notify({
      message: message,
      type: 'negative',
    });
    showTable.value = false;
  }
  loading.value = false;
};

const confirmAction = (type: string) => {
  const confirm = $q.dialog({
    title: 'Confirmation',
    message: `Are you sure you want to print ${
      type == 'all' ? 'all' : 'this schedule'
    }?`,
    persistent: true,
  });

  return confirm
    .onOk(() => {
      print();
    })
    .onCancel(() => {
      console.log('Action cancelled');
    });
};
</script>

<template>
  <PageWrapper>
    <PageTittle />
    <CardContainer>
      <div class="row">
        <BranchAndCutoff
          :data="income"
          :branchLoading="loading"
          :optionBranch="optionBranch"
        />
      </div>
      <div align="right" class="q-gutter-md">
        <q-btn
          color="cyan-7"
          class="q-ma-sm"
          label="PRINT"
          icon="print"
          @click="confirmAction('all')"
        >
          <q-tooltip> PRINT ALL </q-tooltip>
        </q-btn>
      </div>
    </CardContainer>
    <CardContainer v-show="showTable">
      <StatementIncomeTable
        :data="soiTable"
        @print="printSched"
        @printall="print"
      />
    </CardContainer>
  </PageWrapper>
</template>
