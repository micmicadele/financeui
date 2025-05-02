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
const jsStore = useSJStore();
const $q = useQuasar();

const sjData = reactive({
  brcode: '',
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

  const formData = {
    date_from: sjData.dateFrom,
    date_to: sjData.dateTo,
    brcode: sjData.brcode,
    empid: sjData.empID,
  };

  const fetchPromises = [];
  try {
    // SJ print1
    fetchPromises.push(jsStore.printSJ(formData));
    // SJ diff book code - SJ 2
    fetchPromises.push(jsStore.printDBC(formData));
    // SJ 3 SJ EXPANSION
    fetchPromises.push(jsStore.printEXP(formData));

    if (
      sjData.brcode == '004' ||
      sjData.brcode == '002' ||
      sjData.brcode == '011'
    ) {
      // SJ Original lots child
      fetchPromises.push(jsStore.printOLC(formData));
      // SJ EPI mother
      fetchPromises.push(jsStore.printEPIM(formData));
    } else {
      // SJ Original lots mother
      fetchPromises.push(jsStore.printOLM(formData));
    }

    // SJ Expansion
    fetchPromises.push(jsStore.printEXPN(formData));
    // SJ EPI child
    fetchPromises.push(jsStore.printEPIC(formData));

    const results = await Promise.allSettled(fetchPromises);

    let anyWindowOpened = false;

    const windowNames = [
      'SJ',
      'SJ-DBC',
      'SJ-EXPANSION',
      'Original Lots',
      'EPI',
      'Original Lots',
      'Original Lots',
      '_blank',
    ];

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        const openUrl = result.value.request.responseURL;

        const win = printPopUp(windowNames[index], openUrl);

        if (win) {
          win.focus();

          printStatusDialog.data.push({
            printout: windowNames[index],
            status: 1,
          });
          anyWindowOpened = true;
        } else {
          warning(
            'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
          );
        }
      } else {
        printStatusDialog.data.push({
          printout: windowNames[index],
          status: 0,
        });
        console.error(`Error in fetch ${index + 1}:`, result.reason);
      }
    });

    if (!anyWindowOpened) {
      danger('No data found to print.');
    }
  } catch (error) {
    console.error('Unexpected error:', error);
  }

  // printout
  printStatusDialog.show = true;
  loading.value = false;
  return;
};

const validate = () => {
  let status = false;

  if (sjData.brcode == '' || sjData.dateFrom == '' || sjData.dateTo == '') {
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
