<script setup lang="ts">
import PageContainer from 'src/components/PageContainer.vue';
import CardContainer from 'src/components/CardContainer.vue';
import SelectFilter from 'src/components/SelectFilter.vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import PageWrapper from 'src/components/PageWrapper.vue';
import useIapsReportStore from 'src/stores/gardens/ReportsMiscellaneous/IAPSReports/iaps-reports';
import { pcvCols, rrfCols, vrbCols, cdrCols,scdCols,OCCols ,SACols, dcrCols ,jvmCols, dvmCols, drsimCols} from './constants/iapsColumns';
import { useNotify } from 'src/hooks/useNotify';
import { iaps_reports } from './constants/options';
import { useQuasar, SessionStorage } from 'quasar';
import { onMounted, reactive, ref } from 'vue';
import { BranchArray, OptionArray } from 'src/hooks/models';
const { danger, success } = useNotify();
const company = SessionStorage.getItem('company');
const authStore = useAuthStore();
const isLoading = ref(false);

const filter = ref('');
const iapsData = reactive({
  branch_code: '',
  dateFrom: '',
  dateTo: '',
  brcode: '',
  rpType: '',
  columns: [],
  row_datas: [],
});
const $q = useQuasar();
const { getReport, printReport } = useIapsReportStore();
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

const handleBranchOnChange = (data: any) => {
  iapsData.brcode = data.branch_code;
};
const handleOptionOnChange = (data: any) => {
  iapsData.rpType = data.val;
};

