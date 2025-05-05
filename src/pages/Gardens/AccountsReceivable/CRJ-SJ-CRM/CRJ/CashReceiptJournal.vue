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
const { warning, danger, pageLoading } = useNotify();
const authStore = useAuthStore();
const $q = useQuasar();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const company = SessionStorage.getItem('company');

const crjData = reactive({
  brcode: '',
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

const print = async () => {
  const formData = {
    brcode: crjData.brcode.trim(),
    dateFrom: crjData.dateFrom.replace(/\//g, '-'),
    dateTo: crjData.dateTo.replace(/\//g, '-'),
  };

  try {
    const response = await crjStore.checkDatas(formData);

    if (response.status === 200) {
      const response = await crjStore.printCRJ(formData);

      response.forEach((element) => {
        let statusOfPrint = 1;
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
    }
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }

  loading.value = false;

  return;
};

const validateForm = () => {
  let status = false;

  if (crjData.brcode == '' || crjData.dateFrom == '' || crjData.dateTo == '') {
    status = true;
    danger('Please complete all fields.');
  }

  if (crjData.dateFrom > crjData.dateTo) {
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
      let is_not_valid = validateForm();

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
          :data="crjData"
          :branchLoading="loading"
          :optionBranch="optionBranch"
        />

        <div class="col-12 q-px-sm" align="right">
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
      </div>
    </CardContainer>

    <PrintoutStatus :dialog="printStatusDialog" />
  </PageWrapper>
</template>
