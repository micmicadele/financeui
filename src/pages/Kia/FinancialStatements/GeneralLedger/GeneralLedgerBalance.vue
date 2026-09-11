<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import useFSStore from 'src/stores/kia/FinancialStatement/print-store/gl-transaction';
import useAuthStore from 'src/stores/auth-user/auth-user';
import ConfirmDialog from 'src/components/ConfirmDialog.vue';
import SelectFilter from 'src/components/SelectFilter.vue';
import { ref, onMounted, reactive, computed } from 'vue';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useQuasar, SessionStorage } from 'quasar';
import { bal_columns } from './constants/columns';
import { watch } from 'vue';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';

const inputs = reactive([
  { label: 'Account Code', model: '' },
  { label: 'Account Name', model: '', disable: true },
  { label: 'Particulars', model: '' },
  { label: 'Debit', model: 0 },
  { label: 'Credit', model: 0 },
]);

const tableModel = reactive({
  accountCode: '',
  accountName: '',
});

const $q = useQuasar();
const { danger, warning, pageLoading, success } = useNotify();
const isLoading = ref(false);
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const isExtracting = ref(false);
const isExtracted = ref(false);
const isPrinting = ref(false);
const fsData = reactive({
  branch_code: '',
  dateFrom: '',
});
const rows = ref<Array<object>>([]);
const fsStore = useFSStore();
const dateFromPopUp = ref(false);
const accountList = ref<Array<{ acctcode: string; acctname: string }>>([]);
type ActionsFunction = () => boolean | string | object | any | undefined;
const loading = ref(true);
const company = SessionStorage.getItem<string>('company');

const getData = async () => {
  const response = await authStore.getBranchAccess(
    currentUser.user.EmpId,
    company
  );

  optionBranch.options = optionBranch.optionClone = response;

  // Auto-select the user's own branch (first result from getAccountantAccess,
  // which already filters by empid so it only returns accessible branches)
  if (response && response.length > 0) {
    fsData.branch_code = response[0].branch_code;
  }

  loading.value = false;
  return;
};

onMounted(async () => {
  await getData();
});

const stateWatchers = [
  { ref: loading, name: 'loading' },
  { ref: isPrinting, name: 'isPrinting' },
  { ref: isLoading, name: 'isLoading' },
  { ref: isExtracting, name: 'isExtracting' },
  { ref: isExtracted, name: 'isExtracted' },
];

stateWatchers.forEach(({ ref }) =>
  watch(
    () => ref.value,
    (newValue) => {
      pageLoading(newValue);
    }
  )
);

const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'branch_location',
  optionValue: 'branch_code',
  key: 'branch_code',
  model: fsData,
});

const filterRows = computed(() => {
  return rows.value.filter((row: any) => {
    return (
      row.acctcode.includes(tableModel.accountCode) ||
      row.acctname
        .toLowerCase()
        .includes(tableModel.accountCode.toLocaleLowerCase())
    );
  });
});

const filteredAccountList = computed(() => {
  return accountList.value.filter((account) =>
    account.acctcode.includes(String(inputs[0].model))
  );
});

