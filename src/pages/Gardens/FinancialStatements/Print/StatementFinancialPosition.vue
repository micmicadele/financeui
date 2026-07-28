<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import StatementFinancialPositionTable from './components/StatementFinancialPositionTable.vue';
import BranchAndCutoff from 'src/components/BranchAndCutoff.vue';
import ChoicesDialog from './components/ChoicesDialog.vue';
import { useQuasar, SessionStorage } from 'quasar';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { onMounted, reactive, ref, watch } from 'vue';
import { useNotify } from 'src/hooks/useNotify';
import { useSFPStore } from 'src/stores/gardens/FinancialStatement/print-store/sfp-store';
import { FinancialPosition } from './constants/interface';
import { printPopUp } from 'src/hooks/usePopUp';

const $q = useQuasar();
const { pageLoading, warning } = useNotify();
const authStore = useAuthStore();
const sfpStore = useSFPStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const sfpTable = ref<FinancialPosition[]>([]);
const company = SessionStorage.getItem('company');
const loading = ref(false);
const showTable = ref(false);

const dialog = reactive({
  show: false,
  choice: '',
  branch_code: '',
  action: {},
});

const formdata = reactive({
  choice: 0,
  dvno: '',
  branch_code: '',
  company: '',
  dateFrom: '',
});

const getBranchAccess = async () => {
  const response = await authStore.getBranchAccess(
    currentUser.user.EmpId,
    company
  );

  optionBranch.options = optionBranch.optionClone = response;

  loading.value = false;
  return;
};

onMounted(async () => {
  await getBranchAccess();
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
  model: formdata,
});

const handleFetching = async () => {
  const branchCode = formdata?.branch_code.trim();
  const cutoffDate = formdata?.dateFrom;
  const response = await sfpStore.extractStatementOfFinancialPosition(
    branchCode,
    cutoffDate
  );
  // UI-1: the store can no longer return a bare `[]` on error (see sfp-store.ts),
  // but guard the destructure anyway in case of an unexpected response shape.
  const { message = '', list = [] } = response ?? {};
  if (list.length > 0) {
    sfpTable.value = list.map((data: FinancialPosition) => {
      return {
        acctcode: data?.acctcode,
        acctname: data?.acctname,
        sched: data?.sched,
      };
    });

    // UI-4: opening the print popup is now an explicit step here (only after
    // a successful fetch that returned rows), instead of being a hidden side
    // effect inside the store's fetch method.
    await sfpStore.printAssetFinancialPosition(branchCode, cutoffDate);
  } else {
    sfpTable.value = [];
    $q.notify({
      message: message,
      type: 'negative',
    });
  }

  showTable.value = true;
};

const handleprint = async () => {
  // UI-5 (documented, not changed): `company` below is a local variable that
  // shadows the module-level `company` read from
  // `SessionStorage.getItem('company')` at the top of this file. Because it's
  // always initialized to '', the CREMATORY/MORTUARY guards right after it can
  // never be true — they are currently dead code. To make them effective,
  // remove this local declaration so the SessionStorage-derived `company` is
  // used instead. Left as-is per product decision.
  let company = '';
  let chkdate = new Date(formdata?.dateFrom);

  // UI-3: reset the dialog choice on every print attempt. Previously, on a
  // non-December date the ChoicesDialog was skipped and printing() ran
  // directly using whatever `dialog.choice` was left over from a *previous*
  // print (e.g. a stale "2" from an earlier December "AFTER CLOSING" pick),
  // silently selecting the wrong report/URL in printing().
  dialog.choice = '';

  // CHECK FIELDS IF EMPTY
  if (!formdata.branch_code) {
    $q.notify({
      message: 'Please select branch!',
      type: 'negative',
    });
    loading.value = false;
    return;
  }
  if (!formdata.dateFrom) {
    $q.notify({
      message: 'Please select date!',
      type: 'negative',
    });
    loading.value = false;
    return;
  }

  if (company == 'CREMATORY') {
    $q.notify({
      message: 'CREMATORY IS NOT YET UP!',
      type: 'negative',
    });
    loading.value = false;
    return;
  } else if (company == 'MORTUARY') {
    $q.notify({
      message: 'MORTUARY IS NOT YET UP!',
      type: 'negative',
    });
    loading.value = false;
    return;
  }

  if (chkdate.getMonth() == 11 && chkdate.getFullYear() >= 2017) {
    dialog.show = true;
    dialog.branch_code = formdata.branch_code.trim();
    dialog.action = printing;
  } else {
    printing();
  }
};

