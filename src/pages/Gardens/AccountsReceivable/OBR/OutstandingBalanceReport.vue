<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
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
import ConfirmDialog from 'src/components/ConfirmDialog.vue';
import { ob_columns } from './constants/columns';
import useOutstandingBalanceStore from 'src/stores/gardens/AccountsReceivable/OutstandingBalance/outstanding-balance';
import { useNotify } from 'src/hooks/useNotify';

const $q = useQuasar();
const { success, danger, pageLoading } = useNotify();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
type ActionsFunction = () => boolean | string | object | any | undefined;

const company = SessionStorage.getItem('company');
const outstandingBalance = useOutstandingBalanceStore();

const loading = ref<boolean>(true);
const isExtract = ref(false);
const rows = ref<Array<object>>([]);

const advancesData = reactive({
  brcode: '',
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
  key: 'branch_location',
  model: advancesData,
});

const extract = () => {
  if (
    advancesData.acctcode == '' ||
    advancesData.brcode == '' ||
    advancesData.date == '' ||
    advancesData.year == null
  ) {
    $q.notify({
      message: 'Please fill up all the fields.',
      type: 'negative',
    });

    return;
  }

  const handleAction = async () => {
    loading.value = true;

    const formData = {
      acctcode: advancesData.acctcode,
      brcode: advancesData.brcode,
      date: advancesData.date,
      year: advancesData.year,
    };

    try {
      const response = await outstandingBalance.getOutstandingBalance(formData);
      rows.value = response;
    } catch (error: any) {
      $q.notify({
        message: `${error}`,
        type: 'negative',
      });
    }
    loading.value = false;
  };

  confirmDialogProps.show = true;
  confirmDialogProps.title =
    'Are you sure you want to extract the selected data?';
  confirmDialogProps.icon = 'question_mark';
  confirmDialogProps.action = async () => await handleAction();
};

const print = async (rowData: outStandingBalanceRules) => {
  const formData = {
    acctcode: rowData.acctcode,
    brcode: rowData.branch_code,
    tin: rowData.tin,
    cutoff: rowData.cutoff,
    empid: rowData.empid,
  };

  try {
    outstandingBalance.getAdvancesDetailedReport(formData);
    //notify
    $q.notify({
      message: 'Now printing...',
      type: 'positive',
    });
  } catch (error: any) {
    $q.notify({
      message: `${error}`,
      type: 'negative',
    });
  }
};

const printAll = () => {
  const formData = {
    ...advancesData,
  };

  try {
    outstandingBalance.getAdvancesReport(formData);
    //notify
    $q.notify({
      message: 'Now printing...',
      type: 'positive',
    });
  } catch (error: any) {
    $q.notify({
      message: `${error}`,
      type: 'negative',
    });
  }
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
    <PageTittle />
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
            @click="extract"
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
        :loading="isExtract"
        :rows-per-page-options="[0]"
        no-data-label="No Records Available."
      >
        <template v-slot:top>
          <q-btn
            dense
            flat
            icon="print"
            label="Print"
            color="green"
            @click="printAll"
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
              @click="print(props.row)"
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
    <ConfirmDialog :dialog="confirmDialogProps" />
  </PageWrapper>
</template>
