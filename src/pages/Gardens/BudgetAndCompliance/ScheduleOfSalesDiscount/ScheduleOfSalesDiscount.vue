<script setup lang="ts">
import PageContainer from 'src/components/PageContainer.vue';
import CardContainer from 'src/components/CardContainer.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import { ref, onMounted, reactive, computed } from 'vue';
import SelectFilter from 'src/components/SelectFilter.vue';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import LoadingComponent from 'src/components/LoadingComponent.vue';
import useScheduleSalesStore from 'src/stores/gardens/BudgetAndCompliance/ScheduleSalesDiscount/schedulesales-discount';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { useQuasar, SessionStorage } from 'quasar';
import { useNotify } from 'src/hooks/useNotify';
import { schedule_columns } from '../constants/columns';
import { printPopUp } from 'src/hooks/usePopUp';
const { getSalesDiscountSC, printSalesDiscountSC } = useScheduleSalesStore();
const { danger, success, warning } = useNotify();
const $q = useQuasar();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const company = SessionStorage.getItem('company');
const isLoading = ref(false);
const rows = ref();
const pagination = ref({
  page: 1,
  rowsPerPage: 10,
});
const filter = ref('');
const rowsClone = ref();
const scData = reactive({
  branch_code: '',
  dateFrom: '',
  dateTo: '',
  br_code: '',
});
const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'branch_location',
  optionValue: 'branch_code',
  key: 'branch_code',
  model: scData,
});
const newRow = reactive({
  br_Code: '',
  OrNumber: '',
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
const handleBranchOnChange = (data: any) => {
  scData.br_code = data.branch_code;
};
onMounted(async () => {
  await getData();
  // rows.value = sampleData;
});
const getData = async () => {
  const response = await authStore.getBranchesForCompany(company);

  optionBranch.options =
    optionBranch.optionClone =
    optiontableBranch.options =
    optiontableBranch.optionClone =
      response;

  isLoading.value = false;
  return;
};
const validate = () => {
  let status = false;

  if (!scData.dateFrom && !scData.dateTo && !scData.branch_code) {
    danger('Please complete all fields.');
    status = true;
  }

  return status;
};
const confirmAction = (action: string) => {
  let msg = '';

  switch (action) {
    case 'extraction':
      msg = 'extract Schedule of Sales and Discount of SC?';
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
        // case 'save':
        //   saveTable();
        //   break;
        // case 'posting':
        //   postTable();
        //   break;
        case 'print':
          printList();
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
      dateFrom: scData.dateFrom,
      dateTo: scData.dateTo,
      br_code: scData.br_code,
    };
    rows.value = [];
    rowsClone.value = [];
    const response = await getSalesDiscountSC(formData);
    rows.value = response.data.tableData;
    rowsClone.value = response.data.tableData;
    success(response?.data.message);
    isLoading.value = false;
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
  isLoading.value = false;
};
const pagesNumber = computed(() => {
  return Math.ceil(rows.value.length / pagination.value.rowsPerPage);
});

const printList = async () => {
  try {
    const response = await printSalesDiscountSC(scData);
    if (response.status === 200) {
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank', 'width=1250,height=500,top=100,left=150');
    }
  } catch (error: any) {
    danger(`${error.response.data.message}`);
  }
  isLoading.value = false;
};
</script>
<template>
  <PageWrapper>
    <PageContainer>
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
              v-model="scData.br_code"
              label="Branch Code"
              readonly
            >
              <template v-slot:prepend>
                <q-icon name="pin" class="cursor-pointer"> </q-icon>
              </template>
            </q-input>
          </div>
          <q-input
            class="col-xs-12 col-md-3 q-px-sm"
            outlined
            readonly
            use-input
            fill-input
            v-model="scData.dateFrom"
            label="Date"
          >
            <template v-slot:prepend>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="scData.dateFrom" minimal mask="YYYY-MM-DD">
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
            v-model="scData.dateTo"
            label="Date"
          >
            <template v-slot:prepend>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="scData.dateTo" minimal mask="YYYY-MM-DD">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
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
          :filter="filter"
          flat
          bordered
          dense
          :columns="schedule_columns"
          class="my-header-main"
          v-model:pagination="pagination"
        >
          <template v-slot:bottom>
            <div class="row">
              <q-btn
                push
                class="q-mx-md q-my-md"
                label="Print"
                icon="print"
                color="positive"
                @click="confirmAction('print')"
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
              v-model="filter"
              placeholder="Search"
            >
              <template v-slot:append>
                <q-icon name="search" />
              </template>
            </q-input> </template
        ></q-table>
      </CardContainer>
    </PageContainer>
  </PageWrapper>
  <LoadingComponent :isLoading="isLoading" />
</template>
