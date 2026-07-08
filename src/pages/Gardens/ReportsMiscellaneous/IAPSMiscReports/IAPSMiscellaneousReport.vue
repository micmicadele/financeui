<script setup lang="ts">
import { onMounted, reactive, ref, watch, computed } from 'vue';
import PageContainer from 'src/components/PageContainer.vue';
import CardContainer from 'src/components/CardContainer.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import SelectFilter from 'src/components/SelectFilter.vue';
import useIapsMiscStore from 'src/stores/gardens/ReportsMiscellaneous/IAPSMisc/iaps-miscs';
import { dmcmCols, miscCols, wTaxCols } from '../constants/iapsColumns';
import { BranchArray, OptionArray } from 'src/hooks/models';
import { iaps_misc } from '../constants/options';
import { useQuasar, SessionStorage } from 'quasar';
import * as XLSX from 'xlsx';
import { useNotify } from 'src/hooks/useNotify';
import useAuthStore from 'src/stores/auth-user/auth-user';
import AddingNewRow from '../components/AddingNewRow.vue';
const { danger, success, warning } = useNotify();
const $q = useQuasar();
const authStore = useAuthStore();
const company = SessionStorage.getItem('company');
const isLoading = ref(false);
const filter = ref('');
const { getReport, printReport, saveIntTax, getTinInfo, getReportDataCsv } =
  useIapsMiscStore();
