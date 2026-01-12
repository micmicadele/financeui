<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import SelectFilter from 'src/components/SelectFilter.vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { months } from 'src/hooks/options';
import { ref, onMounted, reactive, computed } from 'vue';
import AddingNewReconciliation from '../components/AddingNewReconciliation.vue';
import useReconciliationStore from 'src/stores/gardens/BudgetAndCompliance/ReconciliationListing/reconciliation-listing';
import { BranchArray, ICurrentUser, OrNumberArray } from 'src/hooks/models';
import { useQuasar, SessionStorage } from 'quasar';
import { useNotify } from 'src/hooks/useNotify';
import { recon_columns } from '../constants/columns';
import { sampleData } from '../constants/sampleData';
import { printPopUp } from 'src/hooks/usePopUp';
import LoadingComponent from 'src/components/LoadingComponent.vue';
const { danger, success, warning } = useNotify();
type ActionsFunction = () => boolean | string | object | any | undefined;
const $q = useQuasar();
const pagination = ref({
  page: 1,
  rowsPerPage: 10,
});
const showaddcell = ref(true);
const showremove = ref(false);
const disb = ref(false);
const filterText = ref('');
const isLoading = ref(false);
const optionLoading = ref(false);
const {
  getReconciliations,
  saveReconList,
  getBranchOr,
  extractOrNumber,
  postReconList,
  printReconList,
} = useReconciliationStore();
const authStore = useAuthStore();
const company = SessionStorage.getItem('company');
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const reconcData = reactive({
  branch_code: '',
  month: (
    parseFloat(new Date().getMonth().toLocaleString()) + 1
  ).toLocaleString(),
  year: new Date().getFullYear() - 1,
  amtlimit: '',
  br_code: '011',
});
const newDataRow = reactive({
  orsource: '',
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
});
const rows = ref<Array<object>>([]);
const rowsClone = ref<Array<object>>([]);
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
  model: newDataRow,
});
const optiontableOrNumber = reactive({
  label: 'OrNumber',
  options: [] as OrNumberArray[],
  optionClone: [] as OrNumberArray[],
  optionLabel: 'OrNumber',
  optionValue: 'OrNumber',
  key: 'OrNumber',
  model: newDataRow,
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
    case 'save':
      msg = 'save this Reconciliation List?';
      break;
    case 'posting':
      msg = 'post this Reconciliation List?';
      break;
    case 'print':
      msg =
        'print this Reconciliation List? Make sure you have saved the latest changes.';
      break;
    case 'addEntry':
      if (reconcData.br_code != newRow.br_Code) {
        msg = 'transfer O.R Number to this branch reconciliation list?';
      } else {
        msg = 'add new Reconciliation Entry?';
      }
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
        case 'save':
          saveTable();
          break;
        case 'posting':
          postTable();
          break;
        case 'print':
          printList();
          break;
        case 'addEntry':
          rows.value.push(newDataRow);
          isLoading.value = false;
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
    !reconcData.amtlimit &&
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
      amtlimit: reconcData.amtlimit,
      month: reconcData.month,
      year: reconcData.year,
      br_code: reconcData.br_code,
    };
    rows.value = [];
    rowsClone.value = [];
    const response = await getReconciliations(formData);

    rows.value = response.data.tableData;
    rowsClone.value = response.data.tableData;
    success(response?.data.message);
    isLoading.value = false;
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
  isLoading.value = false;
};

