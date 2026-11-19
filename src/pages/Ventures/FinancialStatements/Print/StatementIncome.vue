<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import SelectFilter from 'src/components/SelectFilter.vue';
import StatementIncomeTable from './components/StatementIncomeTable.vue';
import { ref, reactive, onMounted, watch } from 'vue';
import { useQuasar } from 'quasar';
import useAuthStore from 'src/stores/auth-user/auth-user';
import useFSStore from 'src/stores/ventures/FinancialStatement/gl-transaction.js';
import useVenturesSOIStore from 'src/stores/ventures/FinancialStatement/statement-of-income-store.js';
import useVenturesUGPStore from 'src/stores/ventures/FinancialStatement/upg-store.js';
import type {
  IncomeStatementRow,
  IncomeStatementTotals,
} from 'src/stores/ventures/FinancialStatement/statement-of-income-store.js';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';

const $q = useQuasar();
const authStore = useAuthStore();
const { danger, warning, pageLoading } = useNotify();
const currentUser = authStore.getSessionStorage() as ICurrentUser;

const fsStore = useFSStore();
const soiStore = useVenturesSOIStore();
const ugpStore = useVenturesUGPStore();

const POP_UP_BLOCKED_MESSAGE =
  'Printing has failed. Check your pop-up blocker settings to allow pop-ups from this site.';

const loading = ref(false);

const formData = reactive({
  brcode: '',
  cutoffdate: '',
});

const result = reactive<{
  posted: boolean | null;
  rows: IncomeStatementRow[];
  totals: IncomeStatementTotals | null;
  unposted: string[];
  notPostedMessage: string;
}>({
  posted: null,
  rows: [],
  totals: null,
  unposted: [],
  notPostedMessage: '',
});

const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'brloc',
  optionValue: 'brcode',
  key: 'brcode',
  model: formData,
});

const loadBranches = async () => {
  const response = await fsStore.getBranch(
    currentUser.user.brcode,
    currentUser.user.EmpId
  );
  optionBranch.options = optionBranch.optionClone = response;

  if (response && response.length > 0) {
    const userBranch = response.find(
      (b: BranchArray) =>
        String(b.brcode).trim() === String(currentUser.user.brcode).trim()
    );
    formData.brcode = userBranch ? userBranch.brcode : response[0].brcode;
  }
};

onMounted(async () => {
  loading.value = true;
  await loadBranches();
  loading.value = false;
});

watch(
  () => loading.value,
  (v) => pageLoading(v)
);

const validate = (): boolean => {
  if (!formData.brcode || !formData.cutoffdate) {
    danger('Please complete all fields.');
    return false;
  }
  return true;
};

const resetResult = () => {
  result.posted = null;
  result.rows = [];
  result.totals = null;
  result.unposted = [];
  result.notPostedMessage = '';
};

const fetchData = async () => {
  if (!validate()) return;

  loading.value = true;
  resetResult();

  const res = await soiStore.getChart({
    brcode: formData.brcode,
    cutoffdate: formData.cutoffdate,
  });

  loading.value = false;

  if (!res.ok) {
    danger(res.error);
    return;
  }

  if (!res.data.posted) {
    result.posted = false;
    result.notPostedMessage = res.data.message;
    return;
  }

  result.posted = true;
  result.rows = res.data.rows;
  result.totals = res.data.totals;
  result.unposted = res.data.unposted;
};

const printPdf = () => {
  if (!validate()) return;

  const res = soiStore.printStatementOfIncome(
    formData.brcode,
    formData.cutoffdate
  );
  if (!res.ok) {
    danger(res.error);
    return;
  }

  if (!printPopUp('statement-of-income', res.data.url)) {
    warning(POP_UP_BLOCKED_MESSAGE);
  }
};

// UGP is a supporting schedule: it explains the unearned part of installment
// gross profit but never changes the income-statement lines above.
const printUgp = async () => {
  if (!validate()) return;
  const [year, month] = formData.cutoffdate.split('-');
  const win = printPopUp(
    `Statement-of-Income ${formData.brcode}_${Number(month)}_${year}`,
    'about:blank'
  );
  loading.value = true;
  let pdfUrl: string | undefined;
  if (!win) {
    warning(
      'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
    );
    return;
  }

  const response = await ugpStore.getPrintUrl(
    formData.brcode,
    Number(month),
    year,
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
};

const confirmPrint = () => {
  $q.dialog({
    title: 'Print Statement of Income?',
    message: 'Would you like to proceed?',
    persistent: true,
    ok: { label: 'Yes', color: 'black' },
    cancel: { label: 'No', color: 'grey-8' },
  }).onOk(() => printPdf());
};
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row q-col-gutter-sm q-mb-md">
        <SelectFilter
          design="col-xs-12 col-md-6 q-px-sm"
          :optionProps="optionBranch"
          :action="(branch: BranchArray) => (formData.brcode = String(branch.brcode))"
          icon="location_on"
          :single="false"
          :loading="loading"
        />

        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-6 q-px-sm"
          label="Cut-off Month"
          v-model="formData.cutoffdate"
          :loading="loading"
          hint="Year-Month, e.g. 2024-06"
        >
          <template #prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  v-model="formData.cutoffdate"
                  mask="YYYY-MM"
                  default-view="Months"
                  emit-immediately
                >
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>

        <div class="q-gutter-y-md column items-end col-12 q-px-sm">
          <q-btn-group push>
            <q-btn
              push
              label="EXTRACT"
              color="primary"
              icon="system_update_alt"
              :loading="loading"
              @click="fetchData"
            />
            <q-btn
              push
              label="PRINT"
              color="blue"
              outline
              icon="print"
              :disable="result.posted !== true"
              @click="confirmPrint"
            />
            <!-- <q-btn
              push
              label="UGP SCHEDULE"
              color="cyan-7"
              outline
              icon="description"
              :disable="result.posted !== true"
              @click="printUgp"
            >
              <q-tooltip> Unearned Gross Profit supporting schedule </q-tooltip>
            </q-btn> -->
          </q-btn-group>
        </div>
      </div>

      <q-banner
        v-if="result.posted === false"
        class="bg-warning text-white q-mb-md"
        rounded
      >
        <template #avatar>
          <q-icon name="warning" color="white" />
        </template>
        {{ result.notPostedMessage }}
      </q-banner>

      <q-banner
        v-if="result.posted === true && result.unposted.length > 0"
        class="bg-orange-8 text-white q-mb-md"
        rounded
      >
        <template #avatar>
          <q-icon name="info" color="white" />
        </template>
        Year-to-date figures may be incomplete. Not yet posted:
        {{ result.unposted.join(', ') }}
      </q-banner>

      <StatementIncomeTable
        v-if="result.posted === true && result.totals"
        :rows="result.rows"
        :totals="result.totals"
      />

      <div
        v-if="result.posted === null && !loading"
        class="text-center text-grey-6 q-py-xl"
      >
        <q-icon name="account_balance_wallet" size="48px" />
        <div class="q-mt-sm">
          Select a branch and cut-off month, then click <strong>LOAD</strong>.
        </div>
      </div>
    </CardContainer>
  </PageWrapper>
</template>