const pagination = ref({
  rowsPerPage: 0,
});
const newDataRow = reactive({
  Seq: '',
  ContNo: '',
  DvNo: '',
  RefDoc: '',
  Br: '',
  Tin: '',
  uid: '',
  DvDate: '',
  Services: 0,
  Capital: 0,
  OtherCapital: 0,
  IntTax: 0,
  IntTaxDv: 0,
  RegName: '',
  Add1: '',
  Add2: '',
  Gross: 0,
  TaxCode: '',
  TaxRate: '',
  TaxAmount: 0,
  isDeleted: 0,
});
const iapsData = reactive({
  branch_code: '',
  dateFrom: '',
  dateTo: '',
  brcode: '',
  rpType: '',
  rpText: '',
  columns: [],
  row_datas: ref<Array<object>>([]),
  CloneData: ref<Array<object>>([]),
  totalServices: 0,
  totalGross: 0,
  totalTaxAmount: 0,
  totalCapital: 0,
  totalOtherCap: 0,
  totalInput: 0,
  totalInputDv: 0,
});
const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'branch_location',
  optionValue: 'branch_code',
  key: 'branch_code',
  model: iapsData,
});
const optionReports = reactive({
  label: 'Report Type',
  options: [] as OptionArray[],
  optionClone: [] as OptionArray[],
  optionLabel: 'type',
  optionValue: 'val',
  key: 'rpType',
  model: iapsData,
});
const handleOptionOnChange = (data: any) => {
  iapsData.rpText = data.type;
  iapsData.rpType = data.val;
};
const handleBranchOnChange = (data: any) => {
  iapsData.brcode = data.branch_code;
};
const getData = async () => {
  const response = await authStore.getBranchesForCompany(company);

  optionBranch.options = optionBranch.optionClone = response;
  optionBranch.options = optionBranch.optionClone = response;
  optionReports.options = optionReports.optionClone = iaps_misc;

  isLoading.value = false;
  return;
};
onMounted(async () => {
  await getData();
  // rows.value = sampleData;
});
const validate = () => {
  let status = false;

  if (!iapsData.branch_code && !iapsData.dateFrom && !iapsData.dateTo) {
    danger('Please complete all fields.');
    status = true;
  }

  return status;
};
const confirmAction = (action: string) => {
  let msg = '';

  switch (action) {
    case 'extraction':
      msg = 'extract ' + iapsData.rpType + ' ? ';
      break;
    case 'print':
      msg = 'print ' + iapsData.rpType + ' ? ';
      break;
    case 'save':
      msg = 'save ' + iapsData.rpType + ' ? ';
      break;
    case 'addEntry':
      if (iapsData.rpType == 'ITP') {
        msg = 'add new Input Tax Entry?';
      } else {
        msg = 'add new W/Tax Entry?';
      }
      break;
    case 'csv':
      msg = 'download csv file of ' + iapsData.rpType + '? ';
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
        case 'print':
          handleGeneratePrint();
          break;
        case 'save':
          saveTable();
          break;
        case 'addEntry':
          iapsData.CloneData.push(newDataRow);
          iapsData.row_datas = iapsData.CloneData.filter(
            (ordata) => Number(ordata.isDeleted) == 0
          );
          computeForTotals();
          isLoading.value = false;
          break;
        case 'csv':
          handleExcelDownload();
          break;
      }
    })
    .onCancel(() => {
      console.log('cancelled');
    });
};
const view = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: iapsData.rpType,
    };
    iapsData.row_datas = [];
    iapsData.columns = [];
    const response = await getReport(formData);

    if (iapsData.rpType == 'ITP') {
      if (response.Posted == 1 && response.success == false) {
        danger(`${response.message}`);
        isLoading.value = false;
        return;
      }

      iapsData.totalServices = response.Services;
      iapsData.totalCapital = response.Capital;
      iapsData.totalOtherCap = response.OtherCap;
      iapsData.totalInput = response.InputTax;
    }
    if (iapsData.rpType == 'WTP') {
      if (response.Posted == 1 && response.success == false) {
        danger(`${response.message}`);
        isLoading.value = false;

        return;
      }

      iapsData.totalGross = response.TotalGross;
      iapsData.totalTaxAmount = response.TotalWtax;
    }
    iapsData.CloneData = response.Rows;
    iapsData.row_datas = response.Rows;

    setColumns();
    success(response?.message);
    isLoading.value = false;
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
  isLoading.value = false;
};
const setColumns = () => {
  // console.log(pcvCols);
  switch (iapsData.rpType) {
    case 'DMCM':
      iapsData.columns = dmcmCols;
      break;
    case 'ITP':
      iapsData.columns = miscCols;
      break;
    case 'WTP':
      iapsData.columns = wTaxCols;
      break;
  }
};
const handleGeneratePrint = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: iapsData.rpType,
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      window.open(
        url,
        iapsData.rpType,
        'width=1250,height=500,top=100,left=150'
      );
    }
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
  isLoading.value = false;
};
const recomputeRow = (
  label: string,
  seq: string,
  uid: string,
  newAmount: number
) => {
  switch (label) {
    case 'services':
      iapsData.row_datas = iapsData.row_datas.map((item) =>
        item.uid == uid && item.Seq == seq
          ? { ...item, Services: newAmount }
          : item
      );
      iapsData.CloneData = iapsData.CloneData.map((item) =>
        item.uid == uid && item.Seq == seq
          ? { ...item, Services: newAmount }
          : item
      );
      break;
    case 'capitalgoods':
      iapsData.row_datas = iapsData.row_datas.map((item) =>
        item.uid == uid && item.Seq == seq
          ? { ...item, Capital: newAmount }
          : item
      );
      iapsData.CloneData = iapsData.CloneData.map((item) =>
        item.uid == uid && item.Seq == seq
          ? { ...item, Capital: newAmount }
          : item
      );
      break;
    case 'othergoods':
      iapsData.row_datas = iapsData.row_datas.map((item) =>
        item.uid == uid && item.Seq == seq
          ? { ...item, OtherCapital: newAmount }
          : item
      );
      iapsData.CloneData = iapsData.CloneData.map((item) =>
        item.uid == uid && item.Seq == seq
          ? { ...item, OtherCapital: newAmount }
          : item
      );
      break;
    case 'intTax':
      iapsData.row_datas = iapsData.row_datas.map((item) =>
        item.uid == uid && item.Seq == seq
          ? { ...item, IntTax: newAmount }
          : item
      );
      iapsData.CloneData = iapsData.CloneData.map((item) =>
        item.uid == uid && item.Seq == seq
          ? { ...item, IntTax: newAmount }
          : item
      );
      break;
  }
  computeForTotals();
};

