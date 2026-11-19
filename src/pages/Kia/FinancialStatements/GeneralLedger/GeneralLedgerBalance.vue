<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import ConfirmDialog from 'src/components/ConfirmDialog.vue';
import SelectFilter from 'src/components/SelectFilter.vue';
import useFSStore from 'src/stores/kia/FinancialStatement/print-store/gl-transaction';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { usePeriodGrid } from 'src/hooks/usePeriodGrid';
import { ref, reactive, computed, watch } from 'vue';
import { ICurrentUser } from 'src/hooks/models';
import { useNotify } from 'src/hooks/useNotify';
import { bal_columns } from './constants/columns';

const fsStore = useFSStore();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const { danger, success } = useNotify();

const {
  fsData,
  rows,
  filterRows,
  tableModel,
  optionBranch,
  loading,
  isExtracting,
  isExtracted,
  isPrinting,
  isPosting,
  handleBranchOnChange,
  extract,
  updateValue,
  confirmPrint,
  confirmPost,
} = usePeriodGrid({
  api: {
    extract: fsStore.extractGeneralLedgerBalance,
    updateValue: (row, column, brcode) =>
      fsStore.updateChart(row, column as 'debit' | 'credit', brcode),
    print: fsStore.printGeneralLedgerBalance,
    post: fsStore.postGeneralLedger,
    getBranch: fsStore.getBranch,
    getKiaCoa: fsStore.getKiaCoa,
  },
  editableColumns: ['debit', 'credit'],
  printTitle: 'GL_BALANCE',
});

// --- Add-entry form (General Ledger only — Budget has no equivalent; every
// account is pre-seeded by EXTRACT there). ---

const inputs = reactive([
  { label: 'Account Code', model: '' },
  { label: 'Account Name', model: '', disable: true },
  { label: 'Particulars', model: '' },
  { label: 'Debit', model: 0 },
  { label: 'Credit', model: 0 },
]);

const isAdding = ref(false);

const accountList = computed(() =>
  rows.value.map((row) => ({
    acctcode: row.acctcode,
    acctname: row.acctname,
    label: `${row.acctcode} | ${row.acctname}`,
  }))
);

const filteredAccountList = computed(() =>
  accountList.value.filter((account) =>
    account.acctcode.includes(String(inputs[0].model))
  )
);

const setModel = (val: any) => {
  inputs[0].model = val;

  const selectedAccount = accountList.value.find(
    (account) => account.acctcode === val
  );
  const accountNameInput = inputs.find(
    (input) => input.label === 'Account Name'
  );
  if (accountNameInput) {
    accountNameInput.model = selectedAccount?.acctname ?? '';
  }
};

watch(
  () => inputs[0].model,
  (newValue) => setModel(newValue)
);

const confirmDialogProps = reactive({
  title: '',
  show: false,
  action: null as (() => void | Promise<void>) | null,
  icon: '',
});

const saveChartDetails = async (details: any) => {
  isAdding.value = true;
  const result = await fsStore.saveChartDetails(details);
  isAdding.value = false;

  if (result.ok) {
    inputs.forEach((input, index) => {
      input.model = index === 3 || index === 4 ? 0 : '';
    });
    success(result.data.message);
    setTimeout(() => location.reload(), 1500);
  } else {
    danger(result.error);
  }
};

