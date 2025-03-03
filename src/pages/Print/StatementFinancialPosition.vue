<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import StatementFinancialPositionTable from './components/StatementFinancialPositionTable.vue';
import BranchAndCutoff from 'src/components/BranchAndCutoff.vue';
import ChoicesDialog from './components/ChoicesDialog.vue';
import { useQuasar } from 'quasar';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { onMounted, reactive, ref } from 'vue';
import { useSFPStore } from 'src/stores/print-store/sfp-store';
import { FinancialPosition } from './constants/interface';

const $q = useQuasar();
const authStore = useAuthStore();
const sfpStore = useSFPStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const isExtract = ref(false);
const showTable = ref(false);
const sfpTable = ref<FinancialPosition[]>([]);

const dialog = reactive({
  show: false,
  choice: '',
  brcode: '',
  action: {},
});

const formdata = reactive({
  choice: 0,
  dvno: '',
  brcode: '',
  company: '',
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
  model: formdata,
});

const handleFetching = async () => {
  const response = await sfpStore.extractStatementOfFinancialPosition(
    formdata?.brcode.trim(),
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
  let company_brcode = ['006', '007', '008', '012'];

  // CHECK FIELDS IF EMPTY
  if (!formdata.brcode) {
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
    dialog.brcode = formdata.brcode.trim();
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
      url = `/financial-position/liabilities/balsheet_liabities_print1/${formdata.brcode.trim()}/${
        formdata.dateFrom
      }`;
      break;
    case '2':
      pdf_name = `BALANCE_SHEET_LE1_${formdata.dateFrom}`;
      url = `/financial-position/liabilities/balsheet_liabities_print2/${formdata.brcode.trim()}/${
        formdata.dateFrom
      }`;
      break;
    case '3':
      pdf_name = `BALANCE_SHEET_LE1_${formdata.dateFrom}`;
      url = `/financial-position/liabilities/balsheet_liabities_print3/${formdata.brcode.trim()}/${
        formdata.dateFrom
      }`;
      break;
    default:
      pdf_name = `BALANCE_SHEET_(LIABILITIES_AND_EQUITY)_${formdata.dateFrom}`;
      url = `/financial-position/liabilities/balsheet_liabities_print/${formdata.brcode.trim()}/${
        formdata.dateFrom
      }`;
      break;
  }

  try {
    const response = await sfpStore.printLialibitiesFinancialPosition(url);
    const { responseURL: formurl } = response.request;

    window.open(
      formurl,
      pdf_name,
      'width=1250,height=500,top=100,left=150,status=1,toolbar=1,menubar=1'
    );

    await sfpStore.printAssetFinancialPosition(
      formdata?.brcode,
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
      url = `/financial-position/scheduled/balsheet_scheduled1/${formdata.brcode.trim()}/${
        formdata.dateFrom
      }/${acctcode}`;
      break;

    case '2':
      url = `/financial-position/scheduled/balsheet_scheduled2/${formdata.brcode.trim()}/${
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
      url = `/financial-position/scheduled/balsheet_scheduled/${formdata.brcode.trim()}/${
        formdata.dateFrom
      }/${acctcode}`;
      break;
  }

  try {
    const response = await sfpStore.printBalSheetScheduled(url);
    const { responseURL: formurl } = response.request;

    window.open(
      formurl,
      pdf_name,
      'width=1250,height=500,top=100,left=150,status=1,toolbar=1,menubar=1'
    );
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

  $q.dialog({
    title: choice == 1 ? 'ADD RECORD' : 'DELETE RECORD',
    message: 'Enter dv number: ',
    prompt: {
      model: formdata.dvno,
      type: 'text',
    },
    cancel: true,
    persistent: true,
  }).onOk(async (dvnumber) => {
    formdata.dvno = dvnumber;
    const response = await sfpStore.modifyRecord(formdata);

    const { status, message } = response;

    if (status == 201) {
      print();
    } else {
      $q.notify({
        message: message,
        type: 'negative',
      });
    }
  });
};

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
</script>

<template>
  <PageWrapper>
    <PageTittle />

    <CardContainer>
      <div class="row q-gutter-sm">
        <BranchAndCutoff
          :data="formdata"
          :branchLoading="branchLoading"
          :optionBranch="optionBranch"
        />
        <q-btn
          class="col q-ma-sm"
          label="PRINT"
          color="green"
          icon="print"
          @click="handleprint"
          :loading="isExtract"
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
