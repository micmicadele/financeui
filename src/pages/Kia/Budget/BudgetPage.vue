<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import useBudgetStore from 'src/stores/kia/Budget/budget-store';
import useAuthStore from 'src/stores/auth-user/auth-user';
import SelectFilter from 'src/components/SelectFilter.vue';
import { ref, onMounted, reactive, computed } from 'vue';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useQuasar, SessionStorage } from 'quasar';
import { budget_columns } from './constants/columns';
import { watch } from 'vue';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';

const tableModel = reactive({
  accountCode: '',
});

const $q = useQuasar();
const { danger, warning, pageLoading } = useNotify();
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
const budgetStore = useBudgetStore();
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

const handleBranchOnChange = (branch: any) => {
  fsData.branch_code = branch.branch_code;
};

const updateAmount = async (row: any, columnName: string) => {
  if (columnName === 'amount') {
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

    ///Update Budget
    await budgetStore.updateBudget(row, fsData.branch_code);
    $q.notify({
      message: `Updated row No. ${row.no}`,
      type: 'positive',
    });
  }
};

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
      const response = await budgetStore.extractBudget(formData);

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

const print = async () => {
  loading.value = true;
  try {
    if (fsData.branch_code && fsData.dateFrom) {
      const from = fsData.dateFrom.replace(/\//g, '-');
      const response = await budgetStore.printBudget(fsData.branch_code, from);

      const openPrint = response?.request.responseURL;
      const win = printPopUp('BUDGET', openPrint);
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
    </CardContainer>

    <CardContainer v-if="isExtracted">
      <div class="q-my-md">
        <font style="padding-left: 10px; font-size: 12px" color="black">
          <b
            ><i>Note:</i> Enter the planned budget amount per account for this
            branch and cutoff month.</b
          >
        </font>
      </div>

      <q-table
        v-if="isExtracted"
        :rows="filterRows"
        :columns="budget_columns"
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
              <template v-if="col.name === 'amount'">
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
  </PageWrapper>
</template>
