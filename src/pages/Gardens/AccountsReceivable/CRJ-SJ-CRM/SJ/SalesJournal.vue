<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useNotify } from 'src/hooks/useNotify';
import { SessionStorage, useQuasar } from 'quasar';
import DateRangeAndBranch from 'src/components/AccountsReceivable/DateRangeAndBranch.vue';
import { useSJStore } from 'src/stores/gardens/FinancialStatement/print-store/sj-store';
import { printPopUp } from 'src/hooks/usePopUp';
import PrintoutStatus from 'src/components/Dialogs/PrintoutStatus.vue';

const { danger, warning, pageLoading } = useNotify();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const company = SessionStorage.getItem('company');
const loading = ref<boolean>(true);
const sjStore = useSJStore();
const $q = useQuasar();

const sjData = reactive({
  branch_code: '',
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

const printStatusDialog = reactive({
  show: false,
  title: 'Status of Print-outs',
  icon: 'print',
  data: [] as { printout: string; status: number }[],
});

const print = async () => {
  loading.value = true;

  const baseFormData = {
    date_from: sjData.dateFrom,
    date_to: sjData.dateTo,
    branch_code: sjData.branch_code,
    userid: sjData.empID,
  };

  const printJobs = [
    { type: 'sjprint', name: 'SJ' },
    { type: 'first', name: 'SJ-DBC' },
    { type: 'second', name: 'SJ-EXPANSION' },
    ...(sjData.branch_code === '004' ||
    sjData.branch_code === '002' ||
    sjData.branch_code === '011'
      ? [
          { type: 'thirdC', name: 'Original Lots (Child)' },
          { type: 'epiM', name: 'EPI Mother' },
        ]
      : [{ type: 'thirdM', name: 'Original Lots (Mother)' }]),
    { type: 'expansion', name: 'SJ-EXPANSION' },
    { type: 'epiC', name: 'EPI Child' },
  ];

  try {
    const fetchPromises = printJobs.map((job) =>
      sjStore.printSJ({ ...baseFormData, type: job.type })
    );
    const results = await Promise.allSettled(fetchPromises);
    let anyWindowOpened = false;

    results.forEach((result, index) => {
      let statusOfPrint = 1;
      if (result.status === 'fulfilled') {
        const blob = result.value.data;
        const url = window.URL.createObjectURL(blob);
        const win = printPopUp(printJobs[index].name, url);

        if (win) {
          win.focus();

          anyWindowOpened = true;
        } else {
          statusOfPrint = 2;
          warning(
            'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
          );
        }
      } else {
        statusOfPrint = 0;
        console.error(`Error in fetch ${index + 1}:`, result.reason);
      }

      printStatusDialog.data.push({
        printout: printJobs[index].name,
        status: statusOfPrint,
      });
    });

    if (!anyWindowOpened) {
      danger('No data found to print.');
    }
  } catch (error) {
    console.error('Unexpected error:', error);
    danger('Something went wrong while printing.');
  }

  printStatusDialog.show = true;
  loading.value = false;
};

const validate = () => {
  let status = false;

  if (
    sjData.branch_code == '' ||
    sjData.dateFrom == '' ||
    sjData.dateTo == ''
  ) {
    status = true;
    danger('Please complete all fields.');
  }

  if (sjData.dateFrom > sjData.dateTo) {
    status = true;
    danger('Please input proper date');
  }

  return status;
};

const confirmAction = () => {
  $q.dialog({
    title: 'Print this period?',
    message: 'Would you like to proceed?',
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
      let is_not_valid = validate();

      if (is_not_valid) {
        return;
      }

      loading.value = true;
      print();
    })
    .onCancel(() => {
      console.log('cancelled');
    });
};
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <DateRangeAndBranch
          :data="sjData"
          :branchLoading="loading"
          :optionBranch="optionBranch"
        />
      </div>
      <div class="q-px-sm" align="right">
        <q-btn-group push>
          <q-btn
            push
            label="PRINT"
            color="cyan-7"
            icon="print"
            @click="confirmAction"
          />
        </q-btn-group>
      </div>
    </CardContainer>

    <PrintoutStatus :dialog="printStatusDialog" />
  </PageWrapper>
</template>
