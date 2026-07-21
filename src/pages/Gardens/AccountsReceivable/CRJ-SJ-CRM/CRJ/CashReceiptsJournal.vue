<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { ICurrentUser } from 'src/hooks/models';
import {
  useCRJStore,
  BranchAccess,
  BalanceError,
  OrDetailHead,
  OrDetailLot,
  OrDetailSundry,
  PostedOrRow,
} from 'src/stores/gardens/AccountsReceivable/CRJ/crj-store';
import { QTableColumn, SessionStorage, useQuasar } from 'quasar';
import DateRangeAndBranch from 'src/components/AccountsReceivable/DateRangeAndBranch.vue';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';
import PrintoutStatus from 'src/components/Dialogs/PrintoutStatus.vue';
import BalanceErrorsDialog from './components/BalanceErrorsDialog.vue';

const { warning, danger, pageLoading, success } = useNotify();
const crjStore = useCRJStore();
const $q = useQuasar();
const authStore = useAuthStore();
const currentUser = authStore.getSessionStorage() as ICurrentUser;
const company = SessionStorage.getItem('company') as string | null;
const loading = ref(true);
const isDownloadingExcel = ref(false);

const crjData = reactive({
  branch_code: '',
  dateFrom: '',
  dateTo: '',
});

const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchAccess[],
  optionClone: [] as BranchAccess[],
  optionLabel: 'branch_location',
  optionValue: 'branch_code',
  key: 'branch_location',
  model: crjData,
});

const printStatusDialog = reactive({
  show: false,
  title: 'Status of Print-outs',
  icon: 'print',
  data: [] as { printout: string; status: number }[],
});

const postedRows = ref<PostedOrRow[]>([]);
const postedColumns: QTableColumn[] = [
  { name: 'no', label: '#', field: 'no', align: 'center', style: 'width:50px' },
  { name: 'brcode', label: 'Branch Code', field: 'brcode', align: 'left' },
  { name: 'ordate', label: 'Date / Status', field: 'ordate', align: 'left' },
];

const orDetail = reactive({
  show: false,
  loading: false,
  orsource: '',
  ornumber: '',
  head: null as OrDetailHead | null,
  lots: [] as OrDetailLot[],
  sundries: [] as OrDetailSundry[],
  error: '',
});

const orDetailLotColumns: QTableColumn[] = [
  { name: 'paytype', label: 'Pay Type', field: 'paytype', align: 'left' },
  { name: 'principal', label: 'Principal', field: 'principal', align: 'right' },
  { name: 'interest', label: 'Interest', field: 'interest', align: 'right' },
  { name: 'vat', label: 'VAT', field: 'vat', align: 'right' },
];

const orDetailSundriesColumns: QTableColumn[] = [
  { name: 'acctcode', label: 'Acct Code', field: 'acctcode', align: 'left' },
  { name: 'debit', label: 'Debit', field: 'debit', align: 'right' },
  { name: 'credit', label: 'Credit', field: 'credit', align: 'right' },
  { name: 'vat', label: 'VAT', field: 'vat', align: 'right' },
];

const fmt = (n: unknown) =>
  Number(n ?? 0).toLocaleString('en', { minimumFractionDigits: 2 });

onMounted(async () => {
  // getBranchAccess is untyped (shared JS auth store, outside CRJ's scope); the API's actual
  // response shape is BranchAccess (branch_code/branch_location).
  const branches = (await authStore.getBranchAccess(
    currentUser.user.EmpId,
    company
  )) as BranchAccess[];
  optionBranch.options = optionBranch.optionClone = branches;
  loading.value = false;
});

watch(loading, (isLoading) => {
  pageLoading(isLoading);
});

function isFormValid(): boolean {
  const { branch_code, dateFrom, dateTo } = crjData;

  if (!branch_code || !dateFrom || !dateTo) {
    warning('Please complete all fields.');
    return false;
  }

  if (dateFrom > dateTo) {
    warning('Please input proper date');
    return false;
  }

  return true;
}

