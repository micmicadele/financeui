<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import useCRMStore from 'src/stores/gardens/AccountsReceivable/crm-store/crm-store';
import { usePrintStore } from 'src/stores/helpers/print-store';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import ConfirmDialog from 'src/components/ConfirmDialog.vue';
import ModalDialog from 'src/components/ModalDialog.vue';
import { useQuasar, SessionStorage } from 'quasar';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';
import PrintoutStatus from 'src/components/Dialogs/PrintoutStatus.vue';
import DateRangeAndBranch from 'src/components/AccountsReceivable/DateRangeAndBranch.vue';

const crmStore = useCRMStore();
const { success, danger, warning, pageLoading } = useNotify();
const { print: printFunction } = usePrintStore();

const authStore = useAuthStore();
const loading = ref<boolean>(true);
const isExtract = ref(false);
const isPrinting = ref(false);
const disableButton = ref(false);
const company = SessionStorage.getItem('company');
const currentUser = <ICurrentUser>authStore.getSessionStorage();
type ActionsFunction = () => boolean | string | object | any | undefined;
const $q = useQuasar();
const confirmDialogProps = reactive({
  title: '',
  show: false,
  action: null as ActionsFunction | null | any, // Specify the type explicit  ly
  icon: '',
});

const crmData = reactive({
  branch_code: '',
  brcode: '',
  dateFrom: '',
  dateTo: '',
  contract_no: '',
  balanceChecker: true,
  gpuAnalysis: false,
});

const modalDialogProps = reactive({
  title: '',
  show: false,
  model: crmData,
  key: '',
  action: null as ActionsFunction | null | any, // Specify the type explicitly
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
  model: crmData,
});

const validations = () => {
  if (!crmData.branch_code) {
    danger('Please select a branch.');
    return false;
  }
  if (!crmData.dateFrom) {
    danger('Please select a start date.');
    return false;
  }
  if (!crmData.dateTo) {
    danger('Please select an end date.');
    return false;
  }
  return true;
};

const extract = () => {
  if (!validations()) return;

  const handleAction = async () => {
    const fromData = {
      contract_no: crmData.contract_no,
      date_from: crmData.dateFrom,
      date_to: crmData.dateTo,
      branch_code: crmData.brcode,
    };
    // isExtract.value = true;
    disableButton.value = true;
    try {
      const response = await crmStore.extractCRM(fromData);
      console.log(response);

      if (response.status === 200) {
        $q.notify({
          message: `${response.data.message}`,
          type: 'positive',
        });

        await handlePrint();
      }
    } catch (error: any) {
      $q.notify({
        message: `${error.response.data.message}`,
        type: 'negative',
      });
      console.error('Extract failed:', error);
    }

    isExtract.value = false;
    disableButton.value = false;
  };

  console.log('extract');
  confirmDialogProps.show = true;
  confirmDialogProps.title =
    'Are you sure you want to extract the selected data?';
  confirmDialogProps.icon = 'question_mark';
  confirmDialogProps.action = async () => await handleAction();
};

const printStatusDialog = reactive({
  show: false,
  title: 'Status of Print-outs',
  icon: 'print',
  data: [] as { printout: string; status: number }[],
});

