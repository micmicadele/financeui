<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive } from 'vue';
import useCRMStore from 'src/stores/gardens/AccountsReceivable/crm-store/crm-store';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useQuasar } from 'quasar';
import BranchAdvancesTypeDate from 'src/components/Advances/BranchAdvancesTypeDate.vue';
import ConfirmDialog from 'src/components/ConfirmDialog.vue';
import useWorkingPaperStore from 'src/stores/gardens/AccountsReceivable/WorkingPaper/working-paper';

const $q = useQuasar();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
type ActionsFunction = () => boolean | string | object | any | undefined;
const crmStore = useCRMStore();
const workingPaperStore = useWorkingPaperStore();

const branch = ref<BranchArray[]>([]);
const branchLoading = ref<boolean>(false);
const isExtract = ref(false);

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
  branchLoading.value = true;
  const response = await crmStore.getBranch(
    currentUser.user.brcode,
    currentUser.user.EmpId
  );
  branchLoading.value = false;
  return response;
};

onMounted(async () => {
  branch.value = await getData();

  optionBranch.options = branch.value;
  optionBranch.optionClone = branch.value;
});

const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'brloc',
  optionValue: 'brcode',
  key: 'brloc',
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
    isExtract.value = true;

    const formData = {
      ...workingData,
    };

    try {
      workingPaperStore.getAdvances(formData);
      //notify
      $q.notify({
        message: 'Now printing...',
        type: 'positive',
      });
    } catch (error: any) {
      $q.notify({
        message: 'Something went wrong.',
        type: 'negative',
      });
    }

    isExtract.value = false;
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
          :branchLoading="branchLoading"
        />
        <div class="col-12 q-px-sm" align="right">
          <q-btn
            label="EXTRACT"
            color="green"
            icon="system_update_alt"
            @click="extract"
            :loading="isExtract"
          />
        </div>
      </div>
    </CardContainer>

    <!--Dialogs-->
    <ConfirmDialog :dialog="confirmDialogProps" />
  </PageWrapper>
</template>
