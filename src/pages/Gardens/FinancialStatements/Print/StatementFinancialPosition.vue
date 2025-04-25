<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import StatementFinancialPositionTable from './components/StatementFinancialPositionTable.vue';
import BranchAndCutoff from 'src/components/BranchAndCutoff.vue';
import ChoicesDialog from './components/ChoicesDialog.vue';
import { useQuasar, SessionStorage } from 'quasar';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { onMounted, reactive, ref, watch } from 'vue';
import { useNotify } from 'src/hooks/useNotify';
import { useSFPStore } from 'src/stores/gardens/FinancialStatement/print-store/sfp-store';
import { FinancialPosition } from './constants/interface';

const $q = useQuasar();
const { success, danger, pageLoading } = useNotify();
const company = SessionStorage.getItem('company');
const authStore = useAuthStore();
const sfpStore = useSFPStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const loading = ref(false);
const showTable = ref(false);
const sfpTable = ref<FinancialPosition[]>([]);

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
  model: formdata,
});

const handleFetching = async () => {
  const response = await sfpStore.extractStatementOfFinancialPosition(
    formdata?.branch_code.trim(),
    formdata?.dateFrom
  );
  const { message, list } = response;
  if (list.length > 0) {
    sfpTable.value = list.map((data: FinancialPosition) => {
      return {
        acctcode: data?.acctcode,
        acctname: data?.acctname,
        sched: data?.sched,
      };
    });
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
  let company = '';
  let chkdate = new Date(formdata?.dateFrom);
  let company_branch_code = ['006', '007', '008', '012'];

  // CHECK FIELDS IF EMPTY
  if (!formdata.branch_code) {
    $q.notify({
      message: 'Please select branch!',
      type: 'negative',
    });
    $q.loading.hide();
    return;
  }
  if (!formdata.dateFrom) {
    $q.notify({
      message: 'Please select date!',
      type: 'negative',
    });
    $q.loading.hide();
    return;
  }

  if (company == 'CREMATORY') {
    $q.notify({
      message: 'CREMATORY IS NOT YET UP!',
      type: 'negative',
    });
    $q.loading.hide();
    return;
  } else if (company == 'MORTUARY') {
    $q.notify({
      message: 'MORTUARY IS NOT YET UP!',
      type: 'negative',
    });
    $q.loading.hide();
    return;
  }

  if (chkdate.getMonth() == 11 && chkdate.getFullYear() >= 2017) {
    dialog.show = true;
    dialog.branch_code = formdata.branch_code.trim();
    dialog.action = printing;
  } else {
    printing();
  }
};

const printing = async () => {
  $q.loading.show({ message: 'Fetching data...' });

  let pdf_name = '';
  let url = '';

  switch (dialog.choice) {
    case '1':
      pdf_name = `BALANCE_SHEET_LE1_${formdata.dateFrom}`;
      url = `/financial-position/liabilities/balsheet_liabities_print1/${formdata.branch_code.trim()}/${
        formdata.dateFrom
      }`;
      break;
    case '2':
      pdf_name = `BALANCE_SHEET_LE1_${formdata.dateFrom}`;
      url = `/financial-position/liabilities/balsheet_liabities_print2/${formdata.branch_code.trim()}/${
        formdata.dateFrom
      }`;
      break;
    case '3':
      pdf_name = `BALANCE_SHEET_LE1_${formdata.dateFrom}`;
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
    const { responseURL: formurl } = response.request;

    const win = window.open(
      formurl,
      pdf_name,
      'width=1250,height=500,top=100,left=150,status=1,toolbar=1,menubar=1'
    );

    if (win) {
      win.focus();
    } else {
      $q.notify({
        type: 'negative',
        message: 'Print-out failed to open, Please allow popups.',
      });
    }

    await sfpStore.printAssetFinancialPosition(
      formdata?.branch_code,
      formdata?.dateFrom
    );
  } catch (e: any) {
    $q.notify({
      message: `${e.response.data.message}`,
      type: 'negative',
    });
  }

  handleFetching();
  $q.loading.hide();
};

const printSched = async (acctcode: string) => {
  $q.loading.show({ message: 'Printing data...' });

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
    case '3':
      $q.notify({
        message: 'BALANCE SHEET SHCEDULRED IS NOT YET UP!',
        type: 'negative',
      });
      return;
      break;
    default:
      url = `/financial-position/scheduled/balsheet_scheduled/${formdata.branch_code.trim()}/${
        formdata.dateFrom
      }/${acctcode}`;
      break;
  }

  try {
    const response = await sfpStore.printBalSheetScheduled(url);
    const { responseURL: formurl } = response.request;

    const win = window.open(
      formurl,
      pdf_name,
      'width=1250,height=500,top=100,left=150,status=1,toolbar=1,menubar=1'
    );

    if (win) {
      win.focus();
    } else {
      $q.notify({
        type: 'negative',
        message: 'Print-out failed to open, Please allow popups.',
      });
    }
  } catch (e: any) {
    $q.notify({
      message: `${e.response.data.message}`,
      type: 'negative',
    });
  }

  $q.loading.hide();
};

const showModify = (choice: number) => {
  formdata.choice = choice;
};
</script>

<template>
  <PageWrapper>
    <PageTittle />

    <CardContainer>
      <div class="row">
        <BranchAndCutoff
          :data="formdata"
          :branchLoading="loading"
          :optionBranch="optionBranch"
        />
      </div>
      <div align="right" class="q-gutter-md">
        <q-btn
          class="col q-ma-sm"
          label="PRINT"
          color="cyan-7"
          icon="print"
          @click="handleprint"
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
