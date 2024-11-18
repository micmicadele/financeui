<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardCntainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive } from 'vue';
import useCfsStore from 'src/stores/FinancialStatement/gl-transaction';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';

import { useQuasar } from 'quasar';
import BranchAndYear from 'src/components/BranchAndYear.vue';

const $q = useQuasar();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const isViewing = ref(false);
const fssData = reactive({
  brcode: '',
  yearFrom: '',
});

const branch = ref<BranchArray[]>([]);
const branchLoading = ref<boolean>(false);
const fsStore = useCfsStore();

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
  model: fssData,
});

const view = async () => {
  isViewing.value = true;
  const formData = {
    brcode: fssData.brcode,
    yearFrom: fssData.yearFrom,
  };
  try {
    if (fssData.brcode && fssData.yearFrom) {
      const response = await fsStore.viewAnnualLedger(formData);
      const openPrint = response?.request.responseURL;
      window.open(openPrint, 'annualGL');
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
};
</script>

<template>
  <PageWrapper>
    <PageTittle />
    <CardCntainer>
      <div class="row">
        <BranchAndYear
          :data="fssData"
          :branchLoading="branchLoading"
          :optionBranch="optionBranch"
        />
      </div>

      <div class="q-gutter-y-md column items-start col-xs-12 col-md-12 q-px-sm">
        <q-btn
          push
          label="VIEW"
          color="green"
          icon="visibility"
          @click="view"
          :loading="isViewing"
        >
        </q-btn>
      </div>
    </CardCntainer>
  </PageWrapper>
</template>
