<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useNotify } from 'src/hooks/useNotify';
import { SessionStorage, useQuasar } from 'quasar';
import DateRangeAndBranch from 'src/components/AccountsReceivable/DateRangeAndBranch.vue';
import { useSJStore } from 'src/stores/gardens/FinancialStatement/print-store/sj-store';
import { printPopUp } from 'src/hooks/usePopUp';
import PrintoutStatus from 'src/components/Dialogs/PrintoutStatus.vue';
import * as XLSX from 'xlsx';
const { danger, warning, pageLoading } = useNotify();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const company = SessionStorage.getItem('company')?.toString();
const loading = ref<boolean>(true);
const sjStore = useSJStore();
const $q = useQuasar();

const sjData = reactive({
  branch_code: '',
  dateFrom: '',
  dateTo: '',
  contract_no: '',
  empID: currentUser.user.EmpId,
});

const getData = async () => {
  const response = await authStore.getBranchAccess(
    currentUser.user.EmpId,
    company
  );

  optionBranch.options = optionBranch.optionClone = response;

  loading.value = false;
  return;
};

onMounted(async () => {
  await getData();
});

watch(
  () => loading.value,
  (newValue) => {
    pageLoading(newValue);
  }
);

const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'branch_location',
  optionValue: 'branch_code',
  key: 'branch_location',
  model: sjData,
});

const printStatusDialog = reactive({
  show: false,
  title: 'Status of Print-outs',
  icon: 'print',
  data: [] as { printout: string; status: number }[],
});

const print = async (format: 'pdf' | 'excel' = 'pdf') => {
  loading.value = true;

  const baseFormData = {
    date_from: sjData.dateFrom,
    date_to: sjData.dateTo,
    branch_code: sjData.branch_code,
    userid: sjData.empID,
    format: format,
  };

  const printJobs = [
    { type: 'sjprint', name: 'SJ' },
    { type: 'first', name: 'SJ-DBC' },
    { type: 'second', name: 'SJ-EXPANSION' },
    ...(sjData.branch_code === '004' ||
    sjData.branch_code === '002' ||
    sjData.branch_code === '011'
      ? [
          { type: 'thirdC', name: 'Original Lots (Child)' },
          { type: 'epiM', name: 'EPI Mother' },
        ]
      : [{ type: 'thirdM', name: 'Original Lots (Mother)' }]),
    { type: 'expansion', name: 'SJ-EXPANSION' },
    { type: 'epiC', name: 'EPI Child' },
  ];

  try {
    const fetchPromises = printJobs.map((job) =>
      sjStore.printSJ({
        ...baseFormData,
        type: job.type,
      })
    );

    const results = await Promise.allSettled(fetchPromises);

    // Export directly to Excel
    if (format === 'excel') {
      const normalizedResults = results.map((result) => {
        if (result.status === 'fulfilled') {
          return result;
        }

        // Axios error with response data
        if (result.reason?.response?.data) {
          return {
            status: 'fulfilled',
            value: {
              data: result.reason.response.data,
            },
          } as PromiseFulfilledResult<{ data: any }>;
        }

        return result;
      });
      console.log(normalizedResults);

      exportToExcel(normalizedResults);
      return;
    }

    // Existing PDF printing code
    let anyWindowOpened = false;

    results.forEach((result, index) => {
      let statusOfPrint = 1;

      if (result.status === 'fulfilled') {
        const blob = result.value.data;
        const url = window.URL.createObjectURL(blob);
        const win = printPopUp(printJobs[index].name, url);

        if (win) {
          win.focus();
          anyWindowOpened = true;
        } else {
          statusOfPrint = 2;
          warning(
            'Printing has failed, Please check your pop-up blocker settings.'
          );
        }
      } else {
        statusOfPrint = 0;
      }

      printStatusDialog.data.push({
        printout: printJobs[index].name,
        status: statusOfPrint,
      });
    });

    if (!anyWindowOpened) {
      danger('No data found to print.');
    }

    printStatusDialog.show = true;
  } catch (err) {
    console.error(err);
    danger('Something went wrong.');
  } finally {
    loading.value = false;
  }
};

