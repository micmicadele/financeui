<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import SelectFilter from 'src/components/SelectFilter.vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { months } from 'src/hooks/options';
import { ref, onMounted, reactive } from 'vue';
import useReconciliationStore from 'src/stores/gardens/BudgetAndCompliance/ReconciliationListing/reconciliation-listing';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useQuasar, SessionStorage } from 'quasar';
import { useNotify } from 'src/hooks/useNotify';
import { recon_columns } from './constants/columns';
import { sampleData } from './constants/sampleData';
import LoadingComponent from 'src/components/LoadingComponent.vue';
const { danger, success } = useNotify();
const $q = useQuasar();
const isLoading = ref(false);
const { getReconciliations, finalizeReconList } = useReconciliationStore();
const authStore = useAuthStore();
const company = SessionStorage.getItem('company');
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const reconcData = reactive({
  branch_code: '',
  month: (
    parseFloat(new Date().getMonth().toLocaleString()) + 1
  ).toLocaleString(),
  year: new Date().getFullYear(),
  exemptSale: '',
  br_code: '',
});
const rows = ref<Array<object>>([]);
const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'branch_location',
  optionValue: 'branch_code',
  key: 'branch_code',
  model: reconcData,
});

const getData = async () => {
  const response = await authStore.getBranchAccess(
    currentUser.user.EmpId,
    company
  );

  optionBranch.options = optionBranch.optionClone = response;

  isLoading.value = false;
  return;
};
const handleBranchOnChange = (data: any) => {
  reconcData.br_code = data.branch_code;
};
onMounted(async () => {
  //await getData();
  rows.value = sampleData;
});
const confirmAction = (action: string) => {
  let msg = '';

  switch (action) {
    case 'extraction':
      msg = 'extract Reconciliation List?';
      break;
    case 'finalize':
      msg = 'finalize this Reconciliation List?';
      break;
  }
  $q.dialog({
    title: 'Confirm',
    message: `Would you like to ${msg}`,
    persistent: true,
    ok: {
      label: 'Yes',
      color: 'primary',
    },
    cancel: {
      label: 'No',
      color: 'negative',
    },
  })
    .onOk(() => {
      let is_not_valid = validate();

      if (is_not_valid) {
        return;
      }
      isLoading.value = true;
      switch (action) {
        case 'extraction':
          view();
          break;
        case 'finalize':
          finalizeTable();
          break;
      }
    })
    .onCancel(() => {
      console.log('cancelled');
    });
};
const validate = () => {
  let status = false;

  if (
    !reconcData.exemptSale &&
    !reconcData.month &&
    !reconcData.year &&
    !reconcData.branch_code
  ) {
    danger('Please complete all fields.');
    status = true;
  }

  return status;
};
const view = async () => {
  try {
    const formData = {
      exemptSale: reconcData.exemptSale,
      month: reconcData.month,
      year: reconcData.year,
      branch_code: reconcData.br_code,
    };
    const response = await getReconciliations(formData);
    if (response?.data.success == false) {
      isLoading.value = false;
      danger(response?.data.message);
      return;
    }
    rows.value = response.data.tableData;
    success(response?.data.message);
    isLoading.value = false;
  } catch (error) {
    isLoading.value = false;
    console.log(error);
    danger(error || 'An Error Occured');
  }
  isLoading.value = false;
};

const finalizeTable = async () => {
  isLoading.value = true;
  // console.log(rows.value);
  const formData = {
    ...rows.value,
  };
  try {
    const response = await finalizeReconList(formData);
    if (response?.data.success == false) {
      isLoading.value = false;
      danger(response?.data.message);
      return;
    }
    isLoading.value = false;
    success(response?.data.message);
  } catch (error) {
    console.log(error);
    danger(error || 'An Error Occured');
  }
};

const updateAmount = (label: string, id: string, newAmount: number) => {
  switch (label) {
    case 'gross_sales':
      /// rows.value = rows.value.map((item) =>
      //   item.ornumber == id ? { ...item, gross_sales: newAmount } : item
      // );
      break;
    default:
      break;
  }
};
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <SelectFilter
          design="col-xs-12 col-md-4 q-px-sm "
          :optionProps="optionBranch"
          icon="location_on"
          :action="handleBranchOnChange"
          :single="false"
          :loading="isLoading"
        />
        <div class="col-xs-12 col-md-2 q-px-sm q-pb-md">
          <q-input
            outlined
            v-model="reconcData.br_code"
            label="Branch Code"
            readonly
          >
            <template v-slot:prepend>
              <q-icon name="pin" class="cursor-pointer"> </q-icon>
            </template>
          </q-input>
        </div>
        <q-input
          type="number"
          outlined
          class="col-xs-12 col-md-2 q-px-xs q-pb-md"
          label="Exempt Sales Limit"
          v-model="reconcData.exemptSale"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-2 q-px-sm q-pb-md"
          :options="months"
          label="Month"
          v-model="reconcData.month"
          option-label="month"
          option-value="date"
          emit-value
          map-options
          lazy-rules
          :rules="[(val) => (val && val.length > 0) || `Month is Required`]"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-2 q-px-sm q-pb-m"
          :options="[
            { label: +reconcData.year - 2, value: +reconcData.year - 2 },
            { label: +reconcData.year - 1, value: +reconcData.year - 1 },
            { label: +reconcData.year, value: +reconcData.year },
            { label: +reconcData.year + 1, value: +reconcData.year + 1 },
          ]"
          label="Year"
          v-model="reconcData.year"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
      </div>
      <div class="q-gutter-y-md column items-end col-xs-12 col-md-12 q-px-sm">
        <q-btn-group push>
          <q-btn
            push
            label="Extract"
            color="green"
            icon="keyboard_return"
            @click="confirmAction('extraction')"
          >
          </q-btn>
        </q-btn-group>
      </div>
    </CardContainer>
    <CardContainer>
      <q-table
        :rows="rows"
        flat
        bordered
        dense
        :columns="recon_columns"
        row-key="no"
        :rows-per-page-options="[10]"
      >
        <template v-slot:body-cell-gross_sales="props">
          <q-td>
            <q-input
              v-model.number="props.row.gross_sales"
              input-class="text-right"
              @blur="
                updateAmount(
                  'gross_sales',
                  props.row.ornumber,
                  props.row.gross_sales
                )
              "
              type="number"
              dense
              borderless
            />
          </q-td>
        </template>
      </q-table>
      <div class="q-gutter-y-md column items-end col-xs-12 col-md-12 q-px-sm">
        <q-btn-group push>
          <q-btn
            push
            label="Save"
            color="green"
            icon="save"
            @click="confirmAction('finalize')"
          >
          </q-btn>
        </q-btn-group>
      </div>
    </CardContainer>
  </PageWrapper>
  <LoadingComponent :isLoading="isLoading" />
</template>
