<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import ConfirmDialog from 'src/components/ConfirmDialog.vue';
import { ref, onMounted, reactive } from 'vue';
import useCRMStore from 'src/stores/gardens/AccountsReceivable/crm-store/crm-store';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useQuasar } from 'quasar';
import BranchAdvancesTypeDate from 'src/components/Advances/BranchAdvancesTypeDate.vue';
import useForwardedBalanceStore from 'src/stores/gardens/AccountsReceivable/ForwardedBalance/forwarded-balance';

const $q = useQuasar();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
type ActionsFunction = () => boolean | string | object | any | undefined;

const crmStore = useCRMStore();
const forwardedBalance = useForwardedBalanceStore();
const branch = ref<BranchArray[]>([]);
const branchLoading = ref<boolean>(false);
const isExtract = ref(false);

const confirmDialogProps = reactive({
  title: '',
  show: false,
  action: null as ActionsFunction | null | any, // Specify the type explicit  ly
  icon: '',
});

const advancesData = reactive({
  brcode: '',
  type: '',
  month: '',
  year: new Date().getFullYear(),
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
  model: advancesData,
});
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
        <div class="col-12 q-px-sm" align="right">
          <q-btn-group push>
            <q-btn
              push
              label="PRINT"
              color="green"
              icon="print"
              @click="console.log('PRINT')"
              :loading="isExtract"
            >
            </q-btn>
            <q-btn
              push
              label="EXTRACT"
              color="cyan-7"
              icon="system_update_alt"
              @click="console.log('EXTRACT')"
            />
            <q-btn
              push
              label="VERIFIED"
              color="orange-8"
              icon="task_alt"
              @click="console.log('VERIFIED')"
            />
            <q-btn
              push
              label="Deleted Balances"
              color="red-6"
              icon="restore_from_trash"
              @click="console.log('VERIFIED')"
            />
          </q-btn-group>
        </div>
      </div>
    </CardContainer>

    <!--Dialogs-->
    <ConfirmDialog :dialog="confirmDialogProps" />
  </PageWrapper>
</template>
