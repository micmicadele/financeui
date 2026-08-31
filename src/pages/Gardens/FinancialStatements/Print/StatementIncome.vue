<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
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
import { printPopUp } from 'src/hooks/usePopUp';
import { months } from 'src/hooks/options';

const { warning, danger, pageLoading } = useNotify();
const $q = useQuasar();
const authStore = useAuthStore();
const soiStore = useSOIStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const showTable = ref(false);
const soiTable = ref<Schedule[]>([]);
const loading = ref(true);
const company = SessionStorage.getItem('company')?.toString() ?? null;
const income = reactive({
  branch_code: '',
  month: '',
  year: new Date().getFullYear(),
  dateFrom: '',
});

watch(
  () => [income.month, income.year],
  () => {
    if (income.month && income.year) {
      income.dateFrom = `${income.year}-${income.month}-01`;
    }
  }
);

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

  try {
    const response = await soiStore.printSchedStatementIncome(
      acctcode,
      income.branch_code.trim(),
      income.dateFrom
    );

    response.data.forEach((details) => {
      if (!details?.data) {
        return;
      }

      const blob = new Blob([details.data], {
        type: 'application/pdf',
      });

      const formurl = URL.createObjectURL(blob);

      const win = printPopUp(
        `${details.type}_Statement_Income_${income.branch_code.trim()}_${
          income.dateFrom
        }`,
        formurl
      );

      if (win) {
        win.focus();
      }

      setTimeout(() => {
        URL.revokeObjectURL(formurl);
      }, 1000);
    });
  } catch (e) {
    console.error('Print Schedule Error:', e);
  } finally {
    loading.value = false;
  }
};

// const printSched = async (acctcode: string) => {
//   loading.value = true;
//   try {
//     const response = await soiStore.printSchedStatementIncome(
//       acctcode,
//       income.branch_code.trim(),
//       income.dateFrom
//     );

//     response.data.forEach((details) => {
//       printPopUp(details?.type, details?.url);
//     });
//   } catch (e) {
//     console.log(e);
//   }

//   loading.value = false;
// };

const print = async () => {
  loading.value = true;

  try {
    const result = await soiStore.extractStatementOfIncome(
      income.branch_code.trim(),
      income.dateFrom
    );

    const { message, list, status } = result;

    if (status == 201) {
      const {
        disarrayA,
        disarrayB,
        disarrayC,
        disarrayD,
        disarrayE,
        disarrayManagementFee,
      } = list;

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
        disarrayManagementFee: disarrayManagementFee ?? [],
      };

      const response = await soiStore.printAllStatementOfIncome(
        data,
        income.branch_code.trim(),
        income.dateFrom
      );

      const blob = new Blob([response.data], {
        type: 'application/pdf',
      });

      const formurl = URL.createObjectURL(blob);

      const win = printPopUp(
        `Statement_Of_Income_${income.branch_code.trim()}_${income.dateFrom}`,
        formurl
      );

      if (win) {
        win.focus();
      } else {
        warning(
          'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
        );
      }

      soiTable.value = arr;
      showTable.value = true;

      setTimeout(() => {
        URL.revokeObjectURL(formurl);
      }, 1000);
    } else {
      $q.notify({
        message: message,
        type: 'negative',
      });

      showTable.value = false;
    }
  } catch (e) {
    console.error('Print Statement of Income Error:', e);

    $q.notify({
      message: 'Failed to generate Statement of Income.',
      type: 'negative',
    });

    showTable.value = false;
  } finally {
    loading.value = false;
  }
};


const optionMonths = reactive({
  label: 'Month',
  options: months,
  optionClone: months,
  optionLabel: 'month',
  optionValue: 'date',
  key: 'month',
  model: income,
});

// const print = async () => {
//   loading.value = true;
//   const result = await soiStore.extractStatementOfIncome(
//     income.branch_code.trim(),
//     income.dateFrom
//   );

//   const { message, list, status } = result;

//   if (status == 201) {
//     const {
//       disarrayA,
//       disarrayB,
//       disarrayC,
//       disarrayD,
//       disarrayE,
//       disarrayManagementFee,
//     } = list;

//     const arr: Schedule[] = [
//       ...disarrayA,
//       ...disarrayB,
//       ...disarrayC,
//       ...disarrayD,
//       ...disarrayE,
//     ];

//     const data: StatementIncomeForm = {
//       disarrayA: disarrayA ?? [],
//       disarrayB: disarrayB ?? [],
//       disarrayC: disarrayC ?? [],
//       disarrayD: disarrayD ?? [],
//       disarrayE: disarrayE ?? [],
//       disarrayManagementFee: disarrayManagementFee ?? [],
//     };

//     const response = await soiStore.printAllStatementOfIncome(
//       data,
//       income.branch_code.trim(),
//       income.dateFrom
//     );

//     const { responseURL: formurl } = response?.request;

//     const win = printPopUp(
//       `Statement_Of_Income_${income?.branch_code.trim()}_${income?.dateFrom}`,
//       formurl
//     );

//     if (win) {
//       win.focus();
//     } else {
//       warning(
//         'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
//       );
//     }

//     soiTable.value = arr;
//     showTable.value = true;
//   } else {
//     $q.notify({
//       message: message,
//       type: 'negative',
//     });
//     showTable.value = false;
//   }
//   loading.value = false;
// };

const confirmAction = (type: string) => {
  $q.dialog({
    title: 'Print this period?',
    message: `Are you sure you want to print ${
      type == 'all' ? 'all' : 'this schedule'
    }?`,
    persistent: true,
    ok: {
      label: 'Yes',
      color: 'primary',
    },
    cancel: {
      label: 'No',
      color: 'negative',
    },
  })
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
    <PageTitle />
    <CardContainer>
      <div class="row">
        <BranchAndCutoff
          :data="income"
          :branchLoading="loading"
          :optionMonths="optionMonths"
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
