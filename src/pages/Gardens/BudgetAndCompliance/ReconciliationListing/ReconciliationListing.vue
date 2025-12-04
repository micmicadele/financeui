<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import SelectFilter from 'src/components/SelectFilter.vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { months } from 'src/hooks/options';
import { ref, onMounted, reactive } from 'vue';
import useReconciliationStore from 'src/stores/gardens/BudgetAndCompliance/ReconciliationListing/reconciliation-listing';
import { BranchArray, ICurrentUser, OrNumberArray } from 'src/hooks/models';
import { useQuasar, SessionStorage } from 'quasar';
import { useNotify } from 'src/hooks/useNotify';
import { recon_columns } from './constants/columns';
import { sampleData } from './constants/sampleData';
import LoadingComponent from 'src/components/LoadingComponent.vue';
const { danger, success } = useNotify();
const $q = useQuasar();
const pagination = ref({
  page: 1,
  rowsPerPage: 10,
});
const isLoading = ref(false);
const optionLoading = ref(false);
const { getReconciliations, finalizeReconList, getBranchOr, extractOrNumber } =
  useReconciliationStore();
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
const newRow = reactive({
  br_Code: '',
  OrNumber: '',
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
const optiontableBranch = reactive({
  label: 'BrCode',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'branch_location',
  optionValue: 'branch_code',
  key: 'br_Code',
  model: newRow,
});
const optiontableOrNumber = reactive({
  label: 'OrNumber',
  options: [] as OrNumberArray[],
  optionClone: [] as OrNumberArray[],
  optionLabel: 'OrNumber',
  optionValue: 'OrNumber',
  key: 'OrNumber',
  model: newRow,
});

const getData = async () => {
  const response = await authStore.getBranchAccess(
    currentUser.user.EmpId,
    company
  );
  console.log(response);
  optionBranch.options =
    optionBranch.optionClone =
    optiontableBranch.options =
    optiontableBranch.optionClone =
      response;

  isLoading.value = false;
  return;
};
const handleBranchOnChange = (data: any) => {
  reconcData.br_code = data.branch_code;
};
onMounted(async () => {
  await getData();
  // rows.value = sampleData;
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

const updateAmount = (
  label: string,
  ornum: string,
  brC: string,
  newAmount: number
) => {
  switch (label) {
    case 'gross_sales':
      rows.value = rows.value.map((item) =>
        item.ornumber == ornum && item.brC
          ? { ...item, gross_sales: newAmount }
          : item
      );
      break;
    case 'exempt_sales':
      rows.value = rows.value.map((item) =>
        item.ornumber == ornum && item.brC
          ? { ...item, exempt_sales: newAmount }
          : item
      );
      break;
    case 'zero_rated_sales':
      rows.value = rows.value.map((item) =>
        item.ornumber == ornum && item.brC
          ? { ...item, zero_rated_sales: newAmount }
          : item
      );
      break;
    case 'taxable_sales':
      rows.value = rows.value.map((item) =>
        item.ornumber == ornum && item.brC
          ? { ...item, taxable_sales: newAmount }
          : item
      );
      break;
    case 'outputamt':
      rows.value = rows.value.map((item) =>
        item.ornumber == ornum && item.brC
          ? { ...item, outputamt: newAmount }
          : item
      );
      break;
    default:
      break;
  }
};
const addRow = () => {
  const newDataRow = {
    brcode: '',
    ordate: '',
    ornumber: '',
    refdoc: '',
    tax_month: '',
    seq_no: '',
    tin: '--',
    registered_name: '',
    last_name: '',
    first_name: '',
    middle_name: '',
    address1: '',
    address2: '',
    gross_sales: '',
    exempt_sales: '',
    zero_rated_sales: '',
    taxable_sales: '',
    outputamt: '',
    gtaxablesales: '',
    isNew: true,
  };

  rows.value.push(newDataRow);
  const totalPages = Math.ceil(
    rows.value.length / pagination.value.rowsPerPage
  );
  pagination.value.page = totalPages;
  // rows.value.sort((a, b) => b.No - a.No); for pagination when implemented
};

const handleBrCodeOnChange = async () => {
  const last = rows.value[rows.value.length - 2];
  optionLoading.value = true;
  const formData = {
    month: reconcData.month,
    year: reconcData.year,
    branch_code: newRow.br_Code,
    seq_no: last.seq_no + 1,
  };
  try {
    const response = await getBranchOr(formData);
    optiontableOrNumber.options = optiontableOrNumber.optionClone =
      response.data;
    console.log(response.data);
    optionLoading.value = false;
  } catch (error) {}
};
const handleOrChange = async () => {
  isLoading.value = true;
  const last = rows.value[rows.value.length - 2];

  const formData = {
    ...newRow,
    seq_no: last.seq_no + 1,
  };
  try {
    const response = await extractOrNumber(formData);
    rows.value.pop();
    rows.value.push(response.data);
    isLoading.value = false;
    console.log(response.data);
  } catch (error) {}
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
        class="my-sticky-header-column-table"
        v-model:pagination="pagination"
        :rows-per-page-options="[0]"
      >
        <template v-slot:body-cell-orsource="props">
          <q-td>
            <SelectFilter
              v-if="props.row.isNew"
              dense
              design=""
              :optionProps="optiontableBranch"
              v-model="newRow.br_Code"
              :single="true"
              style="width: 150px"
              :mapping="false"
              borderless
              :action="handleBrCodeOnChange"
              :showicon="false"
            />
            <span v-else>{{ props.row.orsource }}</span>
          </q-td>
        </template>
        <template v-slot:body-cell-ornumber="props">
          <q-td>
            <SelectFilter
              v-if="props.row.isNew"
              dense
              :optionProps="optiontableOrNumber"
              design=""
              v-model="newRow.OrNumber"
              :loading="optionLoading"
              style="width: 150px"
              :action="handleOrChange"
              borderless
              :showicon="false"
            />
            <span v-else>{{ props.row.ornumber }}</span>
          </q-td>
        </template>
        <template v-slot:body-cell-gross_sales="props">
          <q-td>
            <q-input
              outlined
              style="width: 100px"
              v-model.number="props.row.gross_sales"
              input-class="text-right"
              @blur="
                updateAmount(
                  'gross_sales',
                  props.row.orsource,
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
        <template v-slot:body-cell-exempt_sales="props">
          <q-td>
            <q-input
              outlined
              style="width: 100px"
              v-model.number="props.row.exempt_sales"
              input-class="text-right"
              @blur="
                updateAmount(
                  'exempt_sales',
                  props.row.orsource,
                  props.row.ornumber,
                  props.row.exempt_sales
                )
              "
              type="number"
              dense
              borderless
            />
          </q-td>
        </template>
        <template v-slot:body-cell-zero_rated_sales="props">
          <q-td>
            <q-input
              outlined
              style="width: 100px"
              v-model.number="props.row.zero_rated_sales"
              input-class="text-right"
              @blur="
                updateAmount(
                  'zero_rated_sales',
                  props.row.orsource,
                  props.row.ornumber,
                  props.row.zero_rated_sales
                )
              "
              type="number"
              dense
              borderless
            />
          </q-td>
        </template>
        <template v-slot:body-cell-taxable_sales="props">
          <q-td>
            <q-input
              v-model.number="props.row.taxable_sales"
              outlined
              style="width: 100px"
              input-class="text-right"
              @blur="
                updateAmount(
                  'taxable_sales',
                  props.row.orsource,
                  props.row.ornumber,
                  props.row.taxable_sales
                )
              "
              type="number"
              dense
              borderless
            />
          </q-td>
        </template>
        <template v-slot:body-cell-outputamt="props">
          <q-td>
            <q-input
              v-model.number="props.row.outputamt"
              input-class="text-right"
              outlined
              style="width: 100px"
              @blur="
                updateAmount(
                  'outputamt',
                  props.row.orsource,
                  props.row.ornumber,
                  props.row.outputamt
                )
              "
              type="number"
              dense
              borderless
            />
          </q-td>
        </template>
        <template v-slot:body-cell-gtaxablesales="props">
          <q-td>
            <q-input
              v-model.number="props.row.gtaxablesales"
              input-class="text-right"
              outlined
              style="width: 100px"
              @blur="
                updateAmount(
                  'gtaxablesales',
                  props.row.ornumber,
                  props.row.orsource,
                  props.row.gtaxablesales
                )
              "
              type="number"
              dense
              borderless
            />
          </q-td>
        </template>
        <template v-slot:body-cell-action="props">
          <q-btn
            round
            flat
            color="red-6"
            icon="delete"
            @click="console.log(props.row.br_Code)"
          />
        </template>
      </q-table>
      <div class="q-gutter-y-md column items-end col-xs-12 col-md-12 q-px-sm">
        <div align="left">
          <q-btn
            push
            label="Add"
            align="left"
            icon="add"
            color="green"
            @click="addRow"
          />
          <q-space />
          <q-btn
            push
            label="Save"
            color="green"
            align="right"
            icon="save"
            @click="confirmAction('finalize')"
          >
          </q-btn>
        </div>
      </div>
    </CardContainer>
  </PageWrapper>
  <LoadingComponent :isLoading="isLoading" />
</template>