const saveTable = async () => {
  isLoading.value = true;
  // console.log(rows.value);
  return console.log(newRow);

  if (newRow.br_Code) {
  }
  const formData = {
    ...rowsClone.value,
  };
  try {
    const response = await saveReconList(formData);
    isLoading.value = false;
    success(response?.data.message);
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
};
const postTable = async () => {
  isLoading.value = true;
  // console.log(rows.value);

  try {
    const response = await postReconList(reconcData);
    if (response?.data.success == false) {
      isLoading.value = false;
      danger(response?.data.message);
      return;
    }

    success(response?.data.message);
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
  isLoading.value = false;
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
        item.ornumber == ornum && item.orsource == brC
          ? { ...item, gross_sales: newAmount }
          : item
      );
      break;
    case 'exempt_sales':
      rows.value = rows.value.map((item) =>
        item.ornumber == ornum && item.orsource == brC
          ? { ...item, exempt_sales: newAmount }
          : item
      );
      break;
    case 'zero_rated_sales':
      rows.value = rows.value.map((item) =>
        item.ornumber == ornum && item.orsource == brC
          ? { ...item, zero_rated_sales: newAmount }
          : item
      );
      break;
    case 'taxable_sales':
      rows.value = rows.value.map((item) =>
        item.ornumber == ornum && item.orsource == brC
          ? { ...item, taxable_sales: newAmount }
          : item
      );
      break;
    case 'outputamt':
      rows.value = rows.value.map((item) =>
        item.ornumber == ornum && item.orsource == brC
          ? { ...item, outputamt: newAmount }
          : item
      );
      break;
    default:
      break;
  }
};

const addRow = () => {
  modalDialogProps.title = 'Add New Reconciliation Entry';
  modalDialogProps.show = true;

  // rows.value.push(newDataRow);
  // const totalPages = Math.ceil(
  //   rows.value.length / pagination.value.rowsPerPage
  // );
  // pagination.value.page = totalPages;
  // showremove.value = true;
  // showaddcell.value = false;
  // disb.value = true;
  // rows.value.sort((a, b) => b.No - a.No); for pagination when implemented
};

