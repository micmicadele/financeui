<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, computed, watch } from 'vue';
import useCfsStore from 'src/stores/gardens/FinancialStatement/print-store/gl-transaction';
import SelectFilter from 'src/components/SelectFilter.vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useQuasar, SessionStorage } from 'quasar';
import { useNotify } from 'src/hooks/useNotify';
import ConfirmDialog from 'src/components/ConfirmDialog.vue';
import { printPopUp } from 'src/hooks/usePopUp';

type ActionsFunction = () => boolean | string | object | any | undefined;
const $q = useQuasar();
const authStore = useAuthStore();
const company = SessionStorage.getItem('company');
const { success, danger, warning, pageLoading } = useNotify();
const loading = ref(false);
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const fsData = reactive({
  branch_code: '',
  yearFrom: '',
});

const confirmDialogProps = reactive({
  title: 'Are you sure you want to print this?',
  show: false,
  action: null as ActionsFunction | null | any, // Specify the type explicit  ly
  icon: 'print',
});

const fsStore = useCfsStore();

const handleBranchOnChange = (branch: any) => {
  fsData.branch_code = branch.branch_code;
};

if (!fsData.yearFrom) {
  fsData.yearFrom = new Date().getFullYear().toString();
}

const yearOptions = computed(() => {
  const minYear = Number(fsData.yearFrom) - 4;
  const maxYear = Math.min(Number(fsData.yearFrom) + 4, 2025);
  const options = [];

  for (let year = minYear; year <= maxYear; year++) {
    options.push({ label: year, value: year });
  }

  return options;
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
  model: fsData,
});

const view = async () => {
  loading.value = true;
  const formData = {
    brcode: fsData.branch_code,
    yearFrom: fsData.yearFrom,
  };

  try {
    if (fsData.branch_code && fsData.yearFrom) {
      const response = await fsStore.viewAnnualLedger(formData);
      const openPrint = response?.request.responseURL;

      const win = printPopUp('annual-general-ledger', openPrint);

      if (win) {
        win.focus();
      } else {
        warning(
          'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
        );
      }
    } else {
      danger('Please fill all required details');
    }
  } catch (error) {
    console.error(error);
  }
  loading.value = false;
  return;
};
const validate = () => {
  let status = false;

  if (fsData.branch_code == '' || fsData.yearFrom == '') {
    status = true;
    danger('Please complete all fields.');
  }
  return status;
};

const confirmAction = () => {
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
      view();
    })
    .onCancel(() => {
      console.log('cancelled');
    });
};
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <SelectFilter
          design="col-xs-12 col-md-6 q-px-sm "
          :optionProps="optionBranch"
          :action="handleBranchOnChange"
          icon="location_on"
          :single="false"
          :loading="loading"
        />

        <q-select
          outlined
          class="col-xs-12 col-md-6 q-px-sm q-pb-md"
          :options="yearOptions"
          label="Year"
          v-model="fsData.yearFrom"
          option-label="label"
          option-value="value"
          emit-value
          map-options
          lazy-rules
          :rules="[
            (val) =>
              (val !== null && val !== undefined && val !== '') ||
              'Year is Required',
          ]"
        >
          <template v-slot:prepend>
            <q-icon name="event" />
          </template>
        </q-select>
      </div>

      <div class="q-gutter-y-md column items-end col-xs-12 col-md-12 q-px-sm">
        <q-btn
          push
          label="PRINT"
          color="cyan-7"
          icon="print"
          @click="confirmAction"
        >
        </q-btn>
      </div>
    </CardContainer>
    <ConfirmDialog :dialog="confirmDialogProps" />
  </PageWrapper>
</template>
