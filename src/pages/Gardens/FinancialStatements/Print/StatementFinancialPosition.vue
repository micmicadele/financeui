<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import StatementFinancialPositionTable from './components/StatementFinancialPositionTable.vue';
import BranchAndCutoff from 'src/components/BranchAndCutoff.vue';
import ChoicesDialog from './components/ChoicesDialog.vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { useQuasar, SessionStorage } from 'quasar';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { onMounted, reactive, ref, watch } from 'vue';
import { useNotify } from 'src/hooks/useNotify';
import { useSFPStore } from 'src/stores/gardens/FinancialStatement/print-store/sfp-store';
import { FinancialPosition } from './constants/interface';
import { printPopUp } from 'src/hooks/usePopUp';
import { months } from 'src/hooks/options';

const $q = useQuasar();
const { pageLoading, warning } = useNotify();
const authStore = useAuthStore();
const sfpStore = useSFPStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const sfpTable = ref<FinancialPosition[]>([]);
const company = String(SessionStorage.getItem('company')) || null;
const loading = ref(false);
const showTable = ref(false);

const dialog = reactive({
  show: false,
  choice: '',
  branch_code: '',
  action: {},
});

const formdata = reactive({
  choice: 0,
  dvno: '',
  branch_code: '',
  company: '',
  dateFrom: '',
  month: '',
  year: new Date().getFullYear(),
});

const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'branch_location',
  optionValue: 'branch_code',
  key: 'branch_code',
  model: formdata,
});

const optionMonths = reactive({
  label: 'Month',
  options: months,
  optionClone: months,
  optionLabel: 'month',
  optionValue: 'date',
  key: 'month',
  model: formdata,
});

watch(
  () => [formdata.month, formdata.year],
  () => {
    if (formdata.month && formdata.year) {
      formdata.dateFrom = `${formdata.year}-${formdata.month}-01`;
    }
  }
);

const getBranchAccess = async () => {
  const response = await authStore.getBranchAccess(
    currentUser.user.EmpId,
    company
  );
  optionBranch.options = optionBranch.optionClone = response;
  loading.value = false;
  return;
};

onMounted(async () => {
  await getBranchAccess();
});

watch(
  () => loading.value,
  (newValue) => {
    pageLoading(newValue);
  }
);