const handlePrint = async () => {
  if (!validations()) return;

  try {
    // isPrinting.value = true;
    // disableButton.value = true;

    const formdata = {
      brcode: crmData.branch_code,
      date_from: crmData.dateFrom.replace(/\//g, '-'),
      date_to: crmData.dateTo.replace(/\//g, '-'),
      empid: currentUser.user.EmpId,
      type: '',
    };

    const printRequests = [
      {
        name: 'CRM Lot',
        request: printFunction(formdata, 'crm-print-1'),
      },
      {
        name: 'CRM Summary',
        request: printFunction(formdata, 'crm-print-3'),
      },
      {
        name: 'EPI Report',
        request: printFunction(formdata, 'crm-epi'),
      },
      {
        name: 'CRM Expansion',
        request: printFunction(formdata, 'crm-expn'),
      },
      {
        name: 'CRM Checker',
        request: printFunction(formdata, 'crm-print-4'),
      },
      {
        name: 'CRM Plan',
        request: printFunction(formdata, 'crm-print-2'),
      },
    ];

    const responses = await Promise.allSettled(
      printRequests.map((p) => p.request)
    );

    responses.forEach((response, i) => {
      if (response.status == 'fulfilled') console.log(`Print ${i} success.`);
      else console.log(`Print ${response.reason} success.`);
    });

    // responses.forEach((result, index) => {
    //   let statusOfPrint = 1;
    //   const { name } = printRequests[index]; // Get the corresponding print type name

    //   if (result.status === 'fulfilled') {
    //     const url = result.value.request.responseURL;

    //     if (url) {
    //       const win = printPopUp(`${name}`, url);
    //       if (win) {
    //         win.focus();
    //       } else {
    //         statusOfPrint = 2;
    //         warning(
    //           'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
    //         );
    //       }
    //     } else {
    //       statusOfPrint = 0;
    //     }
    //   } else {
    //     statusOfPrint = 0;
    //     // Get the error message from the API response
    //     const errorMessage =
    //       result.reason?.response?.data?.message || 'Unknown error occurred';
    //     console.error(`Print request for ${name} failed:`, result.reason);
    //     danger(`Failed to fetch ${name}: ${errorMessage}`);
    //   }
    //   //
    //   printStatusDialog.data.push({
    //     printout: name,
    //     status: statusOfPrint,
    //   });

    //   printStatusDialog.show = true;
    // });
  } catch (error: any) {
    // Capture any global errors, including network issues
    console.error('Error during printing:', error);
    danger(
      `An error occurred while fetching print data: ${
        error.message || 'Unknown error'
      }`
    );
  } finally {
    disableButton.value = false;
  }

  loading.value = false;
  return;
};

const print = async () => {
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
      let is_valid = validations();
      if (!is_valid) {
        return;
      }

      // loading.value = true;
      handlePrint();
    })
    .onCancel(() => {
      console.log('cancelled');
    });
};

const addRecall = () => {
  modalDialogProps.show = true;
  modalDialogProps.title = 'ADD/RECALL CONTRACT';
  modalDialogProps.model = crmData;
  modalDialogProps.key = 'contract_no';

  const handleAction = async () => {
    const fromData = {
      contract_no: crmData.contract_no,
      date_from: crmData.dateFrom,
      date_to: crmData.dateTo,
      branch_code: crmData.brcode,
    };
    disableButton.value = true;
    try {
      const response = await crmStore.recallContract(fromData);
      console.log(response);
      if (response.status === 200) {
        $q.notify({
          message: `${response.data.message}`,
          type: 'positive',
        });
      }
    } catch (error: any) {
      $q.notify({
        message: `${error.response.data.message}`,
        type: 'negative',
      });
      console.error('Recall failed:', error);
    }
    disableButton.value = false;
  };

  // Assign the handleAction function to modalDialogProps.action
  modalDialogProps.action = async () => await handleAction();
  console.log('addRecall');
};

const cancel = async () => {
  modalDialogProps.show = true;
  modalDialogProps.title = 'CANCEL CONTRACT';
  modalDialogProps.model = crmData;
  modalDialogProps.key = 'contract_no';

  // Define an async function to handle the action
  const handleAction = async () => {
    const fromData = {
      contract_no: crmData.contract_no,
      date_from: crmData.dateFrom,
      date_to: crmData.dateTo,
      branch_code: crmData.brcode,
    };
    disableButton.value = true;
    try {
      // Perform the asynchronous operation
      const response = await crmStore.cancelContract(fromData);
      console.log(response);
      return response;

      // Additional actions upon successful cancellation
    } catch (error) {
      console.error('Cancellation failed:', error);
      // Additional error handling if needed
    }

    disableButton.value = false;
  };

  // Assign the handleAction function to modalDialogProps.action
  modalDialogProps.action = async () => await handleAction();

  console.log('cancel');
};

