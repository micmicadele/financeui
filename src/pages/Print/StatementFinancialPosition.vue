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
});

const formdata = reactive({
  choice: 0,
  dvno: '',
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
  model: formdata,
});

const print = async () => {
  $q.loading.show({ message: 'Fetching data...' });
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
  $q.loading.hide();
};

const printSched = async (acctcode: string) => {
  // DITO API NI KERBS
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
          @click="print"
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
      @printall="print"
      @show="showModify"
    />
  </PageWrapper>

  <ChoicesDialog :dialog="dialog" />
</template>
