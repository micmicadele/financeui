<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { useQuasar, exportFile, SessionStorage } from 'quasar';
import DateRangeAndBranch from 'src/components/AccountsReceivable/DateRangeAndBranch.vue';
import { useTBStore } from 'src/stores/gardens/FinancialStatement/print-store/tb-store';
import { wrapCsvValue } from 'src/hooks/useCsv';
import { tb_columns } from './constants/columns';
import { TrialBalanceTable, TrialBalanceTotal } from './constants/interface';
import TrialBalanceTableDisplay from './components/TrialBalanceTable.vue';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';
import axios from 'axios';

const $q = useQuasar();
type ActionsFunction = () => boolean | string | object | any | undefined;
interface ErrorResponse {
  message: string;
}
const { warning, danger, pageLoading } = useNotify();
const authStore = useAuthStore();
const tbStore = useTBStore();
const tableData = ref<TrialBalanceTable[]>([]);
const tableTotals = ref<TrialBalanceTotal>();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const loading = ref(true);
const company = SessionStorage.getItem('company')?.toString();
const trialBalance = reactive({
  branch_code: '',
  dateFrom: '',
  brcode: '',
  dateTo: '',
  eoy: '',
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
  model: trialBalance,
});

const extract = async () => {
  const { status, message } = validate();
  if (status == 1) return $q.notify({ message: message, type: 'negative' });

  $q.loading.show({ message: 'Fetching data...' });

  const formData = {
    datefrom: trialBalance.dateFrom,
    dateto: trialBalance.dateTo,
    brcode: trialBalance.branch_code,
    eoy: '',
  };
  try {
    const response = await tbStore.extractTrialBalance(formData);
    const { list, total } = response;

    if (list.length == 0) {
      danger('No data found!');
    }

    tableTotals.value = total;
    tableData.value = list;
  } catch (err) {
    $q.loading.hide();
  }
  $q.loading.hide();
};

const csv = async () => {
  // $q.loading.show({ message: 'Please wait...' });
  if (tableData.value.length > 0) {
    try {
      const content =
        [
          'ACCOUNT TITLE',
          'BEGINNING BALANCE',
          '',
          'CRJ',
          ,
          'CRB',
          ,
          'SJ',
          ,
          'VRB',
          ,
          'JV',
          ,
          'ENDING BALANCE\r\n',
        ] +
        [tb_columns.map((col) => wrapCsvValue(col.label))]
          .concat(
            tableData.value.map((row) =>
              tb_columns
                .map((col) =>
                  wrapCsvValue(
                    typeof col.field === 'function'
                      ? col.field(row)
                      : col.field,
                    col.format,
                    row
                  )
                )
                .join(',')
            )
          )
          .join('\r\n');
      const status = exportFile('trial_balance.csv', content, 'text/csv');
      if (status !== true) {
        danger('Browser denied file download...');
      }
      // await exportTable(tb_columns, tableData.value, 'trial_balance.csv');
    } catch (e) {
      throw new Error('Parsing failed!');
    }
  } else {
    danger('No extracted data yet!');
  }
  // $q.loading.hide();
};

const postTB = async (eoy: string, isPost: number) => {
  const formdata = {
    datefrom: trialBalance.dateFrom.trim(),
    dateto: trialBalance.dateTo.trim(),
    brcode: trialBalance.branch_code,
    eoy: eoy,
    trans: isPost,
  };

  try {
    const response = await tbStore.postTrialBalance(formdata);

    const { status } = response;
    const { message } = response.data;

    if (status == 201) {
      $q.notify({
        message: message,
        type: 'positive',
      });
    } else {
      $q.notify({
        message: message,
        type: 'negative',
      });
    }
  } catch (e) {
    $q.notify({ message: 'Error', type: 'negative' });
  }
};

const post = async (isPost: number) => {
  if (tableData.value.length > 0) {
    $q.loading.show({ message: 'Please wait...' });
    $q.dialog({
      title:
        isPost == 1 ? 'Proceed with posting?' : 'Proceed with pre-posting?',
      message:
        'Before proceeding, choose from option:\n1 - Before closing entries\n2 - After closing entries\n3 - Before consolidation (for Baesa & Balagtas only)',
      prompt: {
        model: trialBalance.eoy,
        isValid: (val) => parseInt(val) >= 1 && parseInt(val) <= 3,
        type: 'number',
      },
      cancel: true,
      persistent: true,
    }).onOk(async (eoy) => {
      let choice = 'yes';
      switch (eoy) {
        case 1:
          choice = 'no';
          break;
        case 3:
          choice = 'no1';
          break;
      }
      postTB(choice, isPost);
    });
    $q.loading.hide();
  } else {
    $q.notify({ message: 'No extracted data yet!', type: 'negative' });
  }
};

const validate = () => {
  if (trialBalance.branch_code == '')
    return { status: 1, message: 'No branch is selected!' };
  if (trialBalance.dateFrom == '' || trialBalance.dateTo == '')
    return { status: 1, message: 'No date range is selected!' };
  return { status: 0, message: 'Continue' };
};

const print = async () => {
  const { status, message } = validate();
  if (status == 1) return $q.notify({ message: message, type: 'negative' });

  if (tableData.value.length > 0) {
    $q.loading.show({ message: 'Please wait...' });
    try {
      const fromData = {
        datefrom: trialBalance.dateFrom.trim(),
        dateto: trialBalance.dateTo.trim(),
        brcode: trialBalance.branch_code,
        eoy: '',
      };
      const response = await tbStore.printTrialBalance(fromData);
      const { responseURL: formurl } = response.request;
      if (formurl) {
        const win = printPopUp('trial_balance_print', formurl);

        if (win && typeof win.focus === 'function') {
          win.focus();
        } else {
          warning(
            'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
          );
        }
      }

      $q.loading.hide();
    } catch (error) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        $q.notify({ message: error.response?.data.message, type: 'negative' });
      }
      $q.loading.hide();
    }
  } else {
    $q.notify({ message: 'No extracted data yet!', type: 'negative' });
  }
  $q.loading.hide();
};

const confirmAction = (type: string, action: ActionsFunction) => {
  $q.dialog({
    title: 'Are you sure?',
    message: `Are you sure you want to ${type} this data?`,
    cancel: true,
    persistent: true,
  }).onOk(() => {
    if (type == 'pre-post') {
      post(0);
    } else if (type == 'post') {
      post(1);
    } else if (type == 'print') {
      action();
    }
  });
};
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <DateRangeAndBranch
          :data="trialBalance"
          :branchLoading="loading"
          :optionBranch="optionBranch"
        />
      </div>

      <div class="q-gutter-y-md column items-end col-xs-12 col-md-12 q-px-sm">
        <q-btn-group push>
          <q-btn
            push
            label="EXTRACT"
            color="green"
            icon="system_update_alt"
            @click="extract"
          >
          </q-btn>
          <q-btn
            color="cyan-7"
            icon="print"
            label="print"
            @click="confirmAction('print', print)"
          />
          <!-- <q-btn color="primary" icon="description" label="csv" @click="csv" />
          <q-btn
            color="light-green-7"
            icon="verified"
            label="prepost"
            @click="
              confirmAction('pre-post', () => {
                console.log('pre-post');
              })
            "
          />
          <q-btn
            color="blue-7"
            icon="thumb_up"
            label="post"
            @click="
              confirmAction('post', () => {
                console.log('post');
              })
            "
          /> -->
        </q-btn-group>
      </div>
    </CardContainer>
    <TrialBalanceTableDisplay :data="tableData" :total="tableTotals" />
  </PageWrapper>
</template>
