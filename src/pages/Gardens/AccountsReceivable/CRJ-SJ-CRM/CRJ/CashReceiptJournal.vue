<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useCRJStore } from 'src/stores/gardens/AccountsReceivable/CRJ/crj-store';
import { SessionStorage, useQuasar } from 'quasar';
import DateRangeAndBranch from 'src/components/AccountsReceivable/DateRangeAndBranch.vue';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';
import PrintoutStatus from 'src/components/Dialogs/PrintoutStatus.vue';

const crjStore = useCRJStore();
const { warning, danger, pageLoading, success } = useNotify();
const authStore = useAuthStore();
const $q = useQuasar();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const company = SessionStorage.getItem('company');

const crjData = reactive({
  branch_code: '',
  dateFrom: '',
  dateTo: '',
  contract_no: '',
});

const loading = ref<boolean>(true);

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
  model: crjData,
});

const printStatusDialog = reactive({
  show: false,
  title: 'Status of Print-outs',
  icon: 'print',
  data: [] as { printout: string; status: number }[],
});

const extractCRJ = async () => {
  const formData = {
    brcode: crjData.branch_code.trim(),
    dateFrom: crjData.dateFrom.replace(/\//g, '-'),
    dateTo: crjData.dateTo.replace(/\//g, '-'),
  };

  try {
    await crjStore.extractCRJ(formData);
    success('Extract Successful');
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }

  loading.value = false;

  return;
};

const postCRJ = async () => {
  const dateFrom = new Date(crjData.dateFrom);
  const month = String(dateFrom.getMonth() + 1).padStart(2, '0');
  const year = dateFrom.getFullYear();

  const formData = {
    EmpId: currentUser.user.EmpId,
    brcode: crjData.branch_code.trim(),
    month: month,
    year: year,
  };

  try {
    await crjStore.postCRJ(formData);
    success('Post Successful');
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }

  loading.value = false;

  return;
};

const unpostCRJ = async () => {
  const dateFrom = new Date(crjData.dateFrom);
  const month = String(dateFrom.getMonth() + 1).padStart(2, '0');
  const year = dateFrom.getFullYear();

  const formData = {
    EmpId: currentUser.user.EmpId,
    brcode: crjData.branch_code.trim(),
    month: month,
    year: year,
  };

  try {
    await crjStore.unpostCRJ(formData);
    success('Unpost Successful');
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }

  loading.value = false;

  return;
};

const printCRJ = async () => {
  const formData = {
    company: company,
    brcode: crjData.branch_code.trim(),
    dateFrom: crjData.dateFrom.replace(/\//g, '-'),
    dateTo: crjData.dateTo.replace(/\//g, '-'),
  };

  try {
    const response = await crjStore.printCRJ(formData);

    response.forEach((element) => {
      let statusOfPrint = 1;
      printStatusDialog.data = [];

      try {
        const win = printPopUp('', element.path);

        if (win) {
          win.focus();
        } else {
          statusOfPrint = 2;
          warning(
            'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
          );
        }
      } catch {
        statusOfPrint = 0;
      }
      //
      printStatusDialog.data.push({
        printout: element?.name,
        status: statusOfPrint,
      });
    });

    printStatusDialog.show = true;
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }

  loading.value = false;

  return;
};

const validateForm = () => {
  let status = false;

  if (
    crjData.branch_code == '' ||
    crjData.dateFrom == '' ||
    crjData.dateTo == ''
  ) {
    status = true;
    warning('Please complete all fields.');
  }

  if (crjData.dateFrom > crjData.dateTo) {
    status = true;
    warning('Please input proper date');
  }

  return status;
};

const confirmAction = (action_type: string) => {
  let title = '';
  let message = '';
  let action: () => Promise<void>;

  switch (action_type) {
    case 'EXTRACT':
      title = 'Extract Confirmation';
      message = 'Are you sure you want to extract?';
      action = extractCRJ;
      break;
    case 'PRINT':
      title = 'Print Confirmation';
      message = 'Are you sure you want to print?';
      action = printCRJ;
      break;
    case 'POST':
      title = 'Post Confirmation';
      message = 'Are you sure you want to post?';
      action = postCRJ;
      break;
    case 'UNPOST':
      title = 'Unpost Confirmation';
      message = 'Are you sure you want to unpost?';
      action = unpostCRJ;
      break;
    default:
      danger('Unknown action type');
      return;
  }

  $q.dialog({
    title: title || 'Confirm',
    message: message || 'Would you like to proceed?',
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
      let is_not_valid = validateForm();

      if (is_not_valid) {
        return;
      }

      loading.value = true;
      action();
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
          :data="crjData"
          :branchLoading="loading"
          :optionBranch="optionBranch"
        />

        <div class="col-12 q-px-sm" align="right">
          <q-btn-group push>
            <q-btn
              push
              label="EXTRACT"
              color="white-7"
              class="text-black"
              icon="eject"
              @click="confirmAction('EXTRACT')"
            />
            <q-btn
              push
              label="PRINT"
              color="cyan-7"
              icon="print"
              @click="confirmAction('PRINT')"
            />
            <q-btn
              push
              label="POST"
              color="green-7"
              icon="send"
              @click="confirmAction('POST')"
            />
            <q-btn
              push
              label="UNPOST"
              color="red-7"
              icon="history"
              @click="confirmAction('UNPOST')"
            />
          </q-btn-group>
        </div>
      </div>
    </CardContainer>

    <PrintoutStatus :dialog="printStatusDialog" />
  </PageWrapper>
</template>