const validate = () => {
  let status = false;

  if (
    sjData.branch_code == '' ||
    sjData.dateFrom == '' ||
    sjData.dateTo == ''
  ) {
    status = true;
    danger('Please complete all fields.');
  }

  if (sjData.dateFrom > sjData.dateTo) {
    status = true;
    danger('Please input proper date');
  }

  return status;
};

const confirmAction = (type: 'print' | 'excel') => {
  $q.dialog({
    title: type === 'print' ? 'Print this period?' : 'To Excel this period?',
    message: 'Would you like to proceed?',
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
      if (validate()) {
        return;
      }

      loading.value = true;

      if (type === 'print') {
        print('pdf');
      } else {
        print('excel');
      }
    })
    .onCancel(() => {
      console.log('cancelled');
    });
};
type TransformSJDataRawItem = {
  contract_date?: string;
  contract_number?: string;
  buyer?: string;
  no_of_lots?: number;
  lot_price?: number;
  doc_fee?: number;
  pcf?: number;
  sales?: number;
  remarks?: string;
};
type TransformSJDataItem = {
  category: string;
  branch: string;
  court: string;
  contract_date: string;
  contract_number: string;
  buyer: string;
  no_of_lots: number;
  lot_price: number;
  doc_fee: number;
  pcf: number;
  sales: number;
  remarks: string;
};
type SJDataResponse = {
  LOT?: Record<
    string,
    Record<string, Record<string, TransformSJDataRawItem[]>>
  >;
};
const transformSJData = (data: SJDataResponse): TransformSJDataItem[] => {
  const list: Array<{
    category: string;
    branch: string;
    court: string;
    contract_date: string;
    contract_number: string;
    buyer: string;
    no_of_lots: number;
    lot_price: number;
    doc_fee: number;
    pcf: number;
    sales: number;
    remarks: string;
  }> = [];

  if (!data?.LOT) return list;

  for (const lotType in data.LOT) {
    const branches = data.LOT[lotType];

    for (const branch in branches) {
      const courts = branches[branch];

      for (const court in courts) {
        const items = courts[court];

        for (const item of items) {
          list.push({
            category: lotType, // INSTALLMENT / CASH / COMPLETE
            branch,
            court,
            contract_date: item.contract_date ?? '',
            contract_number: item.contract_number ?? '',
            buyer: item.buyer ?? '',
            no_of_lots: item.no_of_lots ?? 0,
            lot_price: item.lot_price ?? 0,
            doc_fee: item.doc_fee ?? 0,
            pcf: item.pcf ?? 0,
            sales: item.sales ?? 0,
            remarks: item.remarks ?? '',
          });
        }
      }
    }
  }

  return list;
};
const exportToExcel = (
  response: Array<PromiseSettledResult<{ data: any }>>
) => {
  const wb = XLSX.utils.book_new();

  const sheetNames = [
    'SJ',
    'SJDBC',
    'SJEXP',
    'ORIGINAL_LOTS',
    'EPI_MOTHER',
    'EXPN',
    'EPIC',
  ];
  response.forEach((res, index) => {
    if (res.status !== 'fulfilled') return;
    const raw = res.value.data;
    const rows = transformSJData(raw);
    const ws = XLSX.utils.json_to_sheet(rows, {
      header: [
        'category',
        'branch',
        'court',
        'contract_date',
        'contract_number',
        'buyer',
        'no_of_lots',
        'lot_price',
        'doc_fee',
        'pcf',
        'sales',
        'remarks',
      ],
    });

    XLSX.utils.book_append_sheet(wb, ws, sheetNames[index] || `Sheet${index}`);
  });

  XLSX.writeFile(wb, 'SALES_JOURNAL.xlsx');
};
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <DateRangeAndBranch
          :data="sjData"
          :branchLoading="loading"
          :optionBranch="optionBranch"
        />
      </div>
      <div class="q-px-sm" align="right">
        <div class="row justify-end q-gutter-sm">
          <q-btn
            push
            label="EXCEL"
            color="green"
            icon="text_snippet"
            @click="confirmAction('excel')"
          />

          <q-btn
            push
            label="PRINT"
            color="cyan-7"
            icon="print"
            @click="confirmAction('print')"
          />
        </div>
      </div>
    </CardContainer>

    <PrintoutStatus :dialog="printStatusDialog" />
  </PageWrapper>
</template>
