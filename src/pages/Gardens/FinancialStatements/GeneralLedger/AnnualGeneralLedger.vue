<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardCntainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, computed } from 'vue';
import useCfsStore from 'src/stores/gardens/FinancialStatement/print-store/gl-transaction';
import SelectFilter from 'src/components/SelectFilter.vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import LoadingComponent from 'src/components/LoadingComponent.vue';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useQuasar } from 'quasar';

const $q = useQuasar();
const authStore = useAuthStore();
const isLoading = ref(false);
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const isViewing = ref(false);
const fssData = reactive({
  brcode: '',
  yearFrom: '',
});

const branch = ref<BranchArray[]>([]);
const branchLoading = ref<boolean>(false);
const fsStore = useCfsStore();

const handleBranchOnChange = (branch: any) => {
  fssData.brcode = branch.brcode;
};

if (!fssData.yearFrom) {
  fssData.yearFrom = new Date().getFullYear().toString();
}

const yearOptions = computed(() => {
  const minYear = Number(fssData.yearFrom) - 4;
  const maxYear = Math.min(Number(fssData.yearFrom) + 4, 2025);
  const options = [];

  for (let year = minYear; year <= maxYear; year++) {
    options.push({ label: year, value: year });
  }

  return options;
});

onMounted(async () => {
  branchLoading.value = true;
  branch.value = await fsStore.getBranch(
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
  model: fssData,
});

const view = async () => {
  isViewing.value = true;
  isLoading.value = true;
  const formData = {
    brcode: fssData.brcode,
    yearFrom: fssData.yearFrom,
  };

  try {
    if (fssData.brcode && fssData.yearFrom) {
      const response = await fsStore.viewAnnualLedger(formData);
      const openPrint = response?.request.responseURL;
      window.open(openPrint, 'annual-general-ledger', 'width=800,height=600');
    } else {
      $q.notify({
        message: 'Please fill all required details',
        type: 'negative',
      });
    }
  } catch (error) {
    console.error(error);
  }
  isViewing.value = false;
  isLoading.value = false;
};
</script>

<template>
  <PageWrapper>
    <PageTittle />
    <CardCntainer>
      <div class="row">
        <SelectFilter
          design="col-xs-12 col-md-6 q-px-sm "
          :optionProps="optionBranch"
          :action="handleBranchOnChange"
          icon="location_on"
          :single="false"
          :loading="branchLoading"
        />

        <q-select
          outlined
          class="col-xs-12 col-md-6 q-px-sm q-pb-md"
          :options="yearOptions"
          label="Year"
          v-model="fssData.yearFrom"
          option-label="label"
          option-value="value"
          emit-value
          map-options
          lazy-rules
          :rules="[
            (val) =>
              (val !== null && val !== undefined && val !== '') ||
              'Year is Required',
          ]"
        >
          <template v-slot:prepend>
            <q-icon name="event" />
          </template>
        </q-select>
      </div>

      <div class="q-gutter-y-md column items-end col-xs-12 col-md-12 q-px-sm">
        <q-btn push label="PRINT" color="green" icon="print" @click="view">
        </q-btn>
      </div>
    </CardCntainer>
  </PageWrapper>
  <LoadingComponent :isLoading="isLoading" />
</template>
