<script setup>
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import ConfirmDialog from 'src/components/ConfirmDialog.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import { useNotify } from 'src/hooks/useNotify';
import { SessionStorage, useQuasar } from 'quasar';
import useAuthStore from 'src/stores/auth-user/auth-user';
import BranchAdvancesTypeDate from 'src/components/Advances/BranchAdvancesTypeDate.vue';
import useForwardedBalanceStore from 'src/stores/gardens/AccountsReceivable/ForwardedBalance/forwarded-balance';
import { redirect } from './constants/route-names';

const $q = useQuasar();
const { success, danger, pageLoading } = useNotify();
const loading = ref(true);
const link = redirect();
const authStore = useAuthStore();
const currentUser = authStore.getSessionStorage();
const company = SessionStorage.getItem('company');
const forwardedBalance = useForwardedBalanceStore();

const confirmDialogProps = reactive({
  title: '',
  show: false,
  action: null, // Specify the type explicit  ly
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

const optionBranch = reactive({
  label: 'Branch',
  options: [],
  optionClone: [],
  optionLabel: 'branch_location',
  optionValue: 'branch_code',
  key: 'branch_code',
  model: advancesData,
});

onMounted(async () => {
  await getData();
});

watch(
  () => loading.value,
  (newValue) => {
    pageLoading(newValue);
  }
);
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="q-pa-sm q-mb-md" align="left">
        <q-btn
          icon="add"
          color="green"
          label="Add Balance"
          @click="link.add_page()"
        />
      </div>
      <div class="row">
        <BranchAdvancesTypeDate
          :data="advancesData"
          :optionBranch="optionBranch"
          :branchLoading="loading"
        />
      </div>
      <div class="q-px-sm" align="right">
        <q-btn-group push>
          <q-btn
            push
            label="EXTRACT"
            color="green"
            icon="system_update_alt"
            @click="console.log('EXTRACT')"
          />
          <q-btn
            push
            label="PRINT"
            color="cyan-7"
            icon="print"
            @click="console.log(advancesData)"
          >
          </q-btn>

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
    </CardContainer>

    <!--Dialogs-->
    <ConfirmDialog :dialog="confirmDialogProps" />
  </PageWrapper>
</template>
