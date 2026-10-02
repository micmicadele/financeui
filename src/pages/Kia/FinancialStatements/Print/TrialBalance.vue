<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import SelectFilter from 'src/components/SelectFilter.vue';
import { ref, reactive, onMounted, watch } from 'vue';
import { useQuasar } from 'quasar';
import useAuthStore from 'src/stores/auth-user/auth-user';
import useFSStore from 'src/stores/kia/FinancialStatement/print-store/gl-transaction';
import useTrialBalanceStore from 'src/stores/kia/FinancialStatement/print-store/trial-balance';
import type {
  TrialBalanceRow,
  TrialBalanceTotals,
} from 'src/stores/kia/FinancialStatement/print-store/trial-balance';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';

const $q = useQuasar();
const authStore = useAuthStore();
const { danger, warning, pageLoading } = useNotify();
const currentUser = authStore.getSessionStorage() as ICurrentUser;

const fsStore = useFSStore();
const tbStore = useTrialBalanceStore();

const loading = ref(false);

const formData = reactive({
  brcode: '',
  cutoffdate: '',
});

const result = reactive<{
  posted: boolean | null;
  rows: TrialBalanceRow[];
  totals: TrialBalanceTotals | null;
  balanced: boolean | null;
  notPostedMessage: string;
}>({
  posted: null,
  rows: [],
  totals: null,
  balanced: null,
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

const fetchData = async () => {
  if (!validate()) return;

  loading.value = true;
  // Clear previous result
  result.posted = null;
  result.rows = [];
  result.totals = null;
  result.balanced = null;
  result.notPostedMessage = '';

  const res = await tbStore.getChart({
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
    result.notPostedMessage = (
      res.data as { posted: false; message: string }
    ).message;
    return;
  }

  const data = (res.data as { posted: true; data: typeof result }).data;
  result.posted = true;
  result.rows = data.rows as TrialBalanceRow[];
  result.totals = data.totals as TrialBalanceTotals;
  result.balanced = data.balanced as boolean;
};

const printPdf = () => {
  if (!validate()) return;

  const res = tbStore.printTrialBalance(formData.brcode, formData.cutoffdate);
  if (!res.ok) {
    danger(res.error);
    return;
  }

  const win = printPopUp('trial-balance', res.data.url);
  if (!win) {
    warning(
      'Printing has failed. Check your pop-up blocker settings to allow pop-ups from this site.'
    );
  }
};

const confirmPrint = () => {
  $q.dialog({
    title: 'Print Trial Balance?',
    message: 'Would you like to proceed?',
    persistent: true,
    ok: { label: 'Yes', color: 'black' },
    cancel: { label: 'No', color: 'grey-8' },
  }).onOk(() => printPdf());
};

const fmt = (v: number) =>
  v.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row q-col-gutter-sm q-mb-md">
        <SelectFilter
          design="col-xs-12 col-md-5 q-px-sm"
          :optionProps="optionBranch"
          :action="(branch: BranchArray) => (formData.brcode = String(branch.brcode))"
          icon="location_on"
          :single="false"
          :loading="loading"
        />

        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-4 q-px-sm"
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

        <q-btn
          class="col-xs-12 col-md q-px-sm q-mx-sm q-my-md"
          push
          label="LOAD"
          color="primary"
          icon="search"
          :loading="loading"
          @click="fetchData"
        />
        <q-btn
          class="col-xs-12 col-md q-px-sm q-mx-sm q-my-md"
          push
          label="PRINT"
          color="black"
          outline
          icon="print"
          :disable="result.posted !== true"
          @click="confirmPrint"
        />
      </div>

      <q-banner
        v-if="result.posted === false"
        class="bg-warning text-white q-mb-md"
        inline-actions
        rounded
      >
        <template #avatar>
          <q-icon name="warning" color="white" />
        </template>
        {{ result.notPostedMessage }}
      </q-banner>

      <q-banner
        v-if="result.posted === true"
        :class="result.balanced ? 'bg-positive' : 'bg-negative'"
        class="text-white q-mb-md"
        inline-actions
        rounded
      >
        <template #avatar>
          <q-icon
            :name="result.balanced ? 'check_circle' : 'error'"
            color="white"
          />
        </template>
        {{
          result.balanced
            ? 'Balanced — ending debits equal ending credits.'
            : 'Out of Balance — ending debits do not equal ending credits.'
        }}
      </q-banner>

      <div v-if="result.posted === true" class="overflow-auto">
        <table
          class="full-width"
          style="border-collapse: collapse; font-size: 12px"
        >
          <thead>
            <!-- Row 1: group labels -->
            <tr class="bg-grey-4">
              <th rowspan="2" style="padding: 4px 8px; border: 1px solid #ccc">
                #
              </th>
              <th
                rowspan="2"
                style="
                  padding: 4px 8px;
                  border: 1px solid #ccc;
                  text-align: left;
                "
              >
                Acct Code
              </th>
              <th
                rowspan="2"
                style="
                  padding: 4px 8px;
                  border: 1px solid #ccc;
                  text-align: left;
                "
              >
                Account Name
              </th>
              <th
                colspan="2"
                style="
                  padding: 4px 8px;
                  border: 1px solid #ccc;
                  text-align: center;
                "
              >
                Beginning Balance
              </th>
              <th
                colspan="2"
                style="
                  padding: 4px 8px;
                  border: 1px solid #ccc;
                  text-align: center;
                "
              >
                Cash Receipts / Sales Journal
              </th>
              <th
                colspan="2"
                style="
                  padding: 4px 8px;
                  border: 1px solid #ccc;
                  text-align: center;
                "
              >
                Voucher / Check Register Book
              </th>
              <th
                colspan="2"
                style="
                  padding: 4px 8px;
                  border: 1px solid #ccc;
                  text-align: center;
                "
              >
                Journal Voucher
              </th>
              <th
                colspan="2"
                style="
                  padding: 4px 8px;
                  border: 1px solid #ccc;
                  text-align: center;
                "
              >
                Ending Balance
              </th>
            </tr>
            <!-- Row 2: Debit / Credit under each group -->
            <tr class="bg-grey-3">
              <th style="padding: 4px 8px; border: 1px solid #ccc">Debit</th>
              <th style="padding: 4px 8px; border: 1px solid #ccc">Credit</th>
              <th style="padding: 4px 8px; border: 1px solid #ccc">Debit</th>
              <th style="padding: 4px 8px; border: 1px solid #ccc">Credit</th>
              <th style="padding: 4px 8px; border: 1px solid #ccc">Debit</th>
              <th style="padding: 4px 8px; border: 1px solid #ccc">Credit</th>
              <th style="padding: 4px 8px; border: 1px solid #ccc">Debit</th>
              <th style="padding: 4px 8px; border: 1px solid #ccc">Credit</th>
              <th style="padding: 4px 8px; border: 1px solid #ccc">Debit</th>
              <th style="padding: 4px 8px; border: 1px solid #ccc">Credit</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(row, idx) in result.rows"
              :key="row.acctcode"
              :class="idx % 2 === 0 ? '' : 'bg-grey-1'"
            >
              <td
                style="
                  padding: 2px 8px;
                  text-align: center;
                  border-bottom: 1px solid #eee;
                "
              >
                {{ idx + 1 }}
              </td>
              <td style="padding: 2px 8px; border-bottom: 1px solid #eee">
                {{ row.acctcode }}
              </td>
              <td style="padding: 2px 8px; border-bottom: 1px solid #eee">
                {{ row.acctname }}
              </td>
              <td
                style="
                  padding: 2px 8px;
                  text-align: right;
                  border-bottom: 1px solid #eee;
                "
              >
                {{ fmt(row.beg_debit) }}
              </td>
              <td
                style="
                  padding: 2px 8px;
                  text-align: right;
                  border-bottom: 1px solid #eee;
                "
              >
                {{ fmt(row.beg_credit) }}
              </td>
              <td
                style="
                  padding: 2px 8px;
                  text-align: right;
                  border-bottom: 1px solid #eee;
                "
              >
                {{ fmt(row.crj_debit) }}
              </td>
              <td
                style="
                  padding: 2px 8px;
                  text-align: right;
                  border-bottom: 1px solid #eee;
                "
              >
                {{ fmt(row.crj_credit) }}
              </td>
              <td
                style="
                  padding: 2px 8px;
                  text-align: right;
                  border-bottom: 1px solid #eee;
                "
              >
                {{ fmt(row.crb_debit) }}
              </td>
              <td
                style="
                  padding: 2px 8px;
                  text-align: right;
                  border-bottom: 1px solid #eee;
                "
              >
                {{ fmt(row.crb_credit) }}
              </td>
              <td
                style="
                  padding: 2px 8px;
                  text-align: right;
                  border-bottom: 1px solid #eee;
                "
              >
                {{ fmt(row.jv_debit) }}
              </td>
              <td
                style="
                  padding: 2px 8px;
                  text-align: right;
                  border-bottom: 1px solid #eee;
                "
              >
                {{ fmt(row.jv_credit) }}
              </td>
              <td
                style="
                  padding: 2px 8px;
                  text-align: right;
                  border-bottom: 1px solid #eee;
                  font-weight: 600;
                "
              >
                {{ fmt(row.end_debit) }}
              </td>
              <td
                style="
                  padding: 2px 8px;
                  text-align: right;
                  border-bottom: 1px solid #eee;
                  font-weight: 600;
                "
              >
                {{ fmt(row.end_credit) }}
              </td>
            </tr>
          </tbody>
          <tfoot v-if="result.totals">
            <tr class="bg-grey-3" style="font-weight: bold">
              <td
                colspan="3"
                style="
                  padding: 4px 8px;
                  border-top: 2px solid #333;
                  text-align: right;
                "
              >
                TOTAL
              </td>
              <td
                style="
                  padding: 4px 8px;
                  border-top: 2px solid #333;
                  text-align: right;
                "
              >
                {{ fmt(result.totals.beg_debit) }}
              </td>
              <td
                style="
                  padding: 4px 8px;
                  border-top: 2px solid #333;
                  text-align: right;
                "
              >
                {{ fmt(result.totals.beg_credit) }}
              </td>
              <td
                style="
                  padding: 4px 8px;
                  border-top: 2px solid #333;
                  text-align: right;
                "
              >
                {{ fmt(result.totals.crj_debit) }}
              </td>
              <td
                style="
                  padding: 4px 8px;
                  border-top: 2px solid #333;
                  text-align: right;
                "
              >
                {{ fmt(result.totals.crj_credit) }}
              </td>
              <td
                style="
                  padding: 4px 8px;
                  border-top: 2px solid #333;
                  text-align: right;
                "
              >
                {{ fmt(result.totals.crb_debit) }}
              </td>
              <td
                style="
                  padding: 4px 8px;
                  border-top: 2px solid #333;
                  text-align: right;
                "
              >
                {{ fmt(result.totals.crb_credit) }}
              </td>
              <td
                style="
                  padding: 4px 8px;
                  border-top: 2px solid #333;
                  text-align: right;
                "
              >
                {{ fmt(result.totals.jv_debit) }}
              </td>
              <td
                style="
                  padding: 4px 8px;
                  border-top: 2px solid #333;
                  text-align: right;
                "
              >
                {{ fmt(result.totals.jv_credit) }}
              </td>
              <td
                style="
                  padding: 4px 8px;
                  border-top: 2px solid #333;
                  text-align: right;
                "
                :class="result.balanced ? 'text-positive' : 'text-negative'"
              >
                {{ fmt(result.totals.end_debit) }}
              </td>
              <td
                style="
                  padding: 4px 8px;
                  border-top: 2px solid #333;
                  text-align: right;
                "
                :class="result.balanced ? 'text-positive' : 'text-negative'"
              >
                {{ fmt(result.totals.end_credit) }}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div
        v-if="result.posted === null && !loading"
        class="text-center text-grey-6 q-py-xl"
      >
        <q-icon name="account_balance_wallet" size="48px" />
        <div class="q-mt-sm">
          Select a branch and cut-off date, then click <strong>LOAD</strong>.
        </div>
      </div>
    </CardContainer>
  </PageWrapper>
</template>