const post = () => {
  const handleAction = async () => {
    const fromData = {
      contract_no: crmData.contract_no,
      date_from: crmData.dateFrom,
      date_to: crmData.dateTo,
      branch_code: crmData.brcode,
    };
    disableButton.value = true;
    try {
      const response = await crmStore.postContract(fromData);
      console.log(response);

      if (response.status === 200) {
        $q.notify({
          message: `${response.data.message}`,
          type: 'positive',
        });
      }
    } catch (error: any) {
      $q.notify({
        message: `${error.response.data.message}`,
        type: 'negative',
      });
      console.error('Post failed:', error);
    }
    disableButton.value = false;
    console.log('Post');
  };

  confirmDialogProps.icon = 'update';
  confirmDialogProps.show = true;
  confirmDialogProps.title = 'Are you sure you want to post?';
  confirmDialogProps.action = async () => await handleAction();
};
const unpost = () => {
  const handleAction = async () => {
    const fromData = {
      contract_no: crmData.contract_no,
      date_from: crmData.dateFrom,
      date_to: crmData.dateTo,
      branch_code: crmData.brcode,
    };
    disableButton.value = true;
    try {
      const response = await crmStore.unpostContract(fromData);
      console.log(response);

      if (response.status === 200) {
        $q.notify({
          message: `${response.data.message}`,
          type: 'positive',
        });
      }
    } catch (error: any) {
      $q.notify({
        message: `${error.response.data.message}`,
        type: 'negative',
      });
      console.error('Unpost failed:', error);
    }
    disableButton.value = false;
  };

  confirmDialogProps.icon = 'history';
  confirmDialogProps.show = true;
  confirmDialogProps.title = 'Are you sure you want to unpost?';

  confirmDialogProps.action = async () => await handleAction();
  console.log('unpost');
};
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <DateRangeAndBranch
          :data="crmData"
          :branchLoading="loading"
          :optionBranch="optionBranch"
        />
      </div>
      <div class="row">
        <q-checkbox
          class="col-xs-12 col-md-2 q-px-sm q-pb-sm"
          v-model="crmData.balanceChecker"
          label="Include Balance Checker"
          color="green"
        />

        <q-checkbox
          class="col-xs-12 col-md-2 q-px-sm q-pb-sm"
          v-model="crmData.gpuAnalysis"
          label="Include UGP Analysis"
          color="green"
        />

        <div class="col-12 q-px-sm" align="right">
          <q-btn-group push>
            <!-- <q-btn
              push
              label="EXTRACT"
              color="green"
              icon="system_update_alt"
              @click="extract"
              :loading="isExtract"
              :disable="disableButton"
            >
            </q-btn> -->
            <q-btn
              push
              label="PRINT"
              color="cyan-7"
              icon="print"
              @click="print"
              :loading="isPrinting"
              :disable="disableButton"
            />
            <!-- <q-btn
              push
              label="ADD CONTRACT/RECALL"
              color="orange-8"
              icon="add"
              @click="addRecall"
              :disable="disableButton"
            />
            <q-btn
              push
              label="CANCEL CONTRACT"
              icon="cancel"
              color="red"
              @click="cancel"
              :disable="disableButton"
            /> -->
            <!-- <q-btn
              push
              label="POST"
              color="blue-7"
              icon="thumb_up"
              @click="post"
              :disable="disableButton"
            />

            <q-btn
              show="currentUser.user.Department == 'MIS'"
              push
              label="UNPOST"
              color="grey-8"
              icon="thumb_down"
              @click="unpost"
              :disable="disableButton"
            /> -->
          </q-btn-group>
        </div>
      </div>
    </CardContainer>

    <!--Dialogs-->
    <ConfirmDialog :dialog="confirmDialogProps" />
    <ModalDialog :dialog="modalDialogProps"> </ModalDialog>
    <PrintoutStatus :dialog="printStatusDialog" />
  </PageWrapper>
</template>
