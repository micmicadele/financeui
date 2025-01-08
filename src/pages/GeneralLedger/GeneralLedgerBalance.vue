<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardCntainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, computed } from 'vue';
import useFSStore from 'src/stores/FinancialStatement/gl-transaction';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useQuasar } from 'quasar';
import BranchAndCutoff from 'src/components/BranchAndCutoff.vue';
import { bal_columns } from './constants/columns';
import { watch } from 'vue';
import { log } from 'console';
import { Search } from 'lucide-vue-next';

const inputs = reactive([
  { label: 'Account Count', model: '' },
  { label: 'Account Name', model: '', disable: true },
  { label: 'Particulars', model: '' },
  { label: 'Debit', model: 0 },
  { label: 'Credit', model: 0 },
]);

const SearchValue = reactive({
  accountCode: '',
});
const tableModel = reactive({
  accountCode: '',
});
const $q = useQuasar();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const isExtracting = ref(false);
const isExtracted = ref(false);
const isPrinting = ref(false);
const fsData = reactive({
  brcode: '',
  dateFrom: '',
});
const rows = ref<Array<object>>([]);
const branch = ref<BranchArray[]>([]);
const branchLoading = ref<boolean>(false);
const fsStore = useFSStore();
const accountList = ref<Array<{ acctcode: string; acctname: string }>>([]);

onMounted(async () => {
  branchLoading.value = true;
  branch.value = await fsStore.getBranch(
    currentUser.user.brcode,
    currentUser.user.EmpId
  );
  optionBranch.options = branch.value;
  optionBranch.optionClone = branch.value;
  branchLoading.value = false;
});

const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'brloc',
  optionValue: 'brcode',
  key: 'brloc',
  model: fsData,
});

const filterRows = computed(() => {
  return rows.value.filter((row: any) => {
    return row.acctcode.includes(tableModel.accountCode);
  });
});
const filteredAccountList = computed(() => {
  return accountList.value.filter((account) =>
    account.acctcode.includes(SearchValue.accountCode)
  );
});

const setModel = (val: any) => {
  SearchValue.accountCode = val;

  const selectedAccount = accountList.value.find(
    (account) => account.acctcode === val
  );

  if (selectedAccount) {
    const accountNameInput = inputs.find(
      (input) => input.label === 'Account Name'
    );
    if (accountNameInput) {
      accountNameInput.model = selectedAccount.acctname;
    }
  } else {
    const accountNameInput = inputs.find(
      (input) => input.label === 'Account Name'
    );
    if (accountNameInput) {
      accountNameInput.model = '';
    }
  }
};

const updateAmount = (row: any, columnName: string) => {
  console.log('Column:', columnName);
  console.log('Updated Row:', row);

  if (columnName === 'debit' || columnName === 'credit') {
    const value = row[columnName];
    console.log('New Value:', value);

    if (value < 0) {
      row[columnName] = 0;
      $q.notify({
        message: 'Value cannot be negative',
        type: 'negative',
      });
    }
  }
};

const extract = async () => {
  isExtracting.value = true;
  try {
    if (fsData.brcode && fsData.dateFrom) {
      const formData = {
        userId: currentUser.user.EmpId,
        brcode: fsData.brcode,
        cutoffdate: fsData.dateFrom,
      };
      const response = await fsStore.extractGeneralLedgerBalance(formData);

      rows.value = response?.data.data?.map((item: object, index: number) => ({
        ...item,
        no: index + 1,
      }));

      accountList.value = response?.data.data || [];

      if (response?.status === 200) {
        isExtracted.value = true;
      }
      $q.notify({
        message: `${response?.data.message}`,
        type: 'positive',
      });
    } else {
      $q.notify({
        message: "'Please fill all required details'",
        type: 'negative',
      });
    }
  } catch (error: any) {
    $q.notify({
      message: error.response?.data?.message || 'An unexpected error occurred.',
      type: 'negative',
    });
  }

  isExtracting.value = false;
};

watch(
  () => SearchValue.accountCode,
  (newValue) => {
    setModel(newValue);
  }
);
const print = async () => {
  isPrinting.value = true;
  try {
    if (fsData.brcode && fsData.dateFrom) {
      const from = fsData.dateFrom.replace(/\//g, '-');
      const response = await fsStore.printGeneralLedgerBalance(
        fsData.brcode,
        from
      );
      const openPrint = response?.request.responseURL;
      window.open(openPrint, 'GLBalance');
    } else {
      $q.notify({
        message: 'Please fill all required details',
        type: 'negative',
      });
    }
  } catch (error) {}

  isPrinting.value = false;
};
</script>

<template>
  <PageWrapper>
    <PageTittle />
    <CardCntainer>
      <div class="row">
        <BranchAndCutoff
          :data="fsData"
          :branchLoading="branchLoading"
          :optionBranch="optionBranch"
        />
      </div>

      <div class="q-gutter-y-md column items-start col-xs-12 col-md-12 q-px-sm">
        <q-btn-group push>
          <q-btn
            push
            label="EXTRACT"
            color="green"
            icon="system_update_alt"
            @click="extract"
            :loading="isExtracting"
          />
          <q-btn
            push
            label="PRINT"
            color="cyan-7"
            icon="print"
            @click="print"
            :loading="isPrinting"
          />
        </q-btn-group>
      </div>
      <div v-if="isExtracted" class="q-my-md">
        <font style="padding-left: 10px; font-size: 12px" color="red">
          <b
            ><i>Note:</i> Entry must be ending balance from previous month and
            beginning balance of selected cutoff date.</b
          >
        </font>
      </div>
      <div
        v-if="isExtracted"
        class="q-gutter-md row items-start col-xs-12 col-md-12 q-px-sm"
      >
        <q-col
          v-for="(input, index) in inputs"
          :key="index"
          cols="3"
          class="q-mb-md"
        >
          <q-select
            v-if="index === 0"
            v-model="SearchValue.accountCode"
            use-input
            fill-input
            hide-selected
            :label="input.label"
            :disable="input.disable || isExtracting || isPrinting"
            :options="filteredAccountList"
            :filter="
              (val: any, update: Function) => {
                  console.log('Filter typed value:', val);
                update(() => {
                });
              }
            "
            @update:model-value="
              (val) => {
                SearchValue.accountCode = val;
                console.log('Selected value:', val);
              }
            "
            @input="console.log(`${SearchValue.accountCode}`)"
            @input-value="setModel"
            option-label="acctcode"
            option-value="acctcode"
            input-debounce="0"
            emit-value
            map-options
            outlined
            class="q-mt-sm"
            debounce="300"
          />

          <q-input
            v-else
            v-model="input.model"
            :label="input.label"
            :disable="input.disable || isExtracting || isPrinting"
            outlined
            class="q-mt-sm"
          />
        </q-col>
        <q-col cols="1" class="q-mb-md">
          <q-btn
            label="Add"
            color="black"
            :disable="isExtracting || isPrinting"
            class="q-mt-md"
          />
        </q-col>
      </div>

      <q-table
        v-if="isExtracted"
        :rows="filterRows"
        :columns="bal_columns"
        row-key="no"
        :rows-per-page-options="[10]"
      >
        <template v-slot:top>
          <q-space />
          <div class="q-mb-md" style="flex-grow: 1"></div>
          <q-input
            borderless
            dense
            debounce="300"
            color="primary"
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
                  @update:model-value="updateAmount(props.row, col.name)"
                />
              </template>
              <template v-else>
                {{ props.row[col.field] }}
              </template>
            </q-td>
          </q-tr>
        </template>
      </q-table>
    </CardCntainer>
  </PageWrapper>
</template>