const handleBrCodeOnChange = async () => {
  const last = rows.value[rows.value.length - 2];
  optionLoading.value = true;
  const formData = {
    month: reconcData.month,
    year: reconcData.year,
    branch_code: newRow.br_Code.branch_code,
    seq_no: 1, //last.seq_no + 1,
  };
  try {
    const response = await getBranchOr(formData);
    optiontableOrNumber.options = optiontableOrNumber.optionClone =
      response.data;

    optionLoading.value = false;
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
};
const handleOrChange = async () => {
  isLoading.value = true;

  const last = rows.value[rows.value.length - 2];

  const formData = {
    OrNumber: newRow.OrNumber,
    br_code: newRow.br_Code.branch_code,
    seq_no: 1, //last.seq_no + 1,
    month: reconcData.month,
    year: reconcData.year,
  };

  try {
    const response = await extractOrNumber(formData);

    newDataRow.ordate = response.ordate;
    newDataRow.ornumber = response.ornumber;
    newDataRow.orsource = response.orsource;
    newDataRow.tax_month = response.tax_month;
    newDataRow.registered_name = response.registered_name;
    newDataRow.gross_sales = response.gross_sales;
    newDataRow.exempt_sales = response.exempt_sales;
    newDataRow.zero_rated_sales = response.zero_rated_sales;
    newDataRow.taxable_sales = response.taxable_sales;
    newDataRow.outputamt = response.outputamt;
    newDataRow.gtaxablesales = response.gtaxablesales;

    isLoading.value = false;
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
};
const removeRow = (brcode: string, ornumber: string) => {
  $q.dialog({
    title: 'Confirm',
    message: 'Would you like to remove this O.R Number?',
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
      rows.value = rows.value.map((item) =>
        item.ornumber == ornumber && item.orsource == brcode
          ? { ...item, isDeleted: 1 }
          : item
      );
      rowsClone.value = rowsClone.value.map((item) =>
        item.ornumber == ornumber && item.orsource == brcode
          ? { ...item, isDeleted: 1 }
          : item
      );
      rows.value = rows.value.filter((ordata) => Number(ordata.isDeleted) == 0);
      console.log(rowsClone.value);
    })
    .onCancel(() => {
      console.log('cancelled');
    });
};
const handleRemoveCell = () => {
  // rows.value.sort((a, b) => a.No - b.No); for pagination when implemented
  rows.value.pop();
  showremove.value = false;
  showaddcell.value = true;
  disb.value = false;
};
const printList = async () => {
  try {
    const response = await printReconList(reconcData);
    if (response.status === 200) {
      const openRecListPrint = response.request.responseURL;

      const win = printPopUp(
        `Reconciliation List - ${reconcData.br_code}_${reconcData.month}_${reconcData.year}`,
        openRecListPrint
      );

      if (win && typeof win.focus === 'function') {
        win.focus();
      } else {
        warning(
          'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
        );
      }
    }
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
  isLoading.value = false;
};

const pagesNumber = computed(() => {
  return Math.ceil(rows.value.length / pagination.value.rowsPerPage);
});

const saveNewEntry = async () => {
  confirmAction('addEntry');
};
const modalDialogProps = reactive({
  title: 'Add New Reconciliation Entry',
  show: true,
  model: newDataRow,
  key: '',
  action: saveNewEntry, // Specify the type explicitly
  optionNewBranch: optiontableBranch,
  optionOrNumber: optiontableOrNumber,
  functionBrchange: handleBrCodeOnChange,
  functionOrChange: handleOrChange,
});
</script>
<template>
  <PageWrapper>
    <AddingNewReconciliation :dialog="modalDialogProps" />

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
          step="any"
          class="col-xs-12 col-md-2 q-px-xs q-pb-md"
          label="Exempt Sales Limit"
          v-model="reconcData.amtlimit"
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
        filter
        flat
        bordered
        dense
        :columns="recon_columns"
        class="my-sticky-header-column-table"
        v-model:pagination="pagination"
      >
        <template v-slot:bottom>
          <div class="row">
            <q-btn
              push
              v-if="showaddcell"
              class="q-mx-md q-my-md"
              label="Add"
              icon="add"
              color="green"
              @click="addRow"
            />
            <q-btn
              push
              v-if="showremove"
              class="q-mx-md q-my-md"
              label="Remove Cell"
              icon="remove"
              color="red"
              @click="handleRemoveCell"
            />
            <q-btn
              :disable="disb"
              push
              class="q-mx-md q-my-md"
              label="Print"
              icon="print"
              color="positive"
              @click="confirmAction('print')"
            />
            <q-btn
              :disable="disb"
              push
              class="q-mx-md q-my-md"
              label="Save"
              icon="save"
              color="positive"
              @click="confirmAction('save')"
            />
            <q-btn
              :disable="disb"
              push
              class="q-mx-md q-my-md"
              label="Post"
              icon="print"
              color="positive"
              @click="confirmAction('posting')"
            />
          </div>
          <div align="right" class="row items-center q-pa-sm">
            <q-btn
              dense
              flat
              icon="first_page"
              :disable="pagination.page === 1"
              @click="pagination.page = 1"
            />

            <!-- Prev -->
            <q-btn
              dense
              flat
              icon="chevron_left"
              :disable="pagination.page === 1"
              @click="pagination.page--"
            />

            <!-- Page Indicator -->
            <span class="text-caption q-mx-sm">
              Page {{ pagination.page }} of {{ pagesNumber }}
            </span>

            <!-- Next -->
            <q-btn
              dense
              flat
              icon="chevron_right"
              :disable="pagination.page >= pagesNumber"
              @click="pagination.page++"
            />

            <!-- Last Page -->
            <q-btn
              dense
              flat
              icon="last_page"
              :disable="pagination.page >= pagesNumber"
              @click="pagination.page = pagesNumber"
            />
          </div>
        </template>
        <template v-slot:top>
          <q-space />
          <q-input
            outlined
            dense
            class="q-mr-sm"
            debounce="300"
            v-model="filterText"
            placeholder="Search"
          >
            <template v-slot:append>
              <q-icon name="search" />
            </template>
          </q-input>
        </template>
        <!-- <template v-slot:body-cell-orsource="props">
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
        </template> -->
        <template v-slot:body-cell-gross_sales="props">
          <q-td>
            <q-input
              outlined
              style="width: 100px"
              step="any"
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
              step="any"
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
              step="any"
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
              step="any"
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
              step="any"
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
              step="any"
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
            @click="removeRow(props.row.orsource, props.row.ornumber)"
          />
        </template>
      </q-table>

      <!-- <div class="q-gutter-y-md column items-end col-xs-12 col-md-12 q-px-sm">
        <div align="right">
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
      </div> -->
    </CardContainer>
  </PageWrapper>
  <LoadingComponent :isLoading="isLoading" />
</template>
