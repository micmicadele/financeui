<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import SelectFilter from 'src/components/SelectFilter.vue';
import DirectCostTable from './components/DirectCostTable.vue';
import { ref, reactive, onMounted, watch } from 'vue';
import { useQuasar } from 'quasar';
import useAuthStore from 'src/stores/auth-user/auth-user';
import useFSStore from 'src/stores/kia/FinancialStatement/print-store/gl-transaction';
import useKiaDirectCostStore from 'src/stores/kia/FinancialStatement/print-store/direct-cost-store';
import type {
  CostAmounts,
  CostSchedule,
} from 'src/stores/kia/FinancialStatement/print-store/direct-cost-store';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';

const $q = useQuasar();
const authStore = useAuthStore();
const { danger, warning, pageLoading } = useNotify();
const currentUser = authStore.getSessionStorage() as ICurrentUser;

const fsStore = useFSStore();
const directCostStore = useKiaDirectCostStore();

const POP_UP_BLOCKED_MESSAGE =
  'Printing has failed. Check your pop-up blocker settings to allow pop-ups from this site.';

const loading = ref(false);

const formData = reactive({
  brcode: '',
  cutoffdate: '',
});

const result = reactive<{
  posted: boolean | null;
  schedules: CostSchedule[];
  grand: CostAmounts | null;
  unposted: string[];
  notPostedMessage: string;
}>({
  posted: null,
  schedules: [],
  grand: null,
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
  result.schedules = [];
  result.grand = null;
  result.unposted = [];
  result.notPostedMessage = '';
};

const fetchData = async () => {
  if (!validate()) return;

  loading.value = true;
  resetResult();

  const res = await directCostStore.getChart({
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
  result.schedules = res.data.data.schedules;
  result.grand = res.data.data.grand;
  result.unposted = res.data.data.unposted;
};

const printPdf = () => {
  if (!validate()) return;

  const res = directCostStore.printDirectCost(
    formData.brcode,
    formData.cutoffdate
  );
  if (!res.ok) {
    danger(res.error);
    return;
  }

  if (!printPopUp('direct-cost', res.data.url)) {
    warning(POP_UP_BLOCKED_MESSAGE);
  }
};

const confirmPrint = () => {
  $q.dialog({
    title: 'Print Cost of Sales schedule?',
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
          design="col-xs-12 col-md-4 q-px-sm"
          :optionProps="optionBranch"
          :action="(branch: BranchArray) => (formData.brcode = String(branch.brcode))"
          icon="location_on"
          :single="false"
          :loading="loading"
        />

        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-3 q-px-sm"
          label="Cut-off Month"
          v-model="formData.cutoffdate"
          :loading="loading"
          hint="Year-Month, e.g. 2026-09"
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

        <div class="col-xs-12 col-md-5 q-px-sm flex items-center q-gutter-x-sm">
          <q-btn
            push
            label="LOAD"
            color="primary"
            icon="search"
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

      <DirectCostTable
        v-if="result.posted === true && result.grand"
        :schedules="result.schedules"
        :grand="result.grand"
      />

      <div
        v-if="result.posted === null && !loading"
        class="text-center text-grey-6 q-py-xl"
      >
        <q-icon name="receipt_long" size="48px" />
        <div class="q-mt-sm">
          Select a branch and cut-off month, then click <strong>LOAD</strong>.
        </div>
      </div>
    </CardContainer>
  </PageWrapper>
</template>