const computeForTotals = () => {
  if (iapsData.rpType == 'WTP') {
    const computeGross = computed(() => {
      return iapsData.row_datas.reduce((sum, row) => {
        return sum + parseFloat(String(row.Gross || 0).replace(/,/g, ''));
      }, 0);
    });
    const computeTaxAmount = computed(() => {
      return iapsData.row_datas.reduce((sum, row) => {
        return sum + parseFloat(String(row.TaxAmount || 0).replace(/,/g, ''));
      }, 0);
    });

    iapsData.totalGross = Intl.NumberFormat().format(computeGross.value);
    iapsData.totalTaxAmount = Intl.NumberFormat().format(
      computeTaxAmount.value
    );
  }
  if (iapsData.rpType == 'ITP') {
    const computeServices = computed(() => {
      return iapsData.row_datas.reduce((sum, row) => {
        return sum + parseFloat(String(row.Services || 0).replace(/,/g, ''));
      }, 0);
    });
    const computeCapital = computed(() => {
      return iapsData.row_datas.reduce((sum, row) => {
        return sum + parseFloat(String(row.Capital || 0).replace(/,/g, ''));
      }, 0);
    });
    const computeOtherCapital = computed(() => {
      return iapsData.row_datas.reduce((sum, row) => {
        return (
          sum + parseFloat(String(row.OtherCapital || 0).replace(/,/g, ''))
        );
      }, 0);
    });
    const computeInputTax = computed(() => {
      return iapsData.row_datas.reduce((sum, row) => {
        return sum + parseFloat(String(row.IntTax || 0).replace(/,/g, ''));
      }, 0);
    });
    const computeInputTaxDv = computed(() => {
      return iapsData.row_datas.reduce((sum, row) => {
        return sum + parseFloat(String(row.IntTaxDv || 0).replace(/,/g, ''));
      }, 0);
    });

    iapsData.totalServices = Intl.NumberFormat().format(computeServices.value);
    iapsData.totalCapital = Intl.NumberFormat().format(computeCapital.value);
    iapsData.totalOtherCap = Intl.NumberFormat().format(
      computeOtherCapital.value
    );
    iapsData.totalInput = Intl.NumberFormat().format(computeInputTax.value);
    iapsData.totalInputDv = Intl.NumberFormat().format(computeInputTaxDv.value);
  }
};
const recompWtax = (
  label: string,
  seq: string,
  trate: number,
  uid: string,
  newAmount: number
) => {
  let newrate = 0;
  if (label == 'gross') {
    let computeVal = parseFloat(newAmount.replace(/,/g, '')) * (trate / 100);
    computeVal = Intl.NumberFormat().format(
      Number(String(computeVal).replace(/,/g, ''))
    );
    newAmount = Intl.NumberFormat().format(
      Number(String(newAmount).replace(/,/g, ''))
    );

    iapsData.row_datas = iapsData.row_datas.map((item) =>
      item.uid == uid && item.Seq == seq
        ? { ...item, Gross: newAmount, TaxAmount: computeVal }
        : item
    );
    iapsData.CloneData = iapsData.CloneData.map((item) =>
      item.uid == uid && item.Seq == seq
        ? { ...item, Gross: newAmount, TaxAmount: computeVal }
        : item
    );
    computeForTotals();
  }
  if (label == 'tcode') {
    switch (newAmount) {
      case 'WC100':
        newrate = 5;
        break;
      case 'WI100':
        newrate = 5;
        break;
      case 'WI120':
        newrate = 2;
        break;
      case 'WC120':
        newrate = 2;
        break;
      case 'WI140':
        newrate = 10;
        break;
      case 'WC158':
        newrate = 1;
        break;
      case 'WI158':
        newrate = 1;
        break;
      case 'WC160':
        newrate = 2;
        break;
      case 'WI160':
        newrate = 2;
        break;
      default:
        newrate = 2;
        break;
    }
    const dataTax = iapsData.row_datas.filter((taxData) => taxData.uid == uid);
    const computeVal =
      parseFloat(dataTax[0].Gross.replace(/,/g, '')) * (newrate / 100);
    iapsData.row_datas = iapsData.row_datas.map((item) =>
      item.uid == uid && item.Seq == seq
        ? {
            ...item,
            TaxAmount: computeVal,
            TaxRate: newrate,
            TaxCode: newAmount,
          }
        : item
    );
    iapsData.CloneData = iapsData.CloneData.map((item) =>
      item.uid == uid && item.Seq == seq
        ? {
            ...item,
            TaxAmount: computeVal,
            TaxRate: newrate,
            TaxCode: newAmount,
          }
        : item
    );
  }
  computeForTotals();
};
const saveTable = async () => {
  isLoading.value = true;
  const formData = {
    data: { ...iapsData.CloneData },
    brcode: iapsData.brcode,
    dateFrom: iapsData.dateFrom,
    dateTo: iapsData.dateTo,
    type: iapsData.rpType,
  };

  try {
    const response = await saveIntTax(formData);
    if (response.data.Posted == 1) {
      isLoading.value = false;
      warning(response?.data.message);
    }
    if (response.data.Posted == 0) {
      isLoading.value = false;
      success(response?.data.message);
    }
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
};

function rowsFromColumns(columns, rows) {
  return rows.map((row) => {
    const obj = {};

    columns.forEach((col) => {
      obj[col.label] =
        typeof col.field === 'function' ? col.field(row) : row[col.field];
    });

    return obj;
  });
}
const handleExcelDownload = async () => {
  const formData = {
    dateFrom: iapsData.dateFrom,
    dateTo: iapsData.dateTo,
    brcode: iapsData.brcode,
    rpType: iapsData.rpType,
  };
  iapsData.columns = [];
  const response = await getReportDataCsv(formData);
  const wb = XLSX.utils.book_new();
  if (response.success == true) {
    setColumns();
    // Sheet 1
    const sheet1Data = rowsFromColumns(iapsData.columns, response.Rows);
    const ws1 = XLSX.utils.json_to_sheet(sheet1Data);
    XLSX.utils.book_append_sheet(wb, ws1, iapsData.rpType);
  } else {
    danger(`${response.message}`);
    isLoading.value = false;
    return;
  }

  // Export
  XLSX.writeFile(wb, iapsData.rpType + '.xlsx');

  isLoading.value = false;
};
watch(
  () => iapsData.dateFrom,
  (newDate) => {
    if (!newDate) return;

    const selectedDate = new Date(newDate);
    const lastDay = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth() + 1,
      0
    );

    const yyyy = lastDay.getFullYear();
    const mm = String(lastDay.getMonth() + 1).padStart(2, '0');
    const dd = String(lastDay.getDate()).padStart(2, '0');

    iapsData.dateTo = `${yyyy}-${mm}-${dd}`;
  }
);
const saveNewEntry = async () => {
  confirmAction('addEntry');
};
const addRow = () => {
  const last = iapsData.row_datas[iapsData.row_datas.length - 1];
  console.log(last.Seq);
  newDataRow.uid = parseInt(last.uid) + 1;
  newDataRow.Seq = parseInt(last.Seq) + 1;
  newDataRow.ContNo = '';
  newDataRow.DvNo = 'Q-' + (parseInt(last.Seq) + 1);
  newDataRow.RefDoc = 'Q-' + (parseInt(last.Seq) + 1);
  newDataRow.Br = iapsData.brcode;
  newDataRow.DvDate = '';
  newDataRow.Tin = '';
  newDataRow.RegName = '';
  newDataRow.Add1 = '';
  newDataRow.Add2 = '';
  newDataRow.Gross = 0;
  newDataRow.TaxCode = '';
  newDataRow.TaxRate = '';
  newDataRow.TaxAmount = 0;
  modalDialogProps.type = iapsData.rpType;
  modalDialogProps.title = 'Add New Tax Entry';
  modalDialogProps.show = true;
};
const getInfo = async () => {
  const formData = {
    tin: newDataRow.Tin,
  };

  const response = await getTinInfo(formData);
  if (response.success == true) {
    newDataRow.RegName = response.Info.RegName;
    newDataRow.Add1 = response.Info.Address1;
    newDataRow.Add2 = response.Info.Address2;
    success(response.message);
  } else {
    danger(response.message);
  }
};
const removeRow = (seq: string, uid: string) => {
  $q.dialog({
    title: 'Confirm',
    message: 'Would you like to remove this WTax?',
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
      iapsData.row_datas = iapsData.row_datas.map((item) =>
        item.Seq == seq && item.uid == uid ? { ...item, isDeleted: 1 } : item
      );

      iapsData.CloneData = iapsData.CloneData.map((item) =>
        item.Seq == seq && item.uid == uid ? { ...item, isDeleted: 1 } : item
      );
      iapsData.row_datas = iapsData.row_datas.filter(
        (ordata) => Number(ordata.isDeleted) == 0
      );
      computeForTotals();
    })
    .onCancel(() => {
      console.log('cancelled');
    });
};
const computeGrTx = async () => {
  let trate = 0;
  const gros = parseFloat(String(newDataRow.Gross || 0).replace(/,/g, ''));
  switch (newDataRow.TaxCode) {
    case 'WC100':
      trate = 5;
      break;
    case 'WI120':
      trate = 2;
      break;
    case 'WC120':
      trate = 2;
      break;
    case 'WI140':
      trate = 10;
      break;
    case 'WC158':
      trate = 1;
      break;
    case 'WI158':
      trate = 1;
      break;
    case 'WC160':
      trate = 2;
      break;
    default:
      trate = 5;
      break;
  }
  newDataRow.Gross = Intl.NumberFormat().format(gros);
  newDataRow.TaxRate = trate;
  newDataRow.TaxAmount = Intl.NumberFormat().format(gros * (trate / 100));
};
const modalDialogProps = reactive({
  title: 'Add New Reconciliation Entry',
  show: false,
  model: newDataRow,
  type: iapsData.rpType,
  blurTin: getInfo,
  computeFunction: computeGrTx,
  key: '',
  action: saveNewEntry, // Specify the type explicitly
});
</script>
<template>
  <PageWrapper>
    <AddingNewRow :dialog="modalDialogProps" />

    <PageContainer>
      <CardContainer>
        <div class="row">
          <SelectFilter
            design="col-xs-12 col-md-3 q-px-sm"
            :optionProps="optionBranch"
            icon="location_on"
            :action="handleBranchOnChange"
            :single="false"
            :required="false"
            :loading="isLoading"
          />
          <SelectFilter
            design="col-xs-12 col-md-3 q-px-sm"
            :optionProps="optionReports"
            icon="article"
            :action="handleOptionOnChange"
            :single="false"
            :loading="isLoading"
          />
          <q-input
            class="col-xs-12 col-md-3 q-px-sm"
            outlined
            readonly
            :loading="isLoading"
            use-input
            fill-input
            v-model="iapsData.dateFrom"
            label="Date From"
          >
            <template v-slot:prepend>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="iapsData.dateFrom" minimal mask="YYYY-MM-DD">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
          <q-input
            class="col-xs-12 col-md-3 q-px-sm"
            outlined
            readonly
            use-input
            fill-input
            :loading="isLoading"
            v-model="iapsData.dateTo"
            label="Date To"
          >
            <template v-slot:prepend>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="iapsData.dateTo" minimal mask="YYYY-MM-DD">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
          <div
            class="q-gutter-y-md column items-end col-xs-12 col-md-12 q-px-sm"
          >
            <q-btn-group push>
              <q-btn
                push
                label="Print"
                :loading="isLoading"
                color="secondary"
                icon="print"
                @click="confirmAction('print')"
              >
              </q-btn>
              <q-btn
                push
                label="CSV"
                :loading="isLoading"
                color="primary"
                icon="article"
                @click="confirmAction('csv')"
              >
              </q-btn>
              <q-btn
                push
                label="Extract"
                :loading="isLoading"
                color="green"
                icon="keyboard_return"
                @click="confirmAction('extraction')"
              >
              </q-btn>
            </q-btn-group>
          </div>
        </div>
      </CardContainer>
      <q-table
        v-if="iapsData.row_datas.length > 0"
        :rows="iapsData.row_datas"
        :columns="iapsData.columns"
        binary-state-sort
        no-data-label="No Data Available"
        :filter="filter"
        v-model:pagination="pagination"
        :loading="isLoading"
        :rows-per-page-options="[0]"
      >
        <template v-slot:top>
          <!-- <q-btn
            push
            class="q-mx-md q-my-md"
            label="Print"
            icon="print"
            color="positive"
            @click="confirmAction('print')"
          /> -->
          <div class="col-2 q-table__title">{{ iapsData.rpText }}</div>
          <q-space />

          <q-input
            dense
            rounded
            outlined
            input-class="q-ml-md"
            debounce="300"
            v-model="filter"
            placeholder="Search"
          >
            <template v-slot:append>
              <q-icon name="search" />
            </template>
          </q-input>
        </template>

        <template
          v-if="iapsData.rpType == 'WTP'"
          v-slot:body-cell-Gross="props"
        >
          <q-td>
            <q-input
              outlined
              style="width: 100px"
              v-model="props.row.Gross"
              input-class="text-right"
              step="any"
              @blur="
                recompWtax(
                  'gross',
                  props.row.Seq,
                  props.row.TaxRate,
                  props.row.uid,
                  props.row.Gross
                )
              "
              dense
              borderless
            />
          </q-td>
        </template>
        <template
          v-if="iapsData.rpType == 'WTP'"
          v-slot:body-cell-TaxCode="props"
        >
          <q-td>
            <q-input
              outlined
              style="width: 100px"
              v-model="props.row.TaxCode"
              input-class="text-center"
              step="any"
              @blur="
                recompWtax(
                  'tcode',
                  props.row.Seq,
                  props.row.TaxCode,
                  props.row.uid,
                  props.row.TaxCode
                )
              "
              dense
              borderless
            />
          </q-td>
        </template>
        <template v-if="iapsData.rpType == 'ITP'" v-slot:body-cell-Tin="props">
          <q-td>
            <q-input
              outlined
              style="width: 150px"
              v-model="props.row.Tin"
              input-class="text-left"
              step="any"
              dense
              borderless
            />
          </q-td>
        </template>
        <template
          v-if="iapsData.rpType == 'ITP'"
          v-slot:body-cell-RegName="props"
        >
          <q-td>
            <q-input
              outlined
              style="width: 300px"
              v-model="props.row.RegName"
              input-class="text-left"
              step="any"
              dense
              borderless
            />
          </q-td>
        </template>
        <template v-if="iapsData.rpType == 'ITP'" v-slot:body-cell-Add1="props">
          <q-td>
            <q-input
              outlined
              style="width: 300px"
              v-model="props.row.Add1"
              input-class="text-left"
              step="any"
              dense
              borderless
            />
          </q-td>
        </template>
        <template v-if="iapsData.rpType == 'ITP'" v-slot:body-cell-Add2="props">
          <q-td>
            <q-input
              outlined
              style="width: 300px"
              v-model="props.row.Add2"
              input-class="text-left"
              step="any"
              dense
              borderless
            />
          </q-td>
        </template>
        <template
          v-if="iapsData.rpType == 'ITP'"
          v-slot:body-cell-Services="props"
        >
          <q-td>
            <q-input
              outlined
              style="width: 100px"
              v-model="props.row.Services"
              input-class="text-right"
              @blur="
                recomputeRow(
                  'services',
                  props.row.Seq,
                  props.row.uid,
                  props.row.Services
                )
              "
              step="any"
              dense
              borderless
            />
          </q-td>
        </template>
        <template
          v-if="iapsData.rpType == 'ITP'"
          v-slot:body-cell-Capital="props"
        >
          <q-td>
            <q-input
              outlined
              style="width: 100px"
              v-model="props.row.Capital"
              input-class="text-right"
              step="any"
              @blur="
                recomputeRow(
                  'capitalgoods',
                  props.row.Seq,
                  props.row.uid,
                  props.row.Capital
                )
              "
              dense
              borderless
            />
          </q-td>
        </template>
        <template
          v-if="iapsData.rpType == 'ITP'"
          v-slot:body-cell-OtherCapital="props"
        >
          <q-td>
            <q-input
              outlined
              style="width: 100px"
              v-model="props.row.OtherCapital"
              input-class="text-right"
              step="any"
              @blur="
                recomputeRow(
                  'othergoods',
                  props.row.Seq,
                  props.row.uid,
                  props.row.OtherCapital
                )
              "
              dense
              borderless
            />
          </q-td>
        </template>
        <template
          v-if="iapsData.rpType == 'ITP'"
          v-slot:body-cell-IntTax="props"
        >
          <q-td>
            <q-input
              outlined
              style="width: 100px"
              v-model="props.row.IntTax"
              input-class="text-right"
              step="any"
              @blur="
                recomputeRow(
                  'intTax',
                  props.row.Seq,
                  props.row.uid,
                  props.row.IntTax
                )
              "
              dense
              borderless
            />
          </q-td>
        </template>

        <template
          v-if="iapsData.rpType == 'ITP' || iapsData.rpType == 'WTP'"
          v-slot:body-cell-action="props"
        >
          <q-btn
            v-if="iapsData.rpType == 'ITP'"
            round
            flat
            color="red-6"
            icon="delete"
            @click="removeRow(props.row.Seq, props.row.uid)"
          />
          <q-btn
            v-if="iapsData.rpType == 'WTP'"
            round
            flat
            color="red-6"
            icon="delete"
            @click="removeRow(props.row.Seq, props.row.uid)"
          />
        </template>
        <template
          v-if="iapsData.rpType == 'ITP' || iapsData.rpType == 'WTP'"
          v-slot:bottom
        >
          <div class="row">
            <q-btn
              push
              class="q-mx-md q-my-md"
              label="Add"
              icon="add"
              :loading="isLoading"
              color="green"
              @click="addRow"
            />
            <q-btn
              push
              class="q-mx-md q-my-md"
              label="Save"
              :loading="isLoading"
              icon="save"
              color="positive"
              @click="confirmAction('save')"
            />
          </div>
          <q-space />
          <div class="row">
            <q-input
              v-if="iapsData.rpType == 'ITP'"
              outlined
              dense
              readonly
              class="q-mx-md q-my-md"
              label="Total Services"
              style="width: 200px"
              input-class="text-right"
              v-model="iapsData.totalServices"
            />
            <q-input
              v-if="iapsData.rpType == 'ITP'"
              outlined
              dense
              readonly
              class="q-mx-md q-my-md"
              label="Total Capital"
              input-class="text-right"
              style="width: 200px"
              v-model="iapsData.totalCapital"
            />
            <q-input
              v-if="iapsData.rpType == 'ITP'"
              outlined
              dense
              readonly
              class="q-mx-md q-my-md"
              label="Total Other Goods"
              style="width: 200px"
              input-class="text-right"
              v-model="iapsData.totalOtherCap"
            />
            <q-input
              v-if="iapsData.rpType == 'ITP'"
              outlined
              dense
              readonly
              class="q-mx-md q-my-md"
              label="Total Input Tax"
              style="width: 200px"
              input-class="text-right"
              v-model="iapsData.totalInput"
            />
            <q-input
              v-if="iapsData.rpType == 'WTP'"
              outlined
              dense
              readonly
              class="q-mx-md q-my-md"
              label="Total Gross"
              style="width: 200px"
              input-class="text-right"
              v-model="iapsData.totalGross"
            />
            <q-input
              v-if="iapsData.rpType == 'WTP'"
              outlined
              dense
              readonly
              class="q-mx-md q-my-md"
              label="Total Tax Amount"
              style="width: 200px"
              input-class="text-right"
              v-model="iapsData.totalTaxAmount"
            />
          </div>
        </template>
      </q-table>
    </PageContainer>
  </PageWrapper>
</template>
