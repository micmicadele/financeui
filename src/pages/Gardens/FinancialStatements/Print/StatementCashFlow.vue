<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { useQuasar, SessionStorage } from 'quasar';
import BranchAndCutoff from 'src/components/BranchAndCutoff.vue';
import useCashFlowStore from 'src/stores/gardens/FinancialStatement/print-store/statement-of-cashflow';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';
import { months } from 'src/hooks/options';

const $q = useQuasar();
const authStore = useAuthStore();
const cashflowStore = useCashFlowStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const company = String(SessionStorage.getItem('company') ?? '');
const { pageLoading, warning } = useNotify();
const loading = ref(false);
const cashflow = reactive({
  branch_code: '',
  dateFrom: '',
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
  model: cashflow,
});

const optionMonths = reactive({
  label: 'Month',
  options: months,
  optionClone: months,
  optionLabel: 'month',
  optionValue: 'date',
  key: 'month',
  model: cashflow,
});

watch(
  () => [cashflow.month, cashflow.year],
  () => {
    if (cashflow.month && cashflow.year) {
      cashflow.dateFrom = `${cashflow.year}-${cashflow.month}-01`;
    }
  }
);

const extract = async () => {
  const formData = {
    date_from: cashflow.dateFrom,
    brcode: cashflow.branch_code ? cashflow.branch_code.trim() : '',
    UserID: currentUser?.user?.EmpId,
    re_extract: 0,
  };

  try {
    const response = await cashflowStore.extractStatementOfCashflow(formData);

    if (response) {
      if (response?.data?.message == 'This period has already been extracted') {
        loading.value = false;
        $q.dialog({
          title: 'Re-Extract this period?',
          message:
            'This period has already been extracted. Do you want to re-extract?',
          persistent: true,
          ok: {
            label: 'Yes, go ahead',
            color: 'green',
          },
          cancel: {
            label: 'No, re-print instead',
            color: 'cyan',
          },
        })
          .onOk(async () => {
            loading.value = true;

            const re_extract = await cashflowStore.extractStatementOfCashflow({
              ...formData,
              re_extract: 1,
            });

            if (re_extract) {
              $q.notify({
                type: 'positive',
                message: `${response?.data?.message}`,
              });

              await printStatement();
            }
          })
          .onCancel(async () => {
            loading.value = true;
            $q.notify({
              type: 'positive',
              message: `${'Printing Statement of Cashflow...'}`,
            });

            await printStatement();
          });
      } else {
        loading.value = true;
        $q.notify({
          type: 'positive',
          message: `${response?.data?.message}`,
        });

        await printStatement();
      }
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
    brcode: cashflow.branch_code ? cashflow.branch_code.trim() : '',
    UserID: currentUser?.user?.EmpId,
  };

  try {
    const print_out = await cashflowStore.printStatementOfCashflow(formData);

    const { responseURL: formurl } = print_out?.request;

    const win = printPopUp(
      `Statement_Of_Cashflow_${formData?.brcode.trim()}_${formData?.date_from}`,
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
    brcode: cashflow.branch_code ? cashflow.branch_code.trim() : '',
    UserID: currentUser?.user?.EmpId,
  };

  try {
    const response = await cashflowStore.postStatementofCashflow(formData);

    if (response) {
      $q.notify({
        type: 'positive',
        message: `${response?.data?.message}`,
      });
      await printStatement();
    }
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

  if (cashflow.branch_code == '' || cashflow.branch_code == null) {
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

watch(
  () => [loading.value],
  async () => {
    pageLoading(loading.value);
  }
);
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <BranchAndCutoff :data="cashflow" :optionBranch="optionBranch" :optionMonths="optionMonths" />
      </div>

      <div class="q-gutter-y-md column items-end col-xs-12 col-md-12 q-px-sm">
        <q-btn-group push>
          <q-btn
            push
            label="EXTRACT"
            color="green"
            icon="system_update_alt"
            @click="confirmAction('Extract')"
          ></q-btn>
          <q-btn
            push
            label="PRINT"
            color="cyan-7"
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
    </CardContainer>
  </PageWrapper>
</template>
