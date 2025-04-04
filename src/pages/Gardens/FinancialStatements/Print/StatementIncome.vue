<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import StatementIncomeTable from './components/StatementIncomeTable.vue';
import { ref, onMounted, reactive } from 'vue';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useSOIStore } from 'src/stores/gardens/FinancialStatement/print-store/soi-store';
import LoadingComponent from 'src/components/LoadingComponent.vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { useQuasar } from 'quasar';
import BranchAndCutoff from 'src/components/BranchAndCutoff.vue';
import { Schedule, StatementIncomeForm } from './constants/interface';

const $q = useQuasar();
const authStore = useAuthStore();
const soiStore = useSOIStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const isExtract = ref(false);
const showTable = ref(false);
const soiTable = ref<Schedule[]>([]);
const income = reactive({
  brcode: '',
  dateFrom: '',
});

const branch = ref<BranchArray[]>([]);
const branchLoading = ref<boolean>(false);

const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'brloc',
  optionValue: 'brcode',
  key: 'brloc',
  model: income,
});

onMounted(async () => {
  branchLoading.value = true;
  branch.value = branch.value = await authStore.getBranch(
    currentUser.user.brcode,
    currentUser.user.EmpId
  );
  optionBranch.options = branch.value;
  optionBranch.optionClone = branch.value;
  branchLoading.value = false;
});

const printSched = async (acctcode: string) => {
  $q.loading.show({ message: 'Fetching data...' });
  await soiStore.printSchedStatementIncome(
    acctcode,
    income.brcode.trim(),
    income.dateFrom
  );
  $q.loading.hide();
};

const print = async () => {
  isExtract.value = true;
  const result = await soiStore.extractStatementOfIncome(
    income.brcode.trim(),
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
      income.brcode.trim(),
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
  isExtract.value = false;
};
</script>

<template>
  <PageWrapper>
    <PageTittle />
    <CardContainer>
      <div class="row">
        <BranchAndCutoff
          :data="income"
          :branchLoading="branchLoading"
          :optionBranch="optionBranch"
        />
      </div>
      <div align="right" class="q-gutter-md">
        <q-btn
          class="q-ma-sm"
          label="PRINT"
          color="green"
          icon="print"
          @click="print"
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
    <LoadingComponent :isLoading="isExtract" />
  </PageWrapper>
</template>
