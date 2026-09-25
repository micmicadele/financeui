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
import useUGPStore from 'src/stores/ventures/FinancialStatement/upg-store';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';
import { isAxiosError } from 'axios';

const $q = useQuasar();
const { danger, warning, pageLoading } = useNotify();
const authStore = useAuthStore();
const ugpStore = useUGPStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const company = SessionStorage.getItem('company')?.toString();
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
  if (loading.value) return;

  const formData = {
    month: ugp.month,
    year: ugp.year,
    branch_code: ugp.branch_code,
  };

  // Open during the click event so the browser does not block the PDF window.
  const win = printPopUp(
    `UGP - Analysis ${formData.branch_code}_${formData.month}_${formData.year}`,
    'about:blank'
  );

  if (!win) {
    warning(
      'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
    );
    return;
  }

  loading.value = true;
  let pdfUrl: string | undefined;

  try {
    const response = await ugpStore.getPrintUrl(
      formData.branch_code,
      formData.month,
      formData.year,
      currentUser.user.EmpId
    );
    if (win.closed) return;

    const pdf = response.data;
    if (
      !(pdf instanceof Blob) ||
      !pdf.type.toLowerCase().includes('application/pdf')
    ) {
      throw new Error(
        'The server did not return a PDF report. Please try again.'
      );
    }

    // The store already downloaded the PDF; config.url is only a relative API path.
    pdfUrl = URL.createObjectURL(pdf);
    win.location.replace(pdfUrl);
    win.focus();

    const closeWatcher = window.setInterval(() => {
      if (win.closed) {
        if (pdfUrl) URL.revokeObjectURL(pdfUrl);
        window.clearInterval(closeWatcher);
      }
    }, 1000);
  } catch (error: unknown) {
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    win.close();

    let message =
      error instanceof Error
        ? error.message
        : 'Unable to print the UGP report.';
    if (isAxiosError<unknown>(error)) {
      let data = error.response?.data;
      // With responseType: blob, Laravel JSON errors also arrive as blobs.
      if (data instanceof Blob) {
        try {
          data = JSON.parse(await data.text());
        } catch {
          data = undefined;
        }
      }
      if (
        data &&
        typeof data === 'object' &&
        'message' in data &&
        typeof data.message === 'string'
      ) {
        message = data.message;
      }
    }
    danger(message);
  } finally {
    loading.value = false;
  }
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