const setModel = (val: any) => {
  inputs[0].model = val;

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

const handleBranchOnChange = (branch: any) => {
  fsData.branch_code = branch.branch_code;
};

const updateAmount = async (row: any, columnName: string) => {
  if (columnName === 'debit' || columnName === 'credit') {
    let value = row[columnName];

    if (!value || value === 0) {
      value = 0.0;
    }
    if (value < 0) {
      row[columnName] = 0;
      $q.notify({
        message: 'Value cannot be negative',
        type: 'negative',
      });
      return;
    } else {
      row[columnName] = parseFloat(value).toFixed(2);
    }

    ///Update Chart
    await fsStore.updateChart(row, columnName, fsData.branch_code);
    $q.notify({
      message: `Updated row No. ${row.no}`,
      type: 'positive',
    });
  }
};

const confirmDialogProps = reactive({
  title: '',
  show: false,
  action: null as ActionsFunction | null | any, // Specify the type explicit  ly
  icon: '',
});

const extract = async () => {
  isExtracting.value = true;
  isLoading.value = true;
  try {
    if (fsData.branch_code && fsData.dateFrom) {
      const formData = {
        userId: currentUser.user.EmpId,
        brcode: fsData.branch_code,
        cutoffdate: fsData.dateFrom,
      };
      const response = await fsStore.extractGeneralLedgerBalance(formData);

      ///Posted
      if (response?.data.success == false) {
        isExtracting.value = false;
        isLoading.value = false;
        danger(response?.data.message);
        return;
      }

      rows.value = response?.data.data?.map((item: object) => ({
        ...item,
      }));

      accountList.value = response?.data.data || [];

      if (response?.status === 200) {
        isExtracted.value = true;
      }
      $q.notify({
        message: `${response?.data.message}`,
        type: 'positive',
      });
      isExtracting.value = false;
      isLoading.value = false;
    } else {
      isExtracting.value = false;
      isLoading.value = false;
      $q.notify({
        message: "'Please fill all required details'",
        type: 'negative',
      });
    }
  } catch (error: any) {
    isExtracting.value = false;
    $q.notify({
      message: error.response?.data?.message || 'An unexpected error occurred.',
      type: 'negative',
    });
  }
  isLoading.value = false;
  isExtracting.value = false;
};

watch(
  () => inputs[0].model,
  (newValue) => {
    setModel(newValue);
  }
);

const addChart = async () => {
  const chartDetails = {
    accountCode: inputs[0].model,
    accountName: inputs[1].model ?? '',
    particulars: inputs[2].model ?? '',
    debit: inputs[3].model,
    credit: inputs[4].model,
    branchCode: fsData.branch_code,
    cutoffDate: fsData.dateFrom,
    userId: currentUser.user.EmpId,
    brcode: fsData.branch_code,
  };
  if (!inputs[0].model) {
    $q.notify({
      message: 'Please Fill the account code.',
      type: 'negative',
    });
  } else {
    confirmDialogProps.show = true;
    confirmDialogProps.title = 'Do you really wish to save this entry?';
    confirmDialogProps.icon = 'question_mark';
    confirmDialogProps.action = async () =>
      await saveChartDetails(chartDetails);
  }
};

const saveChartDetails = async (details: any) => {
  ///Add new Chart
  try {
    isLoading.value = true;
    const response = await fsStore.saveChartDetails(details);
    if (response?.status === 200) {
      inputs.forEach((input, index) => {
        input.model = index == 3 || index == 4 ? 0 : '';
      });
      success(response?.data.message);
      setTimeout(() => {
        location.reload();
      }, 1500);
      isLoading.value = false;
    }
  } catch (error) {
    danger('An unexpected error occurred.');
  }
};

const print = async () => {
  loading.value = true;
  try {
    if (fsData.branch_code && fsData.dateFrom) {
      const from = fsData.dateFrom.replace(/\//g, '-');
      const response = await fsStore.printGeneralLedgerBalance(
        fsData.branch_code,
        from
      );

      const openPrint = response?.request.responseURL;
      const win = printPopUp('GL_BALANCE', openPrint);
      if (win) {
        win.focus();
      } else {
        warning(
          'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
        );
      }
    } else {
      loading.value = false;
      $q.notify({
        message: 'Please fill all required details',
        type: 'negative',
      });
    }
  } catch (error) {
    loading.value = false;
  }

  loading.value = false;
};

const validate = () => {
  let status = false;

  if (fsData.branch_code == '' || fsData.dateFrom == '') {
    status = true;
    danger('Please complete all fields.');
  }
  return status;
};

const confirmAction = () => {
  $q.dialog({
    title: 'Print this period?',
    message: 'Would you like to proceed?',
    persistent: true,
    ok: {
      label: 'Yes',
      color: 'black',
    },
    cancel: {
      label: 'No',
      color: 'grey-8',
    },
  })
    .onOk(() => {
      let is_not_valid = validate();

      if (is_not_valid) {
        return;
      }

      loading.value = true;
      print();
    })
    .onCancel(() => {
      console.log('cancelled');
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
              label="PRINT"
              color="black"
              outline
              icon="print"
              @click="confirmAction"
            />
          </q-btn-group>
        </div>
      </div>
      <!-- <div v-if="isExtracted" class="q-gutter-md row items-start col-xs-12 col-md-12 q-px-sm">
        <q-col v-for="(input, index) in inputs" :key="index" cols="3" class="q-mb-md">
          <q-select v-if="index === 0" v-model="inputs[0].model" use-input fill-input hide-selected :label="input.label"
            :disable="input.disable || isExtracting || isPrinting" :options="filteredAccountList" :filter="(val: any, update: Function) => {
              console.log('Filter typed value:', val);
              update(() => {
              });
            }
              " @update:model-value="
                (val) => {
                  inputs[0].model = val;
                }
              " @input-value="setModel" option-label="acctcode" option-value="acctcode" input-debounce="0" emit-value
            map-options outlined class="q-mt-sm" debounce="300" />

          <q-input v-else v-model="input.model" :label="input.label"
            :disable="input.disable || isExtracting || isPrinting" outlined class="q-mt-sm" />
        </q-col>
        <q-col cols="1" class="q-mb-md">
          <q-btn label="Add" color="black" :disable="isExtracting || isPrinting" class="q-mt-md" @click="addChart()" />
        </q-col>
      </div> -->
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
          :filter="(val: any, update: Function) => {
            console.log('Filter typed value:', val); update(() => { });
          }
            "
          @update:model-value="
            (val) => {
              inputs[0].model = val;
            }
          "
          @input-value="setModel"
          option-label="acctcode"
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
          :isLoading="isLoading"
          :disable="isLoading"
          step="0.1"
          @click="addChart()"
        />
      </div>

      <q-table
        v-if="isExtracted"
        :rows="filterRows"
        :columns="bal_columns"
        row-key="no"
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
                      updateAmount(props.row, col.name);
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
