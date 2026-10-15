<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import SelectFilter from 'src/components/SelectFilter.vue';
import StatementFinancialPositionTable from './components/FinancialPositionTable.vue';
import { ref, reactive, onMounted, watch } from 'vue';
import { useQuasar } from 'quasar';
import useAuthStore from 'src/stores/auth-user/auth-user';
import useFSStore from 'src/stores/ventures/FinancialStatement/gl-transaction.js';
import useVenturesSFPStore from 'src/stores/ventures/FinancialStatement/financial-position-statement-store.js';
import type {
  PositionRow,
  PositionTotals,
} from 'src/stores/ventures/FinancialStatement/financial-position-statement-store';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';

const $q = useQuasar();
const authStore = useAuthStore();
const { danger, warning, pageLoading } = useNotify();
const currentUser = authStore.getSessionStorage() as ICurrentUser;

const fsStore = useFSStore();
const sfpStore = useVenturesSFPStore();

const POP_UP_BLOCKED_MESSAGE =
  'Printing has failed. Check your pop-up blocker settings to allow pop-ups from this site.';

const loading = ref(false);

const formData = reactive({
  brcode: '',
  cutoffdate: '',
});

const result = reactive<{
  posted: boolean | null;
  rows: PositionRow[];
  totals: PositionTotals | null;
  balanced: boolean;
  openingBalanced: boolean;
  notPostedMessage: string;
}>({
  posted: null,
  rows: [],
  totals: null,
  balanced: true,
  openingBalanced: true,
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
  result.balanced = true;
  result.openingBalanced = true;
  result.notPostedMessage = '';
};

const fetchData = async () => {
  if (!validate()) return;

  loading.value = true;
  resetResult();

  const res = await sfpStore.getChart({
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
  result.balanced = res.data.balanced;
  result.openingBalanced = res.data.opening_balanced;
};

const printPdf = () => {
  if (!validate()) return;

  const res = sfpStore.printStatementOfFinancialPosition(
    formData.brcode,
    formData.cutoffdate
  );
  if (!res.ok) {
    danger(res.error);
    return;
  }

  if (!printPopUp('statement-of-financial-position', res.data.url)) {
    warning(POP_UP_BLOCKED_MESSAGE);
  }
};

const confirmPrint = () => {
  $q.dialog({
    title: 'Print Statement of Financial Position?',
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
              color="black"
              outline
              icon="print"
              :disable="result.posted !== true"
              @click="confirmPrint"
            />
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
        v-if="result.posted === true && !result.balanced"
        class="bg-negative text-white q-mb-md"
        rounded
      >
        <template #avatar>
          <q-icon name="error" color="white" />
        </template>
        Total assets do not equal total liabilities and equity as of the cut-off
        date. Review the general ledger before relying on this statement.
      </q-banner>

      <q-banner
        v-if="result.posted === true && !result.openingBalanced"
        class="bg-orange-8 text-white q-mb-md"
        rounded
      >
        <template #avatar>
          <q-icon name="info" color="white" />
        </template>
        The beginning-of-year column does not balance. The opening general
        ledger entries for this branch are out of balance.
      </q-banner>

      <StatementFinancialPositionTable
        v-if="result.posted === true && result.totals"
        :rows="result.rows"
        :totals="result.totals"
      />

      <div
        v-if="result.posted === null && !loading"
        class="text-center text-grey-6 q-py-xl"
      >
        <q-icon name="account_balance" size="48px" />
        <div class="q-mt-sm">
          Select a branch and cut-off month, then click <strong>LOAD</strong>.
        </div>
      </div>
    </CardContainer>
  </PageWrapper>
</template>
