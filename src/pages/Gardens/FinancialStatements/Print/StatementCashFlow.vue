<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardCntainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { useQuasar } from 'quasar';
import BranchAndCutoff from 'src/components/BranchAndCutoff.vue';
import useCashFlowStore from 'src/stores/gardens/FinancialStatement/print-store/statement-of-cashflow';
import LoadingComponent from 'src/components/LoadingComponent.vue';
import { useNotify } from 'src/hooks/useNotify';

const $q = useQuasar();
const authStore = useAuthStore();
const cashflowStore = useCashFlowStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const { pageLoading } = useNotify();
const loading = ref(false);
const cashflow = reactive({
  brcode: '',
  dateFrom: '',
});

const branch = ref<BranchArray[]>([]);

const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'brloc',
  optionValue: 'brcode',
  key: 'brloc',
  model: cashflow,
});

const getDetails = async () => {
  loading.value = true;

  try {
    branch.value =
      branch.value =
      optionBranch.options =
      optionBranch.optionClone =
        await authStore.getBranch(
          currentUser.user.brcode,
          currentUser.user.EmpId
        );
  } catch (e: any) {
    branch.value =
      branch.value =
      optionBranch.options =
      optionBranch.optionClone =
        [];
  }

  loading.value = false;
};

const extract = async () => {
  const formData = {
    date_from: cashflow.dateFrom,
    brcode: cashflow.brcode ? cashflow.brcode.trim() : '',
    UserID: currentUser?.user?.EmpId,
  };

  try {
    const response = await cashflowStore.extractStatementOfCashflow(formData);

    if (response) {
      await printStatement();
    }
  } catch (error: any) {
    $q.notify({
      type: 'negative',
      message: `${error?.response?.data?.message || 'An Error Occured'}`,
    });
  }
  loading.value = false;
  return;
};

const printStatement = async () => {
  const formData = {
    date_from: cashflow.dateFrom,
    brcode: cashflow.brcode ? cashflow.brcode.trim() : '',
    UserID: currentUser?.user?.EmpId,
  };

  try {
    const print_out = await cashflowStore.printStatementOfCashflow(formData);

    const { responseURL } = print_out?.request;

    window.open(
      responseURL,
      `Statement_Of_Cashflow_${formData?.brcode.trim()}_${formData?.date_from}`,
      'width=1250,height=500,top=100,left=150'
    );
  } catch (error: any) {
    $q.notify({
      type: 'negative',
      message: `${error?.response?.data?.message || 'An Error Occured'}`,
    });
  }
  loading.value = false;
  return;
};

const postStatement = async () => {
  const formData = {
    date_from: cashflow.dateFrom,
    brcode: cashflow.brcode ? cashflow.brcode.trim() : '',
    UserID: currentUser?.user?.EmpId,
  };

  try {
    const response = await cashflowStore.postStatementofCashflow(formData);

    if (response) {
      await printStatement();
    }

    $q.notify({
      type: 'positive',
      message: `${response?.data?.message}`,
    });
  } catch (err: any) {
    $q.notify({
      type: 'negative',
      message: `${err?.response?.data?.message || 'An Error Occured'}`,
    });
  }
  loading.value = false;
  return;
};

const validate = () => {
  let status = false;

  if (cashflow.brcode == '' || cashflow.brcode == null) {
    $q.notify({
      type: 'negative',
      message: 'Please indicate branch!',
    });
    status = true;
  }

  if (cashflow.dateFrom == '' || cashflow.dateFrom == null) {
    $q.notify({
      type: 'negative',
      message: 'Please indicate date!',
    });
    status = true;
  }

  return status;
};

const confirmAction = (type: string) => {
  $q.dialog({
    title: `${type} this period?`,
    message: 'Would you like to proceed?',
    cancel: true,
    persistent: true,
  })
    .onOk(() => {
      let is_not_valid = validate();

      if (is_not_valid) {
        return;
      }
      loading.value = true;
      switch (type) {
        case 'Extract':
          extract();
          break;
        case 'Print':
          printStatement();
          break;
        case 'Post':
          postStatement();
          break;
      }
    })
    .onCancel(() => {
      console.log('cancelled');
    });
};

onMounted(async () => {
  await getDetails();
});

watch(
  () => [loading.value],
  async () => {
    pageLoading(loading.value);
  }
);
</script>

<template>
  <PageWrapper>
    <PageTittle />
    <CardCntainer>
      <div class="row">
        <BranchAndCutoff :data="cashflow" :optionBranch="optionBranch" />
      </div>

      <div class="q-gutter-y-md column items-end col-xs-12 col-md-12 q-px-sm">
        <q-btn-group push>
          <q-btn
            push
            label="EXTRACT"
            color="amber"
            icon="system_update_alt"
            @click="confirmAction('Extract')"
          ></q-btn>
          <q-btn
            push
            label="PRINT"
            color="green"
            icon="print"
            @click="confirmAction('Print')"
          ></q-btn>
          <q-btn
            push
            label="POST"
            color="red"
            icon="publish"
            @click="confirmAction('Post')"
          >
          </q-btn>
        </q-btn-group>
      </div>
    </CardCntainer>

    <!-- <LoadingComponent :isLoading="loading" /> -->
  </PageWrapper>
</template>