function buildDateRangeParams() {
  return {
    brcode: crjData.branch_code.trim(),
    dateFrom: crjData.dateFrom.replace(/\//g, '-'),
    dateTo: crjData.dateTo.replace(/\//g, '-'),
  };
}

function buildPostParams() {
  const date = new Date(crjData.dateFrom);
  return {
    EmpId: currentUser.user.EmpId,
    brcode: crjData.branch_code.trim(),
    month: String(date.getMonth() + 1).padStart(2, '0'),
    year: date.getFullYear(),
  };
}

function openPrintWindow(target: { name: string; path: string }): number {
  try {
    const win = printPopUp('', target.path);
    if (win) {
      win.focus();
      return 1;
    }
    warning(
      'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
    );
    return 2;
  } catch {
    return 0;
  }
}

async function lookupOrDetail() {
  if (!orDetail.orsource || !orDetail.ornumber) {
    warning('Enter OR source and number.');
    return;
  }
  if (!crjData.branch_code) {
    warning('Select a branch first.');
    return;
  }

  orDetail.loading = true;
  orDetail.head = null;
  orDetail.lots = [];
  orDetail.sundries = [];
  orDetail.error = '';

  const result = await crjStore.fetchOrDetail({
    brcode: crjData.branch_code.trim(),
    orsource: orDetail.orsource,
    ornumber: orDetail.ornumber,
  });

  orDetail.loading = false;
  if (result.ok) {
    orDetail.head = result.data.head;
    orDetail.lots = result.data.lots ?? [];
    orDetail.sundries = result.data.sundries ?? [];
    orDetail.show = true;
  } else {
    orDetail.error = result.error;
  }
}

// Shows each imbalanced OR with a per-row "Recalibrate" action (unpost + rebuild + verify,
// rolled back automatically if it still doesn't balance — see BalanceErrorsDialog).
function showBalanceErrorsDialog(errors: BalanceError[]) {
  $q.dialog({
    component: BalanceErrorsDialog,
    componentProps: { errors, brcode: crjData.branch_code.trim() },
  }).onOk((anyFixed: boolean) => {
    if (anyFixed) {
      success('Re-extract the period to refresh the recalibrated OR(s).');
    }
  });
}

async function loadPostedDetails() {
  if (!crjData.branch_code || !crjData.dateFrom) return;
  const result = await crjStore.fetchPostedOrDetails(buildPostParams());
  if (result.ok) {
    postedRows.value = result.data;
  }
}

watch(
  () => [crjData.branch_code, crjData.dateFrom, crjData.dateTo],
  loadPostedDetails
);

async function extractCRJ() {
  const result = await crjStore.extractCrj(buildDateRangeParams());
  if (!result.ok) {
    danger(result.error);
    loading.value = false;
    return;
  }
  success('Extraction complete. Opening reports...');
  await printCRJ();
  if (result.balanceErrors.length > 0) {
    showBalanceErrorsDialog(result.balanceErrors);
  }
}

// RECALCULATE — force a full rebuild (re-extract tables + reset branch cache), then reopen the
// printouts with force=true so they recompute from the fresh data instead of the print cache.
async function recalculateCRJ() {
  const result = await crjStore.recalculateCrj(buildDateRangeParams());
  if (!result.ok) {
    danger(result.error);
    loading.value = false;
    return;
  }
  success('Recalculation complete. Opening fresh reports...');
  await printCRJ(true);
  if (result.balanceErrors.length > 0) {
    showBalanceErrorsDialog(result.balanceErrors);
  }
}

async function postCRJ() {
  const result = await crjStore.postCrj(buildPostParams());
  if (result.ok) {
    success(result.data || 'Post Successful');
    await loadPostedDetails();
  } else {
    danger(result.error);
  }
  loading.value = false;
}

async function unpostCRJ() {
  const result = await crjStore.unpostCrj(buildPostParams());
  if (result.ok) {
    success('Unpost Successful');
    await loadPostedDetails();
  } else {
    danger(result.error);
  }
  loading.value = false;
}

async function printCRJ(force = false) {
  const result = await crjStore.fetchPrintUrls(buildDateRangeParams(), { force });

  if (!result.ok) {
    danger(result.error);
    loading.value = false;
    return;
  }

  printStatusDialog.data = result.data.map((target) => ({
    printout: target.name,
    status: openPrintWindow(target),
  }));

  // Revoke blob URLs after the browser has had time to load them
  setTimeout(
    () => result.data.forEach((t) => URL.revokeObjectURL(t.path)),
    60_000
  );

  printStatusDialog.show = true;
  loading.value = false;
}

async function excelCRJ() {
  isDownloadingExcel.value = true;
  const result = await crjStore.downloadExcel(buildDateRangeParams());
  if (!result.ok) {
    danger(result.error);
  }
  isDownloadingExcel.value = false;
  loading.value = false;
}

type ActionType = 'EXTRACT' | 'RECALCULATE' | 'PRINT' | 'POST' | 'UNPOST' | 'EXCEL';

const ACTION_CONFIG: Record<
  ActionType,
  { title: string; message: string; action: () => Promise<void> }
> = {
  EXTRACT: {
    title: 'Extract Confirmation',
    message: 'Are you sure you want to extract?',
    action: extractCRJ,
  },
  RECALCULATE: {
    title: 'Recalculate Confirmation',
    message:
      'This re-extracts the CRJ and regenerates all reports from scratch (ignores cached data). Continue?',
    action: recalculateCRJ,
  },
  PRINT: {
    title: 'Print Confirmation',
    message: 'Are you sure you want to print?',
    action: printCRJ,
  },
  POST: {
    title: 'Post Confirmation',
    message: 'Are you sure you want to post?',
    action: postCRJ,
  },
  UNPOST: {
    title: 'Unpost Confirmation',
    message: 'Are you sure you want to unpost?',
    action: unpostCRJ,
  },
  EXCEL: {
    title: 'Excel Export Confirmation',
    message: 'Are you sure you want to download the Excel report?',
    action: excelCRJ,
  },
};

function confirmAction(actionType: ActionType) {
  const config = ACTION_CONFIG[actionType];
  $q.dialog({
    title: config.title,
    message: config.message,
    persistent: true,
    ok: { label: 'Yes', color: 'primary' },
    cancel: { label: 'No', color: 'negative' },
  }).onOk(() => {
    if (!isFormValid()) return;
    loading.value = true;
    config.action();
  });
}
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <DateRangeAndBranch
          :data="crjData"
          :branchLoading="loading"
          :optionBranch="optionBranch"
        />

        <div class="col-12 q-px-sm" align="right">
          <q-btn-group push>
            <!--<q-btn
              push
              label="EXTRACT"
              color="white-7"
              class="text-black"
              icon="eject"
              @click="confirmAction('EXTRACT')"
            />-->
            <q-btn
              push
              label="RECALCULATE"
              color="deep-orange-7"
              icon="calculate"
              @click="confirmAction('RECALCULATE')"
            />
            <q-btn
              push
              label="PRINT"
              color="cyan-7"
              icon="print"
              @click="confirmAction('PRINT')"
            />
            <!--<q-btn
              push
              label="POST"
              color="green-7"
              icon="send"
              @click="confirmAction('POST')"
            />
            <q-btn
              push
              label="UNPOST"
              color="red-7"
              icon="history"
              @click="confirmAction('UNPOST')"
            />-->
            <q-btn
              push
              label="EXCEL"
              color="teal-7"
              icon="table_view"
              :loading="isDownloadingExcel"
              @click="confirmAction('EXCEL')"
            />
          </q-btn-group>
        </div>
      </div>
    </CardContainer>

    <!-- Lookup OR Detail -->
    <!--<CardContainer class="q-mt-sm">
      <div class="text-subtitle2 q-pa-sm q-pb-xs">Lookup OR Detail</div>
      <div class="row q-pa-sm q-gutter-sm items-end">
        <q-input
          outlined
          dense
          class="col-xs-12 col-md"
          label="OR Source"
          v-model="orDetail.orsource"
          @keyup.enter="lookupOrDetail"
        />
        <q-input
          outlined
          dense
          class="col-xs-12 col-md"
          label="OR Number"
          v-model="orDetail.ornumber"
          @keyup.enter="lookupOrDetail"
        />
        <q-btn
          push
          color="primary"
          icon="search"
          class="q-my-xs"
          label="Search"
          :loading="orDetail.loading"
          @click="lookupOrDetail"
        />
      </div>

      <div v-if="orDetail.error" class="q-pa-sm text-negative text-caption">
        {{ orDetail.error }}
      </div>
    </CardContainer>-->

    <!-- Posted OR dates table -->
    <q-table
      v-show="postedRows.length > 0"
      class="q-mt-sm"
      title="Posted Dates"
      :rows="postedRows"
      :columns="postedColumns"
      row-key="no"
      dense
      flat
      bordered
    />

    <!-- OR Detail full dialog -->
    <q-dialog v-model="orDetail.show" maximized>
      <q-card>
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6">
            OR Detail — {{ orDetail.orsource }} {{ orDetail.ornumber }}
          </div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-card-section class="q-pt-sm">
          <div class="text-subtitle2 q-mb-xs">Header</div>
          <div class="row q-gutter-xs text-caption q-mb-md">
            <div class="col-xs-12 col-md-4">
              <strong>Payee:</strong> {{ orDetail.head?.payee }}
            </div>
            <div class="col-xs-12 col-md-2">
              <strong>OR Date:</strong> {{ orDetail.head?.ordate }}
            </div>
            <div class="col-xs-12 col-md-2">
              <strong>Amount:</strong> {{ fmt(orDetail.head?.amount) }}
            </div>
            <div class="col-xs-12 col-md-2">
              <strong>Cash:</strong> {{ fmt(orDetail.head?.cash) }}
            </div>
            <div class="col-xs-12 col-md-2">
              <strong>Card:</strong> {{ fmt(orDetail.head?.card) }}
            </div>
            <div class="col-xs-12 col-md-2">
              <strong>Check:</strong> {{ fmt(orDetail.head?.chk) }}
            </div>
            <div class="col-xs-12 col-md-2">
              <strong>Net VAT:</strong> {{ fmt(orDetail.head?.netvat) }}
            </div>
            <div class="col-xs-12 col-md-2">
              <strong>VAT:</strong> {{ fmt(orDetail.head?.vat) }}
            </div>
            <div class="col-xs-12 col-md-2">
              <strong>VAT Income:</strong> {{ fmt(orDetail.head?.vatincome) }}
            </div>
            <div class="col-xs-12 col-md-2">
              <strong>VAT Rate:</strong> {{ orDetail.head?.vatrate }}
            </div>
            <div class="col-xs-12 col-md-2">
              <strong>Status:</strong> {{ orDetail.head?.orstatus }}
            </div>
            <div class="col-xs-12 col-md-2">
              <strong>Area:</strong> {{ orDetail.head?.areaid }}
            </div>
            <div class="col-xs-12 col-md-4">
              <strong>Contract #:</strong> {{ orDetail.head?.contractnumber }}
            </div>
          </div>

          <div class="text-subtitle2 q-mb-xs">Lots</div>
          <q-table
            dense
            flat
            bordered
            :rows="orDetail.lots"
            :columns="orDetailLotColumns"
            row-key="uid"
            class="q-mb-md"
          />

          <div class="text-subtitle2 q-mb-xs">Sundries</div>
          <q-table
            dense
            flat
            bordered
            :rows="orDetail.sundries"
            :columns="orDetailSundriesColumns"
            row-key="uid"
          />
        </q-card-section>
      </q-card>
    </q-dialog>

    <PrintoutStatus :dialog="printStatusDialog" />
  </PageWrapper>
</template>
