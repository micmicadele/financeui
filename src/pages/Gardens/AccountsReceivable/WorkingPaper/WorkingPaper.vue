<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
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

const $q = useQuasar();

const { success, danger, pageLoading } = useNotify();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
type ActionsFunction = () => boolean | string | object | any | undefined;
const workingPaperStore = useWorkingPaperStore();
const company = SessionStorage.getItem('company');
const loading = ref<boolean>(true);

const workingData = reactive({
  brcode: '',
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
  key: 'branch_location',
  model: workingData,
});

const extract = () => {
  if (
    workingData.acctcode == '' ||
    workingData.brcode == '' ||
    workingData.date == '' ||
    workingData.year == null
  ) {
    $q.notify({
      message: 'Please fill up all the fields.',
      type: 'negative',
    });

    return;
  }

  const handleAction = async () => {
    loading.value = true;

    const formData = {
      ...workingData,
    };

    try {
      workingPaperStore.getAdvances(formData);
      //notify
      success('Data extracted successfully, Now printing...');
    } catch (error: any) {
      danger(error?.response?.data?.message || 'An Error Occured');
    }

    loading.value = false;
  };

  confirmDialogProps.show = true;
  confirmDialogProps.title =
    'Are you sure you want to extract the selected data?';
  confirmDialogProps.icon = 'question_mark';
  confirmDialogProps.action = async () => await handleAction();
};
</script>
<template>
  <PageWrapper>
    <PageTittle />
    <CardContainer>
      <div class="row">
        <BranchAdvancesTypeDate
          :data="workingData"
          :optionBranch="optionBranch"
          :branchLoading="loading"
        />
        <div class="col-12 q-px-sm" align="right">
          <q-btn
            label="EXTRACT"
            color="green"
            icon="system_update_alt"
            @click="extract"
          />
        </div>
      </div>
    </CardContainer>

    <!--Dialogs-->
    <ConfirmDialog :dialog="confirmDialogProps" />
  </PageWrapper>
</template>