const getData = async () => {
  const response = await authStore.getBranchesForCompany(company);

  optionBranch.options = optionBranch.optionClone = response;
  optionBranch.options = optionBranch.optionClone = response;
  optionReports.options = optionReports.optionClone = iaps_reports;

  isLoading.value = false;
  return;
};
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
      msg = 'extract ' + iapsData.rpType.type + ' ? ';
      break;
    case 'print':
      msg = 'print ' + iapsData.rpType.type + ' ? ';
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
    case 'PCV':
      iapsData.columns = pcvCols;
      break;
    case 'RFRB':
      iapsData.columns = rrfCols;
      break;
    case 'VRB':
      iapsData.columns = vrbCols;
      break;
    case 'JVRB':
      iapsData.columns = vrbCols;
      break;
    case 'CRB':
      iapsData.columns = cdrCols;
      break;
       case 'SCD':
      iapsData.columns = scdCols;
      break;
    case 'OC':
      iapsData.columns = OCCols;
      break;
    case 'SA':
      iapsData.columns = SACols;
      break;
      case 'DCR':
      iapsData.columns = dcrCols;
      break;
       case 'JVM':
      iapsData.columns = jvmCols;
      break;
       case 'DVM':
      iapsData.columns = dvmCols;
      break;
      case 'DRSI':
      iapsData.columns = drsimCols;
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
      window.open(url, '_blank', 'width=1250,height=500,top=100,left=150');
    }
    if (iapsData.rpType == 'RFRB') {
      await printRFVSum();
      await printCRB();
    }
    if (iapsData.rpType == 'VRB') {
      await printVRB1();
    }
    if (iapsData.rpType == 'JVRB') {
      await printJVRB1();
    }
    if (iapsData.rpType == 'CRB') {
      await printCRB2();
      await printCRB3();
      await printCRB4();
    }
    if (iapsData.rpType == 'SA') {
      await printAdvances1();
      await printAdvances2();

    }
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
  isLoading.value = false;
};
const printRFVSum = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: 'RFVSum',
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank', 'width=1250,height=500,top=100,left=150');
    }
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
};
const printCRB = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: 'CRB',
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank', 'width=1250,height=500,top=100,left=150');
    }
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
};
const printVRB1 = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: 'VRB1',
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank', 'width=1250,height=500,top=100,left=150');
    }
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
};
const printJVRB1 = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: 'JVRB1',
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank', 'width=1250,height=500,top=100,left=150');
    }
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
};
const printCRB2 = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: 'CRB2',
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank', 'width=1250,height=500,top=100,left=150');
    }
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
};
const printCRB3 = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: 'CRB3',
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank', 'width=1250,height=500,top=100,left=150');
    }
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
};
const printCRB4 = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: 'CRB4',
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank', 'width=1250,height=500,top=100,left=150');
    }
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
};
const printAdvances1 = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: 'advance1',
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank', 'width=1250,height=500,top=100,left=150');
    }
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
};
const printAdvances2 = async () => {
  try {
    const formData = {
      dateFrom: iapsData.dateFrom,
      dateTo: iapsData.dateTo,
      brcode: iapsData.brcode,
      rpType: 'advance2',
    };

    const response = await printReport(formData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank', 'width=1250,height=500,top=100,left=150');
    }
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
};
onMounted(async () => {
  await getData();
  // rows.value = sampleData;
});
</script>

<template>
  <PageWrapper>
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
          <!-- <q-select
            outlined
            class="col-xs-12 col-md-3 q-px-sm"
            :options="iaps_reports"
            fill-input
            label="Report Type"
            v-model="iapsData.rpType"
            option-label="type"
            option-value="value"
            map-options
            lazy-rules
          /> -->

          <div class="col-xs-12 col-md-2 q-px-sm q-pb-md">
            <q-input
              outlined
              v-model="iapsData.brcode"
              label="Branch Code"
              readonly
            >
              <template v-slot:prepend>
                <q-icon name="pin" class="cursor-pointer"> </q-icon>
              </template>
            </q-input>
          </div>
          <q-input
            class="col-xs-12 col-md-2 q-px-sm"
            outlined
            readonly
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
            class="col-xs-12 col-md-2 q-px-sm"
            outlined
            readonly
            use-input
            fill-input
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
                label="Extract"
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
        :rows="iapsData.row_datas"
        :columns="iapsData.columns"
        binary-state-sort
        no-data-label=" - "
        :filter="filter"
        :loading="isLoading"
        :rows-per-page-options="[10, 20]"
      >
        <template v-slot:top>
          <q-btn
            push
            class="q-mx-md q-my-md"
            label="Print"
            icon="print"
            color="positive"
            @click="confirmAction('print')"
          />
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
          v-if="iapsData.rpType == 'RFRB'"
          v-slot:body-cell-Particular="props"
        >
          <q-td :props="props">
            <div v-html="props.row.Particular"></div>
          </q-td>
        </template>
        <template
          v-if="iapsData.rpType == 'RFRB'"
          v-slot:body-cell-RfvNum="props"
        >
          <q-td :props="props">
            <div v-html="props.row.RfvNum"></div>
          </q-td>
        </template>
        <template
          v-if="iapsData.rpType == 'RFRB'"
          v-slot:body-cell-RfvDate="props"
        >
          <q-td :props="props">
            <div v-html="props.row.RfvDate"></div>
          </q-td>
        </template>
        <template
          v-if="iapsData.rpType == 'RFRB'"
          v-slot:body-cell-RfvAmount="props"
        >
          <q-td :props="props">
            <div v-html="props.row.RfvAmount"></div>
          </q-td>
        </template>
        <template
          v-if="iapsData.rpType == 'RFRB'"
          v-slot:body-cell-JvNum="props"
        >
          <q-td :props="props">
            <div v-html="props.row.JvNum"></div>
          </q-td>
        </template>
        <template
          v-if="iapsData.rpType == 'RFRB'"
          v-slot:body-cell-CvNum="props"
        >
          <q-td :props="props">
            <div v-html="props.row.CvNum"></div>
          </q-td>
        </template>
        <template
          v-if="iapsData.rpType == 'PCV' || iapsData.rpType == 'DCR'"
          v-slot:body-cell-AcctCode="props"
        >
          <q-td :props="props">
            <div v-html="props.row.AcctCode"></div>
          </q-td>
        </template>
        <template
          v-if="iapsData.rpType == 'PCV' || iapsData.rpType == 'DCR'"
          v-slot:body-cell-cDebit="props"
        >
          <q-td :props="props">
            <div v-html="props.row.cDebit"></div>
          </q-td>
        </template>
        <template
          v-if="iapsData.rpType == 'PCV' || iapsData.rpType == 'DCR'"
          v-slot:body-cell-cCredit="props"
        >
          <q-td :props="props">
            <div v-html="props.row.cCredit"></div>
          </q-td>
        </template>
      </q-table>
    </PageContainer>
  </PageWrapper>
</template>