const handleFetching = async () => {
  const branchCode = formdata?.branch_code.trim();
  const cutoffDate = formdata?.dateFrom;
  const response = await sfpStore.extractStatementOfFinancialPosition(
    branchCode,
    cutoffDate
  );
  const { message = '', list = [] } = response ?? {};
  if (list.length > 0) {
    sfpTable.value = list.map((data: FinancialPosition) => {
      return {
        acctcode: data?.acctcode,
        acctname: data?.acctname,
        sched: data?.sched,
      };
    });

    try {
      const response = await sfpStore.printAssetFinancialPosition(
        branchCode,
        cutoffDate
      );

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const formurl = URL.createObjectURL(blob);

      const win = printPopUp(
        `financial_position_asset_${branchCode}_${cutoffDate}`,
        formurl
      );

      if (win) {
        win.focus();
      } else {
        warning(
          'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
        );
      }

      setTimeout(() => {
        URL.revokeObjectURL(formurl);
      }, 1000);
    } catch (e: unknown) {
      const message =
        e instanceof Error && 'response' in e
          ? (e as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : undefined;
      $q.notify({
        message: message ?? 'Printing asset has failed.',
        type: 'negative',
      });
    }
  } else {
    sfpTable.value = [];
    $q.notify({
      message: message,
      type: 'negative',
    });
  }

  showTable.value = true;
};

const handleprint = async () => {
  dialog.choice = '';

  // CHECK FIELDS IF EMPTY
  if (!formdata.branch_code) {
    $q.notify({
      message: 'Please select branch!',
      type: 'negative',
    });
    loading.value = false;
    return;
  }
  if (!formdata.dateFrom) {
    $q.notify({
      message: 'Please select date!',
      type: 'negative',
    });
    loading.value = false;
    return;
  }

  if (company == 'CREMATORY') {
    $q.notify({
      message: 'CREMATORY IS NOT YET UP!',
      type: 'negative',
    });
    loading.value = false;
    return;
  } else if (company == 'MORTUARY') {
    $q.notify({
      message: 'MORTUARY IS NOT YET UP!',
      type: 'negative',
    });
    loading.value = false;
    return;
  }

  const [y, m] = formdata.dateFrom.split('-').map(Number);
  if (m === 12 && y >= 2017) {
    dialog.show = true;
    dialog.branch_code = formdata.branch_code.trim();
    dialog.action = printing;
  } else {
    printing();
  }
};

const printing = async () => {
  loading.value = true;

  let pdf_name = '';
  let url = '';

  switch (dialog.choice) {
    case '1':
      pdf_name = `BALANCE_SHEET_BEFORE_CLOSING_${formdata.dateFrom}`;
      url = `/financial-position/liabilities/balsheet_liabities_print1/${formdata.branch_code.trim()}/${
        formdata.dateFrom
      }`;
      break;
    case '2':
      pdf_name = `BALANCE_SHEET_AFTER_CLOSING_${formdata.dateFrom}`;
      url = `/financial-position/liabilities/balsheet_liabities_print2/${formdata.branch_code.trim()}/${
        formdata.dateFrom
      }`;
      break;
    case '3':
      pdf_name = `BALANCE_SHEET_CONSOLIDATED_${formdata.dateFrom}`;
      url = `/financial-position/liabilities/balsheet_liabities_print3/${formdata.branch_code.trim()}/${
        formdata.dateFrom
      }`;
      break;
    default:
      pdf_name = `BALANCE_SHEET_(LIABILITIES_AND_EQUITY)_${formdata.dateFrom}`;
      url = `/financial-position/liabilities/balsheet_liabities_print/${formdata.branch_code.trim()}/${
        formdata.dateFrom
      }`;
      break;
  }

  try {
    const response = await sfpStore.printLialibitiesFinancialPosition(url);

    const blob = new Blob([response.data], { type: 'application/pdf' });
    const formurl = URL.createObjectURL(blob);

    const win = printPopUp(pdf_name, formurl);

    if (win) {
      win.focus();
    } else {
      warning(
        'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
      );
    }

    setTimeout(() => {
      URL.revokeObjectURL(formurl);
    }, 1000);
  } catch (e: unknown) {
    const message =
      e instanceof Error && 'response' in e
        ? (e as { response?: { data?: { message?: string } } }).response?.data
            ?.message
        : undefined;
    $q.notify({
      message: message ?? 'Printing has failed.',
      type: 'negative',
    });
  }

  handleFetching();
  loading.value = false;
};

const printSched = async (acctcode: string) => {
  loading.value = true;

  let url = '';
  let pdf_name = 'SCHEDULE_' + acctcode;

  switch (dialog.choice) {
    case '1':
      url = `/financial-position/scheduled/balsheet_scheduled1/${formdata.branch_code.trim()}/${
        formdata.dateFrom
      }/${acctcode}`;
      break;

    case '2':
      url = `/financial-position/scheduled/balsheet_scheduled2/${formdata.branch_code.trim()}/${
        formdata.dateFrom
      }/${acctcode}`;
      break;
    case '3':
      $q.notify({
        message: 'BALANCE SHEET SHCEDULRED IS NOT YET UP!',
        type: 'negative',
      });

      loading.value = false;
      return;
    default:
      url = `/financial-position/scheduled/balsheet_scheduled/${formdata.branch_code.trim()}/${
        formdata.dateFrom
      }/${acctcode}`;
      break;
  }

  try {
    const response = await sfpStore.printBalSheetScheduled(url);

    const blob = new Blob([response.data], { type: 'application/pdf' });
    const formurl = URL.createObjectURL(blob);

    const win = printPopUp(pdf_name, formurl);

    if (win) {
      win.focus();
    } else {
      warning(
        'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
      );
    }

    setTimeout(() => {
      URL.revokeObjectURL(formurl);
    }, 1000);
  } catch (e: unknown) {
    const message =
      e instanceof Error && 'response' in e
        ? (e as { response?: { data?: { message?: string } } }).response?.data
            ?.message
        : undefined;
    $q.notify({
      message: message ?? 'Printing has failed.',
      type: 'negative',
    });
  }

  loading.value = false;
};

const showModify = (choice: number) => {
  if (!formdata.branch_code || !formdata.dateFrom) {
    $q.notify({
      message: 'Please select branch and date first!',
      type: 'negative',
    });
    return;
  }

  $q.dialog({
    title: choice === 1 ? 'Add VP Schedule' : 'Delete VP Schedule',
    message: 'Enter DV Number:',
    prompt: { model: '', type: 'text' },
    ok: { label: 'Submit', color: 'primary' },
    cancel: { label: 'Cancel', color: 'negative' },
  }).onOk(async (dvno: string) => {
    loading.value = true;
    const result = await sfpStore.modifyRecord({
      brcode: formdata.branch_code.trim(),
      dateFrom: formdata.dateFrom,
      dvno: dvno.trim(),
      choice,
    });
    if (result && !Array.isArray(result)) {
      $q.notify({ message: result.message ?? 'Done.', type: 'positive' });
      await handleFetching();
    } else {
      $q.notify({ message: 'Operation failed.', type: 'negative' });
    }
    loading.value = false;
  });
};

const confirmAction = (type: string) => {
  $q.dialog({
    title: 'Print',
    message: 'Are you sure you want to print this?',
    persistent: true,
    ok: {
      label: 'Yes',
      color: 'primary',
    },
    cancel: {
      label: 'No',
      color: 'negative',
    },
  }).onOk(() => {
    if (type == 'print') {
      handleprint();
    }
  });
};
</script>

<template>
  <PageWrapper>
    <PageTitle />

    <CardContainer>
      <div class="row">
        <BranchAndCutoff
          :data="formdata"
          :branchLoading="loading"
          :optionBranch="optionBranch"
          :optionMonths="optionMonths"
        />
      </div>
      <div align="right" class="q-gutter-md">
        <q-btn
          class="col q-ma-sm"
          label="PRINT"
          color="cyan-7"
          icon="print"
          :disable="loading"
          @click="confirmAction('print')"
        >
          <q-tooltip> PRINT ALL </q-tooltip>
        </q-btn>
      </div>
    </CardContainer>

    <StatementFinancialPositionTable
      v-show="showTable"
      :data="sfpTable"
      @print="printSched"
      @printall="handleprint"
      @show="showModify"
    />
  </PageWrapper>

  <ChoicesDialog :dialog="dialog" />
</template>
