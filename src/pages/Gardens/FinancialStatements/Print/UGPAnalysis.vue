<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import { months } from 'src/hooks/options';

import { BranchArray, ICurrentUser } from 'src/hooks/models';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { useQuasar, SessionStorage } from 'quasar';
import BranchAndCutoff from 'src/components/BranchAndCutoff.vue';
import useUGPStore from 'src/stores/gardens/FinancialStatement/print-store/ugp-store';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';

const $q = useQuasar();
const { danger, warning, pageLoading } = useNotify();
const authStore = useAuthStore();
const ugpStore = useUGPStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const company = SessionStorage.getItem('company');
const loading = ref<boolean>(false);
const ugp = reactive({
  branch_code: '',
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
  model: ugp,
});

const optionMonths = reactive({
  label: 'Month',
  options: months,
  optionClone: months,
  optionLabel: 'month',
  optionValue: 'date',
  key: 'month',
  model: ugp,
});

const extract = async () => {
  loading.value = true;

  const formData = {
    month: ugp.month.date,
    year: ugp.year,
    branch_code: ugp.branch_code,
  };

  try {
    const response = await ugpStore.extract(
      formData.branch_code,
      formData.month,
      formData.year
    );
    if (response.status === 200) {
      const openUGPPrint = response.request.responseURL;

      const win = printPopUp(
        `UGP - Analysis ${formData.branch_code}_${formData.month}_${formData.year}`,
        openUGPPrint
      );

      if (win && typeof win.focus === 'function') {
        win.focus();
      } else {
        warning(
          'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
        );
      }
    }
  } catch (error: any) {
    $q.notify({
      message: 'Current Record Empty!',
      type: 'negative',
    });
  }
  loading.value = false;
};

const validateForm = () => {
  let status = true;

  for (const key of Object.keys(ugp) as Array<keyof typeof ugp>) {
    if (ugp[key] === '') {
      status = false;
      break;
    }
  }

  return status;
};

const confirmAction = () => {
  $q.dialog({
    title: 'Confirmation',
    message: 'Are you sure you want to print?',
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
      const isValid = validateForm();

      if (isValid) {
        extract();
      } else {
        danger('Please complete the form!');
      }
    })
    .onCancel(() => {
      console.log('Action cancelled');
    });
};
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <BranchAndCutoff
          :data="ugp"
          :branchLoading="loading"
          :optionBranch="optionBranch"
          :optionMonths="optionMonths"
        />
      </div>

      <div class="q-gutter-y-md column items-end col-xs-12 col-md-12 q-px-sm">
        <q-btn-group push>
          <q-btn
            push
            label="Print"
            color="cyan-7"
            icon="print"
            @click="confirmAction"
          >
          </q-btn>
        </q-btn-group>
      </div>
    </CardContainer>
  </PageWrapper>
</template>
