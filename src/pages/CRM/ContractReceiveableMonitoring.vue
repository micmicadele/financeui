<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardCntainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive } from 'vue';
import useCRMStore from 'src/stores/crm-store/crm-store';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser, IUseQuasar } from 'src/hooks/models';
import SelectFilter from 'src/components/SelectFilter.vue';
import ConfirmDialog from 'src/components/ConfirmDialog.vue';
import ModalDialog from 'src/components/ModalDialog.vue';
import { useQuasar } from 'quasar';

const crmStore = useCRMStore();
const authStore = useAuthStore();
const branch = ref<BranchArray[]>([]);
const branchLoading = ref<boolean>(false);
const isExtract = ref(false);
const isPrinting = ref(false);
const disableButton = ref(false);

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

onMounted(async () => {
  console.log($q);
  branchLoading.value = true;
  branch.value = branch.value = await crmStore.getBranch(
    currentUser.user.brcode,
    currentUser.user.EmpId
  );
  optionBranch.options = branch.value;
  optionBranch.optionClone = branch.value;
  branchLoading.value = false;
});

const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'brloc',
  optionValue: 'brcode',
  key: 'brloc',
  model: crmData,
});

const handleBranchOnChange = (data: any) => {
  console.log(data);
  crmData.brcode = data.brcode;
};

const extract = () => {
  const handleAction = async () => {
    const fromData = {
      contract_no: crmData.contract_no,
      date_from: crmData.dateFrom,
      date_to: crmData.dateTo,
      brcode: crmData.brcode,
    };
    isExtract.value = true;
    disableButton.value = true;
    try {
      const response = await crmStore.extractCRM(fromData);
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
const print = async () => {
  const from = crmData.dateFrom.replace(/\//g, '-');
  const to = crmData.dateTo.replace(/\//g, '-');
  isPrinting.value = true;
  disableButton.value = true;

  const printCRMLot = await crmStore.printCRMLot(
    crmData.brcode?.trim(),
    from,
    to
  );

  const openCRMLot = printCRMLot.request.responseURL;

  // const printCRMSummary = await crmStore.printCRMSummary(
  //   crmData.brcode,
  //   from,
  //   to,
  //   currentUser.user.EmpId
  // );
  // const openCRMSummary = printCRMSummary.request.responseURL;

  // const printCRMExp = await crmStore.printCRMExp(crmData.brcode, from, to);
  // const openCRMExp = printCRMExp.request.responseURL;

  // const printCRMChecker = await crmStore.printCRMChecker(
  //   crmData.brcode,
  //   from,
  //   to
  // );
  // const openCRMChecker = printCRMChecker.request.responseURL;

  window.open(openCRMLot, '_blank');
  // window.open(openCRMSummary, '_blank');
  // window.open(openCRMExp, '_blank');
  // window.open(openCRMChecker, '_blank');
  disableButton.value = false;
  isPrinting.value = false;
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
      brcode: crmData.brcode,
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
      brcode: crmData.brcode,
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
      brcode: crmData.brcode,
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
      brcode: crmData.brcode,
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
    <PageTittle />
    <CardCntainer>
      <div class="row">
        <SelectFilter
          design="col-xs-12 col-md-4 q-px-sm"
          :optionProps="optionBranch"
          :action="handleBranchOnChange"
          icon="location_on"
          :single="false"
          :loading="branchLoading"
        />

        <div class="col-xs-12 col-md-4 q-px-sm">
          <q-input
            filled
            v-model="crmData.dateFrom"
            mask="date"
            :rules="['date']"
            label="Date From"
          >
            <template v-slot:prepend>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="crmData.dateFrom" minimal>
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
        </div>

        <div class="col-xs-12 col-md-4 q-px-sm">
          <q-input
            filled
            v-model="crmData.dateTo"
            mask="date"
            :rules="['date']"
            label="Date To"
          >
            <template v-slot:prepend>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="crmData.dateTo" minimal>
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
        </div>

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

        <div
          class="q-gutter-y-md column items-start col-xs-12 col-md-12 q-px-sm"
        >
          <q-btn-group push>
            <q-btn
              push
              label="EXTRACT"
              color="green"
              icon="system_update_alt"
              @click="extract"
              :loading="isExtract"
              :disable="disableButton"
            >
            </q-btn>
            <q-btn
              push
              label="PRINT"
              color="cyan-7"
              icon="print"
              @click="print"
              :loading="isPrinting"
              :disable="disableButton"
            />
            <q-btn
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
            />
            <q-btn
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
            />
          </q-btn-group>
        </div>
      </div>
    </CardCntainer>

    <!--Dialogs-->
    <ConfirmDialog :dialog="confirmDialogProps" />
    <ModalDialog :dialog="modalDialogProps"> </ModalDialog>
  </PageWrapper>
</template>
src/hooks/models
