<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardCntainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive } from 'vue';
import useFSStore from 'src/stores/FinancialStatement/gl-transaction';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useQuasar } from 'quasar';
import BranchAndCutoff from 'src/components/BranchAndCutoff.vue';
import { bal_columns } from './constants/columns';

const inputs = ref([
  { label: 'Account Count', model: '' },
  { label: 'Account Name', model: '', disable: true },
  { label: 'Particulars', model: '' },
  { label: 'Debit', model: 0 },
  { label: 'Credit', model: 0 },
]);
const $q = useQuasar();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const isExtracting = ref(false);
const isExtracted = ref(false);
const isPrinting = ref(false);
const fsData = reactive({
  brcode: '',
  dateFrom: '',
});
const rows = ref<Array<object>>([]);
const branch = ref<BranchArray[]>([]);
const branchLoading = ref<boolean>(false);
const fsStore = useFSStore();

onMounted(async () => {
  console.log($q);
  branchLoading.value = true;
  branch.value = branch.value = await fsStore.getBranch(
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
  model: fsData,
});

const extract = async () => {
  isExtracting.value = true;
  try {
    if (fsData.brcode && fsData.dateFrom) {
      console.log(currentUser.user.EmpId);

      console.log('extract');
      const formData = {
        userId: currentUser.user.EmpId,
        brcode: fsData.brcode,
        cutoffdate: fsData.dateFrom,
      };
      const response = await fsStore.extractGeneralLedgerBalance(formData);
      console.log(response?.data.data);

      rows.value = response?.data.data?.map((item: object, index: number) => ({
        ...item,
        no: index + 1,
      }));
      console.log(response?.data);
      if (response?.status === 200) {
        isExtracted.value = true;
      }
      $q.notify({
        message: `${response?.data.message}`,
        type: 'positive',
      });
    } else {
      $q.notify({
        message: "'Please fill all required details'",
        type: 'negative',
      });
    }
  } catch (error: any) {
    $q.notify({
      message: error.response?.data?.message || 'An unexpected error occurred.',
      type: 'negative',
    });

    console.error('Unpost failed:', error);
  }

  isExtracting.value = false;
};
const print = async () => {
  isPrinting.value = true;
  try {
    // console.log('print');
    // console.log(fsData.dateFrom);
    if (fsData.brcode && fsData.dateFrom) {
      const from = fsData.dateFrom.replace(/\//g, '-');

      const response = await fsStore.printGeneralLedgerBalance(
        fsData.brcode,
        from
      );
      const openPrint = response?.request.responseURL;
      window.open(openPrint, 'GLBalance');
    } else {
      $q.notify({
        message: 'Please fill all required details',
        type: 'negative',
      });
    }
  } catch (error) {}

  isPrinting.value = false;
};
</script>

<template>
  <PageWrapper>
    <PageTittle />
    <CardCntainer>
      <div class="row">
        <BranchAndCutoff
          :data="fsData"
          :branchLoading="branchLoading"
          :optionBranch="optionBranch"
        />
      </div>

      <div class="q-gutter-y-md column items-start col-xs-12 col-md-12 q-px-sm">
        <q-btn-group push>
          <q-btn
            push
            label="EXTRACT"
            color="green"
            icon="system_update_alt"
            @click="extract"
            :loading="isExtracting"
          />
          <q-btn
            push
            label="PRINT"
            color="cyan-7"
            icon="print"
            @click="print"
            :loading="isPrinting"
          />
        </q-btn-group>
      </div>
      <div
        v-if="isExtracted"
        class="q-gutter-md row items-start col-xs-12 col-md-12 q-px-sm"
      >
        <q-col
          v-for="(input, index) in inputs"
          :key="index"
          cols="3"
          class="q-mb-md"
        >
          <q-input
            v-model="input.model"
            :label="input.label"
            :disable="input.disable || isExtracting || isPrinting"
            outlined
            class="q-mt-sm"
          />
        </q-col>
        <q-col cols="1" class="q-mb-md">
          <q-btn
            label="Add"
            color="black"
            :disable="isExtracting || isPrinting"
            class="q-mt-md"
          />
        </q-col>
      </div>

      <q-table
        v-if="isExtracted"
        :rows="rows"
        :columns="bal_columns"
        row-key="no"
        :rows-per-page="Infinity"
      />
    </CardCntainer>
  </PageWrapper>
</template>
