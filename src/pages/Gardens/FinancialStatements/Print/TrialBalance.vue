<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardCntainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive } from 'vue';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { useQuasar, exportFile } from 'quasar';
import DateRangeAndBranch from 'src/components/AccountsReceivable/DateRangeAndBranch.vue';
import { useTBStore } from 'src/stores/gardens/FinancialStatement/print-store/tb-store';
import { wrapCsvValue } from 'src/hooks/useCsv';
import { tb_columns } from './constants/columns';
import { TrialBalanceTable, TrialBalanceTotal } from './constants/interface';
import TrialBalanceTableDisplay from './components/TrialBalanceTable.vue';

const $q = useQuasar();
const authStore = useAuthStore();
const tbStore = useTBStore();
const tableData = ref<TrialBalanceTable[]>([]);
const tableTotals = ref<TrialBalanceTotal>();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const isExtract = ref(false);
const ugp = reactive({
  brcode: '',
  dateFrom: '',
  dateTo: '',
  eoy: '',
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
  model: ugp,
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

const extract = async () => {
  $q.loading.show({ message: 'Fetching data...' });
  const fromData = {
    datefrom: ugp.dateFrom.trim(),
    dateto: ugp.dateTo.trim(),
    brcode: ugp.brcode.trim(),
    eoy: '',
  };

  const response = await tbStore.extractTrialBalance(fromData);
  const { list, total } = response;
  if (list.length == 0) {
    $q.notify({ message: 'No data found', type: 'negative' });
  }

  tableTotals.value = total;
  tableData.value = list;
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
        $q.notify({
          message: 'Browser denied file download...',
          color: 'negative',
          icon: 'warning',
        });
      }
      // await exportTable(tb_columns, tableData.value, 'trial_balance.csv');
    } catch (e) {
      throw new Error('Parsing failed!');
    }
  } else {
    $q.notify({ message: 'No extracted data yet!', type: 'negative' });
  }
  // $q.loading.hide();
};

const postTB = async (eoy: string, isPost: number) => {
  const formdata = {
    datefrom: ugp.dateFrom.trim(),
    dateto: ugp.dateTo.trim(),
    brcode: ugp.brcode.trim(),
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
        model: ugp.eoy,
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

const print = async () => {
  $q.loading.show({ message: 'Please wait...' });
  if (tableData.value.length > 0) {
    const fromData = {
      datefrom: ugp.dateFrom.trim(),
      dateto: ugp.dateTo.trim(),
      brcode: ugp.brcode.trim(),
      eoy: '',
    };
    const response = await tbStore.printTrialBalance(fromData);

    const { status } = response;

    if (status === 200) {
      const { responseURL: formurl } = response.request;
      if (formurl) {
        window.open(
          formurl,
          '_blank',
          'width=1250,height=500,top=100,left=150'
        );
      }
    } else {
      console.log('error');
    }
  } else {
    $q.notify({ message: 'No extracted data yet!', type: 'negative' });
  }
  $q.loading.hide();
};
</script>

<template>
  <PageWrapper>
    <PageTittle />
    <CardCntainer>
      <div class="row">
        <DateRangeAndBranch
          :data="ugp"
          :branchLoading="branchLoading"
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
            :loading="isExtract"
          >
          </q-btn>
          <q-btn color="cyan-7" icon="print" label="print" @click="print" />
          <q-btn color="primary" icon="description" label="csv" @click="csv" />
          <q-btn
            color="light-green-7"
            icon="verified"
            label="prepost"
            @click="post(0)"
          />
          <q-btn color="blue-7" icon="thumb_up" label="post" @click="post(1)" />
        </q-btn-group>
      </div>
    </CardCntainer>
    <TrialBalanceTableDisplay :data="tableData" :total="tableTotals" />
  </PageWrapper>
</template>