const printing = async () => {
  loading.value = true;

  let pdf_name = '';
  let url = '';

  switch (dialog.choice) {
    case '1':
      pdf_name = `BALANCE_SHEET_LE1_${formdata.dateFrom}`;
      url = `/financial-position/liabilities/balsheet_liabities_print1/${formdata.branch_code.trim()}/${
        formdata.dateFrom
      }`;
      break;
    case '2':
      pdf_name = `BALANCE_SHEET_LE1_${formdata.dateFrom}`;
      url = `/financial-position/liabilities/balsheet_liabities_print2/${formdata.branch_code.trim()}/${
        formdata.dateFrom
      }`;
      break;
    case '3':
      pdf_name = `BALANCE_SHEET_LE1_${formdata.dateFrom}`;
      url = `/financial-position/liabilities/balsheet_liabities_print3/${formdata.branch_code.trim()}/${
        formdata.dateFrom
      }`;
      break;
    default:
      pdf_name = `BALANCE_SHEET_(LIABILITIES_AND_EQUITY)_${formdata.dateFrom}`;
      url = `/financial-position/liabilities/balsheet_liabities_print/${formdata.branch_code.trim()}/${
        formdata.dateFrom
      }`;
      break;
  }

  try {
    const response = await sfpStore.printLialibitiesFinancialPosition(url);
    const { responseURL: formurl } = response.request;

    const win = printPopUp(pdf_name, formurl);

    if (win && typeof win.focus === 'function') {
      win.focus();
    } else {
      warning(
        'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
      );
    }
  } catch (e: unknown) {
    // UI-7: `e.response.data.message` assumed an Axios HTTP error shape; a
    // network/timeout error (no `e.response`) would throw again inside this
    // catch block. Narrow safely and fall back to a generic message.
    const message =
      e instanceof Error && 'response' in e
        ? (e as { response?: { data?: { message?: string } } }).response
            ?.data?.message
        : undefined;
    $q.notify({
      message: message ?? 'Printing has failed.',
      type: 'negative',
    });
  }

  handleFetching();
  loading.value = false;
};

const printSched = async (acctcode: string) => {
  loading.value = true;

  let url = '';
  let pdf_name = 'SCHEDULE_' + acctcode;

  switch (dialog.choice) {
    case '1':
      url = `/financial-position/scheduled/balsheet_scheduled1/${formdata.branch_code.trim()}/${
        formdata.dateFrom
      }/${acctcode}`;
      break;

    case '2':
      url = `/financial-position/scheduled/balsheet_scheduled2/${formdata.branch_code.trim()}/${
        formdata.dateFrom
      }/${acctcode}`;
      break;
    case '3':
      $q.notify({
        message: 'BALANCE SHEET SHCEDULRED IS NOT YET UP!',
        type: 'negative',
      });

      // UI-6: previously fell through to the try/await block below with an
      // empty `url`, firing a request to `api.get('')`. Bail out here instead.
      // M4: choice 3 (consolidated) was never ported from legacy on the API side --
      // see kerby_routes.php's scheduled route group, which has no route for it
      // ("WALA AKONG LEGACY NG BALSHEET 3"). This notify+return is the correct
      // behavior until that schedule variant is implemented.
      loading.value = false;
      return;
    default:
      url = `/financial-position/scheduled/balsheet_scheduled/${formdata.branch_code.trim()}/${
        formdata.dateFrom
      }/${acctcode}`;
      break;
  }

  try {
    const response = await sfpStore.printBalSheetScheduled(url);
    const { responseURL: formurl } = response.request;

    const win = printPopUp(pdf_name, formurl);

    if (win && typeof win.focus === 'function') {
      win.focus();
    } else {
      warning(
        'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
      );
    }
  } catch (e: unknown) {
    // UI-7: same narrowing as printing() above — avoid throwing again on a
    // non-Axios-shaped error.
    const message =
      e instanceof Error && 'response' in e
        ? (e as { response?: { data?: { message?: string } } }).response
            ?.data?.message
        : undefined;
    $q.notify({
      message: message ?? 'Printing has failed.',
      type: 'negative',
    });
  }

  loading.value = false;
};

// UI-2 (documented, not changed): the "Add"/"Delete" VP-schedule buttons in
// StatementFinancialPositionTable.vue emit `show` -> this handler, which only
// assigns `formdata.choice`. It never calls `sfpStore.modifyRecord`, so
// clicking either button sends no request — the feature is currently inert.
// Additionally, this screen has no `dvno` input field, so `formdata.dvno` is
// always '' and could not be submitted meaningfully even if the call were
// wired up (the modify API also now requires a valid dvno/choice/brcode/
// dateFrom per the API-7 validation added to modifyRecord()).
// To activate this feature: capture a DV number (e.g. a prompt dialog or a
// selected table row), then call
// `sfpStore.modifyRecord({ brcode: formdata.branch_code, dateFrom: formdata.dateFrom, dvno, choice })`
// and refresh the table via `handleFetching()` on success. Left as-is per
// product decision.
const showModify = (choice: number) => {
  formdata.choice = choice;
};

const confirmAction = (type: string) => {
  $q.dialog({
    title: 'Print',
    message: 'Are you sure you want to print this?',
    persistent: true,
    ok: {
      label: 'Yes',
      color: 'primary',
    },
    cancel: {
      label: 'No',
      color: 'negative',
    },
  }).onOk(() => {
    if (type == 'print') {
      handleprint();
    }
  });
};
</script>

<template>
  <PageWrapper>
    <PageTitle />

    <CardContainer>
      <div class="row">
        <BranchAndCutoff
          :data="formdata"
          :branchLoading="loading"
          :optionBranch="optionBranch"
        />
      </div>
      <div align="right" class="q-gutter-md">
        <q-btn
          class="col q-ma-sm"
          label="PRINT"
          color="cyan-7"
          icon="print"
          :disable="loading"
          @click="confirmAction('print')"
        >
          <q-tooltip> PRINT ALL </q-tooltip>
        </q-btn>
      </div>
    </CardContainer>

    <StatementFinancialPositionTable
      v-show="showTable"
      :data="sfpTable"
      @print="printSched"
      @printall="handleprint"
      @show="showModify"
    />
  </PageWrapper>

  <ChoicesDialog :dialog="dialog" />
</template>
