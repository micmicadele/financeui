<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import { SessionStorage, useQuasar } from 'quasar';
import useAuthStore from 'src/stores/auth-user/auth-user';
import {
  BranchArray,
  ICurrentUser,
  outStandingBalanceRules,
} from 'src/hooks/models';
import BranchAdvancesTypeDate from 'src/components/Advances/BranchAdvancesTypeDate.vue';
import { ob_columns } from './constants/columns';
import useOutstandingBalanceStore from 'src/stores/gardens/AccountsReceivable/OutstandingBalance/outstanding-balance';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';

const $q = useQuasar();
const { success, danger, warning, pageLoading } = useNotify();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
type ActionsFunction = () => boolean | string | object | any | undefined;

const company = SessionStorage.getItem('company');
const outstandingBalance = useOutstandingBalanceStore();

const loading = ref<boolean>(true);
const rows = ref<Array<object>>([]);
const rowData = ref<outStandingBalanceRules>();

const advancesData = reactive({
  branch_code: '',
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

const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'branch_location',
  optionValue: 'branch_code',
  key: 'branch_code',
  model: advancesData,
});

const handleAction = (type: string, data: object | any) => {
  rowData.value = data;
  $q.dialog({
    title: `${type} data for this period?`,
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
      let is_not_valid = validateForm();

      if (is_not_valid) {
        return;
      }

      loading.value = true;
      switch (type) {
        case 'Print':
          print();
          break;
        case 'Print all':
          printAll();
          break;
        case 'Extract':
          extract();
          break;
      }
    })
    .onCancel(() => {
      console.log('cancelled');
    });
};

const validateForm = () => {
  let status = false;

  if (
    advancesData.acctcode == '' ||
    advancesData.branch_code == '' ||
    advancesData.date == '' ||
    advancesData.year == null
  ) {
    danger('Please fill up all the fields.');

    status = true;
  }

  return status;
};

const extract = async () => {
  loading.value = true;

  const formData = {
    acctcode: advancesData.acctcode,
    brcode: advancesData.branch_code,
    date: advancesData.date,
    year: advancesData.year,
  };

  try {
    const response = await outstandingBalance.getOutstandingBalance(formData);
    rows.value = response;
  } catch (error: any) {
    danger('Failed to extract the data. Please try again.');
  }
  loading.value = false;
  return;
};

const print = async () => {
  loading.value = true;
  const formData = {
    acctcode: rowData.value?.acctcode,
    branch_code: rowData.value?.branch_code,
    tin: rowData.value?.tin,
    cutoff: rowData.value?.cutoff,
    empid: rowData.value?.empid,
  };

  try {
    const response = await outstandingBalance.getAdvancesDetailedReport(
      formData
    );

    const { responseURL: formurl } = response?.request;

    const win = printPopUp(
      `Advances (detailed) - ${formData?.branch_code}/${formData.acctcode}`,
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
    danger(`${error?.response?.data?.message || 'An Error Occured'}`);
  }

  loading.value = false;
  return;
};

const printAll = async () => {
  loading.value = true;

  const formData = {
    ...advancesData,
  };

  try {
    const response = await outstandingBalance.getAdvancesReport(formData);
    //notify

    const { responseURL: formurl } = response?.request;

    const win = printPopUp(
      `Advances - ${formData?.branch_code}/${formData.acctcode}`,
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
    danger(`${error?.response?.data?.message || 'An Error Occured'}`);
  }
  loading.value = false;
  return;
};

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
      <div class="row">
        <BranchAdvancesTypeDate
          :data="advancesData"
          :optionBranch="optionBranch"
          :branchLoading="loading"
        />
        <div class="col-12 q-px-sm" align="right">
          <q-btn
            label="EXTRACT"
            color="green"
            icon="system_update_alt"
            @click="handleAction('Extract', null)"
          />
        </div>
      </div>
    </CardContainer>
    <CardContainer v-if="rows.length > 0">
      <q-table
        :dense="$q.screen.lt.md"
        :rows="rows"
        :columns="ob_columns"
        row-key="uid"
        :rows-per-page-options="[0]"
        no-data-label="No Records Available."
      >
        <template v-slot:top>
          <q-space />
          <q-btn
            icon="print"
            label="Print"
            color="cyan-7"
            @click="handleAction('Print all', null)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print
            </q-tooltip>
          </q-btn></template
        >
        <template v-slot:body-cell-action="props">
          <q-td>
            <q-btn
              dense
              round
              flat
              icon="print"
              align="right"
              @click="handleAction('Print', props.row)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                Print
              </q-tooltip>
            </q-btn>
          </q-td>
        </template>
      </q-table>
    </CardContainer>
    <!--Dialogs-->
  </PageWrapper>
</template>
