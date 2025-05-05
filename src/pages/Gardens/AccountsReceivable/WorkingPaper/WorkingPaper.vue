<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useQuasar, SessionStorage } from 'quasar';
import BranchAdvancesTypeDate from 'src/components/Advances/BranchAdvancesTypeDate.vue';
import ConfirmDialog from 'src/components/ConfirmDialog.vue';
import useWorkingPaperStore from 'src/stores/gardens/AccountsReceivable/WorkingPaper/working-paper';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';

const $q = useQuasar();

const { warning, danger, pageLoading } = useNotify();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
type ActionsFunction = () => boolean | string | object | any | undefined;
const workingPaperStore = useWorkingPaperStore();
const company = SessionStorage.getItem('company');
const loading = ref<boolean>(true);

const workingData = reactive({
  branch_code: '',
  acctcode: '',
  date: '',
  year: new Date().getFullYear(),
});

const confirmDialogProps = reactive({
  title: '',
  show: false,
  action: null as ActionsFunction | null | any, // Specify the type explicit  ly
  icon: '',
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
  model: workingData,
});

const validateForm = () => {
  let status = false;

  if (
    workingData.acctcode == '' ||
    workingData.branch_code == '' ||
    workingData.date == '' ||
    workingData.year == null
  ) {
    danger('Please fill up all the fields.');
    status = true;
  }

  return status;
};
const confirmAction = () => {
  $q.dialog({
    title: 'Print data for this period?',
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

      printData();
    })
    .onCancel(() => {
      console.log('cancelled');
    });
};

const printData = async () => {
  loading.value = true;

  const formData = {
    ...workingData,
  };

  try {
    const response = await workingPaperStore.getAdvances(formData);
    //notify
    const { responseURL: formurl } = response?.request;

    const win = printPopUp(
      `Working Paper - ${formData?.branch_code}/${formData.acctcode}`,
      formurl
    );
    if (win) {
      win.focus();
    } else {
      warning(
        'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
      );
    }
  } catch (error: any) {
    danger(error?.response?.data?.message || 'An Error Occured');
  }

  loading.value = false;
  return;
};
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <BranchAdvancesTypeDate
          :data="workingData"
          :optionBranch="optionBranch"
          :branchLoading="loading"
        />
        <div class="col-12 q-px-sm" align="right">
          <q-btn
            label="Print"
            color="cyan-7"
            icon="print"
            @click="confirmAction"
          />
        </div>
      </div>
    </CardContainer>

    <!--Dialogs-->
    <ConfirmDialog :dialog="confirmDialogProps" />
  </PageWrapper>
</template>
