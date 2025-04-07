<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import ConfirmDialog from 'src/components/ConfirmDialog.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { SessionStorage, useQuasar } from 'quasar';
import BranchAdvancesTypeDate from 'src/components/Advances/BranchAdvancesTypeDate.vue';
import useForwardedBalanceStore from 'src/stores/gardens/AccountsReceivable/ForwardedBalance/forwarded-balance';
import { useNotify } from 'src/hooks/useNotify';

const $q = useQuasar();
const { success, danger, pageLoading } = useNotify();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const company = SessionStorage.getItem('company');
type ActionsFunction = () => boolean | string | object | any | undefined;

const forwardedBalance = useForwardedBalanceStore();
const loading = ref<boolean>(true);

const confirmDialogProps = reactive({
  title: '',
  show: false,
  action: null as ActionsFunction | null | any, // Specify the type explicit  ly
  icon: '',
});

const advancesData = reactive({
  branch_code: '',
  type: '',
  month: '',
  year: new Date().getFullYear(),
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
          :branchLoading="loading"
        />
        <div class="col-12 q-px-sm" align="right">
          <q-btn-group push>
            <q-btn
              push
              label="PRINT"
              color="green"
              icon="print"
              @click="console.log(advancesData)"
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
