<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive } from 'vue';
import useCRMStore from 'src/stores/crm-store/crm-store';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser, IUseQuasar } from 'src/hooks/models';
import { useQuasar } from 'quasar';
import BranchAdvancesTypeDate from 'src/components/Advances/BranchAdvancesTypeDate.vue';
import ConfirmDialog from 'src/components/ConfirmDialog.vue';

const $q = useQuasar();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
type ActionsFunction = () => boolean | string | object | any | undefined;
const crmStore = useCRMStore();
const branch = ref<BranchArray[]>([]);
const branchLoading = ref<boolean>(false);
const isExtract = ref(false);

const advancesData = reactive({
  brcode: '',
  type: '',
  date: '',
});

const confirmDialogProps = reactive({
  title: '',
  show: false,
  action: null as ActionsFunction | null | any, // Specify the type explicit  ly
  icon: '',
});

onMounted(async () => {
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
  model: advancesData,
});

const extract = () => {
  console.log('extract');

  const handleAction = async () => {
    const fromData = {
      advances_type: advancesData.type,
      cutoff_date: advancesData.date,
      brcode: advancesData.brcode,
    };
    isExtract.value = true;
    console.log(fromData);
    // try {
    //   const response = await crmStore.extractCRM(fromData);
    //   console.log(response);

    //   if (response.status === 200) {
    //     $q.notify({
    //       message: `${response.data.message}`,
    //       type: 'positive',
    //     });
    //   }
    // } catch (error: any) {
    //   $q.notify({
    //     message: `${error.response.data.message}`,
    //     type: 'negative',
    //   });
    //   console.error('Extract failed:', error);
    // }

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
          :data="advancesData"
          :optionBranch="optionBranch"
          :branchLoading="branchLoading"
        />
        <div class="col-xs-12 col-md-12 q-px-sm">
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
src/hooks/models