const addChart = () => {
  if (!inputs[0].model) {
    danger('Please Fill the account code.');
    return;
  }

  confirmDialogProps.show = true;
  confirmDialogProps.title = 'Do you really wish to save this entry?';
  confirmDialogProps.icon = 'question_mark';
  confirmDialogProps.action = () =>
    saveChartDetails({
      accountCode: inputs[0].model,
      accountName: inputs[1].model ?? '',
      particulars: inputs[2].model ?? '',
      debit: inputs[3].model,
      credit: inputs[4].model,
      branchCode: fsData.branch_code,
      cutoffdate: fsData.dateFrom,
      userId: currentUser.user.EmpId,
      brcode: fsData.branch_code,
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
        <div class="col-xs-12 col-md-6 q-px-sm">
          <q-input
            required
            outlined
            readonly
            v-model="fsData.dateFrom"
            mask="date"
            label="Date From"
            :rules="['date']"
          >
            <template v-slot:prepend>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="fsData.dateFrom" minimal>
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="black" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
        </div>

        <div class="q-gutter-y-md column items-end col-12 q-px-sm">
          <q-btn-group push>
            <q-btn
              push
              label="EXTRACT"
              color="black"
              icon="system_update_alt"
              @click="extract"
            />
            <q-btn
              push
              label="POST"
              color="black"
              outline
              icon="lock"
              :disable="isExtracting || isPrinting || isPosting"
              @click="confirmPost"
            />
            <q-btn
              push
              label="PRINT"
              color="black"
              outline
              icon="print"
              @click="confirmPrint"
            />
          </q-btn-group>
        </div>
      </div>
    </CardContainer>

    <CardContainer v-if="isExtracted">
      <div class="q-my-md">
        <font style="padding-left: 10px; font-size: 12px" color="black">
          <b
            ><i>Note:</i> Entry must be ending balance from previous month and
            beginning balance of selected cutoff date.</b
          >
        </font>
      </div>

      <div class="row q-pb-md">
        <q-select
          v-model="inputs[0].model"
          use-input
          fill-input
          hide-selected
          :label="inputs[0].label"
          :disable="inputs[0].disable || isExtracting || isPrinting"
          :options="filteredAccountList"
          :filter="(val: any, update: Function) => update(() => {})"
          @update:model-value="
            (val) => {
              inputs[0].model = val;
            }
          "
          @input-value="setModel"
          option-label="label"
          option-value="acctcode"
          input-debounce="0"
          emit-value
          map-options
          outlined
          class="col-xs-12 col-md-2 q-px-xs q-pb-md"
          debounce="300"
        />

        <q-input
          readonly
          outlined
          class="col-xs-12 col-md-3 q-px-xs q-pb-md"
          :label="inputs[1].label"
          v-model="inputs[1].model"
        />

        <q-input
          outlined
          class="col-xs-12 col-md-2 q-px-xs q-pb-md"
          :label="inputs[2].label"
          v-model="inputs[2].model"
        />

        <q-input
          outlined
          class="col-xs-12 col-md-2 q-px-xs q-pb-md"
          :label="inputs[3].label"
          v-model="inputs[3].model"
          type="number"
          step="0.1"
        />

        <q-input
          outlined
          class="col-xs-12 col-md-2 q-px-xs q-pb-md"
          :label="inputs[4].label"
          v-model="inputs[4].model"
          type="number"
        />

        <q-btn
          dense
          size="md"
          class="col-xs-12 col-md-1 q-px-none q-mb-md"
          color="black"
          icon="add"
          type="submit"
          :disable="isAdding"
          step="0.1"
          @click="addChart()"
        />
      </div>

      <q-table
        v-if="isExtracted"
        :rows="filterRows"
        :columns="bal_columns"
        row-key="uid"
        :rows-per-page-options="[10]"
      >
        <template v-slot:top>
          <q-input
            borderless
            dense
            debounce="300"
            color="black"
            v-model="tableModel.accountCode"
            class="q-ml-auto"
          >
            <template v-slot:append>
              <q-icon name="search" />
            </template>
          </q-input>
        </template>

        <template v-slot:body="props">
          <q-tr :props="props">
            <q-td v-for="col in props.cols" :key="col.name" :props="props">
              <template v-if="col.name === 'debit' || col.name === 'credit'">
                <q-input
                  v-model="props.row[col.name]"
                  type="number"
                  :disable="isExtracting || isPrinting"
                  outlined
                  dense
                  class="q-mt-md"
                  @blur="
                    () => {
                      updateValue(props.row, col.name);
                    }
                  "
                />
              </template>
              <template v-else>
                {{ props.row[col.field] }}
              </template>
            </q-td>
          </q-tr>
        </template>
      </q-table>
    </CardContainer>
    <ConfirmDialog :dialog="confirmDialogProps" />
  </PageWrapper>
</template>
