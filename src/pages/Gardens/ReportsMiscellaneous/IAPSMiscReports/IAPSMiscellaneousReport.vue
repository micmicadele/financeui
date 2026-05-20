<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import PageContainer from 'src/components/PageContainer.vue';
import CardContainer from 'src/components/CardContainer.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import SelectFilter from 'src/components/SelectFilter.vue';
import useIapsMiscStore from 'src/stores/gardens/ReportsMiscellaneous/IAPSMisc/iaps-miscs';
import { dmcmCols,miscCols} from '../constants/iapsColumns';
import { BranchArray, OptionArray } from 'src/hooks/models';
import { iaps_misc } from '../constants/options';
import { useQuasar, SessionStorage } from 'quasar';
import { useNotify } from 'src/hooks/useNotify';
import useAuthStore from 'src/stores/auth-user/auth-user';
const { danger, success } = useNotify();
const $q = useQuasar();
const authStore = useAuthStore();
const company = SessionStorage.getItem('company');
const isLoading = ref(false);
const filter = ref('');
const { getReport, printReport } = useIapsMiscStore();
const iapsData = reactive({
  branch_code: '',
  dateFrom: '',
  dateTo: '',
  brcode: '',
  rpType: '',
  columns: [],
  row_datas: [],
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
    case 'DMCM':
      iapsData.columns = dmcmCols;
      break;
    case 'ITP':
      iapsData.columns = miscCols;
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
      window.open(url, iapsData.rpType, 'width=1250,height=500,top=100,left=150');
    }


  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
  isLoading.value = false;
};
const recomputeRow= (
  label: string,
  brC: string,
  ornum: string,
  newAmount: number)
  =>{

  }
const removeRow = async (seq:string,dv:string) => {
console.log('s');
};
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
          <q-input
            class="col-xs-12 col-md-3 q-px-sm"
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
            class="col-xs-12 col-md-3 q-px-sm"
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

        <template v-if="iapsData.rpType == 'ITP'"   v-slot:body-cell-brcode="props">
        <q-td>
            <q-input
              outlined
              style="width: 65px"
              v-model.number="props.row.brcode"
              input-class="text-left"
              step="any"
              @blur="
                recomputeRow(
                  'brcode',
                  props.row.brcode,
                  props.row.seq,
                  props.row.dvdisp,
                )
              "
              type="number"
              dense
              borderless
            />
          </q-td>
        </template>
        <template v-if="iapsData.rpType == 'ITP'"   v-slot:body-cell-tin="props">
        <q-td>
            <q-input
              outlined
              style="width: 150px"
              v-model.number="props.row.tin"
              input-class="text-left"
              step="any"
              type="number"
              dense
              borderless
            />
          </q-td>
        </template>
        <template v-if="iapsData.rpType == 'ITP'"   v-slot:body-cell-registered_name="props">
        <q-td>
            <q-input
              outlined
              style="width: 300px"
              v-model.number="props.row.registered_name"
              input-class="text-left"
              step="any"

              dense
              borderless
            />
          </q-td>
        </template>
        <template v-if="iapsData.rpType == 'ITP'"   v-slot:body-cell-address1="props">
        <q-td>
            <q-input
              outlined
              style="width: 300px"
              v-model.number="props.row.address1"
              input-class="text-left"
              step="any"

              dense
              borderless
            />
          </q-td>
        </template>
        <template v-if="iapsData.rpType == 'ITP'"   v-slot:body-cell-address2="props">
        <q-td>
            <q-input
              outlined
              style="width: 300px"
              v-model.number="props.row.address2"
              input-class="text-left"
              step="any"

              dense
              borderless
            />
          </q-td>
        </template>
        <template v-if="iapsData.rpType == 'ITP'"   v-slot:body-cell-services="props">
        <q-td>
            <q-input
              outlined
              style="width: 100px"
              v-model.number="props.row.services"
              input-class="text-right"
              step="any"
              type="number"
              dense
              borderless
            />
          </q-td>
        </template>
        <template v-if="iapsData.rpType == 'ITP'"   v-slot:body-cell-capitalgoods="props">
        <q-td>
            <q-input
              outlined
              style="width: 100px"
              v-model.number="props.row.capitalgoods"
              input-class="text-right"
              step="any"
              type="number"
              dense
              borderless
            />
          </q-td>
        </template>
        <template v-if="iapsData.rpType == 'ITP'"   v-slot:body-cell-othergoods="props">
        <q-td>
            <q-input
              outlined
              style="width: 100px"
              v-model.number="props.row.othergoods"
              input-class="text-right"
              step="any"
              type="number"
              dense
              borderless
            />
          </q-td>
        </template>
        <template v-if="iapsData.rpType == 'ITP'"   v-slot:body-cell-intTax="props">
        <q-td>
            <q-input
              outlined
              style="width: 100px"
              v-model.number="props.row.intTax"
              input-class="text-right"
              step="any"
              type="number"
              dense
              borderless
            />
          </q-td>
        </template>
        <template v-if="iapsData.rpType == 'ITP'"   v-slot:body-cell-intTaxDv="props">
        <q-td>
            <q-input
              outlined
              style="width: 100px"
              v-model.number="props.row.intTaxDv"
              input-class="text-right"
              step="any"
              type="number"
              dense
              borderless
            />
          </q-td>
        </template>
           <template v-if="iapsData.rpType == 'ITP'"  v-slot:body-cell-action="props" >
          <q-btn
            round
            flat
            color="red-6"
            icon="delete"
            @click="removeRow(props.row.seq, props.row.dvdisp)"
          />
        </template>
      </q-table>

    </PageContainer>
    </PageWrapper>
</template>
