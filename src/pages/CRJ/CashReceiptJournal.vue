<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardCntainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive } from 'vue';
import useCRMStore from 'src/stores/crm-store/crm-store';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { useQuasar } from 'quasar';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useCRJStore } from 'src/stores/AccountsReceivable/CRJ/crj-store';
import { crj_columns } from './constants/columns';

import DateRangeAndBranch from 'src/components/AccountsReceivable/DateRangeAndBranch.vue';

const $q = useQuasar();
const rows = ref([]);
const crjStore = useCRJStore();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const isExtract = ref(false);
const crjData = reactive({
  brcode: '',
  dateFrom: '',
  dateTo: '',
  contract_no: '',
});

const filter = ref('');
const branch = ref<BranchArray[]>([]);
const branchLoading = ref<boolean>(false);
const crmStore = useCRMStore();

onMounted(async () => {
  branchLoading.value = true;
  branch.value = branch.value = await crmStore.getBranch(
    currentUser.user.brcode,
    currentUser.user.EmpId
  );
  optionBranch.options = branch.value;
  optionBranch.optionClone = branch.value;
  branchLoading.value = false;
});

const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'brloc',
  optionValue: 'brcode',
  key: 'brloc',
  model: crjData,
});

const extract = async () => {
  const data_check = [
    { name: 'branch code', value: crjData.brcode },
    { name: 'date from', value: crjData.dateFrom },
    { name: 'date to', value: crjData.dateTo },
  ];

  for (const check of data_check) {
    if (check.value == null || check.value == '') {
      $q.notify({
        message: 'Please provide ' + check.name + '.',
        type: 'negative',
      });

      return;
    }
  }

  const formData = {
    brcode: crjData.brcode.trim(),
    dateFrom: crjData.dateFrom.replace(/\//g, '-'),
    dateTo: crjData.dateTo.replace(/\//g, '-'),
  };

  const response = await crjStore.extractionCRJ(formData);
  rows.value = response;
};

const print = async () => {
  const formData = {
    brcode: crjData.brcode.trim(),
    dateFrom: crjData.dateFrom.replace(/\//g, '-'),
    dateTo: crjData.dateTo.replace(/\//g, '-'),
  };

  try {
    await crjStore.printCRJ(formData);
  } catch (error) {
    console.log(error);
  }
};

const post = async () => {
  const formData = {
    brcode: crjData.brcode.trim(),
    dateFrom: crjData.dateFrom.replace(/\//g, '-'),
    dateTo: crjData.dateTo.replace(/\//g, '-'),
  };

  try {
    await crjStore.postCRJ(formData);
  } catch (e) {
    console.log(e);
  }
};

const unpost = async () => {
  const formData = {
    brcode: crjData.brcode.trim(),
    dateFrom: crjData.dateFrom.replace(/\//g, '-'),
    dateTo: crjData.dateTo.replace(/\//g, '-'),
  };

  try {
    await crjStore.unpostCRJ(formData);
  } catch (e) {
    console.log(e);
  }
};
</script>
<template>
  <PageWrapper>
    <PageTittle />
    <CardCntainer>
      <div class="row">
        <DateRangeAndBranch
          :data="crjData"
          :branchLoading="branchLoading"
          :optionBranch="optionBranch"
        />

        <div class="col-12 q-px-sm" align="right">
          <q-btn-group push>
            <q-btn
              push
              label="EXTRACT"
              color="green"
              icon="system_update_alt"
              @click="extract"
              :loading="isExtract"
            >
            </q-btn>
            <q-btn
              push
              label="PRINT"
              color="cyan-7"
              icon="print"
              @click="print"
            />

            <q-btn
              push
              label="POST"
              color="blue-7"
              icon="thumb_up"
              @click="post"
            />

            <q-btn
              show="currentUser.user.Department == 'MIS'"
              push
              label="UNPOST"
              color="grey-8"
              icon="thumb_down"
              @click="unpost"
            />
          </q-btn-group>
        </div>
      </div>
    </CardCntainer>

    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="crj_columns"
      row-key="uid"
      :filter="filter"
      :loading="isExtract"
      :rows-per-page-options="[5, 10]"
      no-data-label="No Records Available."
      v-if="rows.length > 0"
    >
      <template v-slot:top>
        <q-space />
        <q-input dense debounce="300" v-model="filter" placeholder="Search">
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <!-- <template v-slot:body-cell-action="props">
          <q-td>
            <q-btn
              dense
              round
              flat
              icon="print"
              align="right"
              @click="print(props.row)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                Print
              </q-tooltip>
            </q-btn>
          </q-td>
        </template> -->
    </q-table>
  </PageWrapper>
</template>
