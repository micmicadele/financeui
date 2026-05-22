<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useCRJStore } from 'src/stores/gardens/AccountsReceivable/CRJ/crj-store';
import { SessionStorage, useQuasar } from 'quasar';
import DateRangeAndBranch from 'src/components/AccountsReceivable/DateRangeAndBranch.vue';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';
import PrintoutStatus from 'src/components/Dialogs/PrintoutStatus.vue';

// ── Setup ──────────────────────────────────────────────────────────────────

const crjStore = useCRJStore();
const { warning, danger, pageLoading, success } = useNotify();
const authStore = useAuthStore();
const $q = useQuasar();
const currentUser = authStore.getSessionStorage() as ICurrentUser;
const company = SessionStorage.getItem('company') as string | null;

// ── State ──────────────────────────────────────────────────────────────────

const crjData = reactive({
  branch_code: '',
  dateFrom: '',
  dateTo: '',
  contract_no: '',
});

const loading = ref(true);

const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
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

// ── Lifecycle ──────────────────────────────────────────────────────────────

onMounted(async () => {
  const branches = await authStore.getBranchAccess(
    currentUser.user.EmpId,
    company
  );
  optionBranch.options = optionBranch.optionClone = branches;
  loading.value = false;
});

watch(loading, (isLoading) => {
  pageLoading(isLoading);
});

// ── Helpers ────────────────────────────────────────────────────────────────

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

// ── Actions ────────────────────────────────────────────────────────────────

async function extractCRJ() {
  const result = await crjStore.extractCrj(buildDateRangeParams());
  result.ok ? success('Extract Successful') : danger(result.error);
  loading.value = false;
}

async function postCRJ() {
  const result = await crjStore.postCrj(buildPostParams());
  result.ok ? success('Post Successful') : danger(result.error);
  loading.value = false;
}

async function unpostCRJ() {
  const result = await crjStore.unpostCrj(buildPostParams());
  result.ok ? success('Unpost Successful') : danger(result.error);
  loading.value = false;
}

async function printCRJ() {
  const targets = crjStore.buildPrintTargets(buildDateRangeParams());
  printStatusDialog.data = targets.map((target) => ({
    printout: target.name,
    status: openPrintWindow(target),
  }));
  printStatusDialog.show = true;
  loading.value = false;
}

// ── Action dispatch ────────────────────────────────────────────────────────

type ActionType = 'EXTRACT' | 'PRINT' | 'POST' | 'UNPOST';

const ACTION_CONFIG: Record<
  ActionType,
  { title: string; message: string; action: () => Promise<void> }
> = {
  EXTRACT: {
    title: 'Extract Confirmation',
    message: 'Are you sure you want to extract?',
    action: extractCRJ,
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
            <q-btn
              push
              label="EXTRACT"
              color="white-7"
              class="text-black"
              icon="eject"
              @click="confirmAction('EXTRACT')"
            />
            <q-btn
              push
              label="PRINT"
              color="cyan-7"
              icon="print"
              @click="confirmAction('PRINT')"
            />
            <q-btn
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
            />
          </q-btn-group>
        </div>
      </div>
    </CardContainer>

    <PrintoutStatus :dialog="printStatusDialog" />
  </PageWrapper>
</template>
