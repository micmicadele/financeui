<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardCntainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive } from 'vue';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { useQuasar } from 'quasar';
import BranchAndCutoff from 'src/components/BranchAndCutoff.vue';
import useUGPStore from 'src/stores/gardens/FinancialStatement/print-store/ugp-store';

const $q = useQuasar();
const authStore = useAuthStore();
const ugpStore = useUGPStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const isExtract = ref(false);
const ugp = reactive({
  brcode: '',
  dateFrom: '',
});

const branch = ref<BranchArray[]>([]);
const branchLoading = ref<boolean>(false);

const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'brloc',
  optionValue: 'brcode',
  key: 'brloc',
  model: ugp,
});

onMounted(async () => {
  console.log($q);
  branchLoading.value = true;
  branch.value = branch.value = await authStore.getBranch(
    currentUser.user.brcode,
    currentUser.user.EmpId
  );
  optionBranch.options = branch.value;
  optionBranch.optionClone = branch.value;
  branchLoading.value = false;
});

const extract = async () => {
  isExtract.value = true;
  const date = new Date(ugp.dateFrom);
  const month = date.getMonth() + 1; // Months are zero-indexed, so we add 1
  const year = date.getFullYear();
  const brcode = ugp.brcode;

  try {
    const response = await ugpStore.extract(brcode.trim(), month, year);
    if (response.status === 200) {
      const openUGPPrint = response.request.responseURL;
      window.open(openUGPPrint, `ugp_analysis_${brcode}_${month}_${year}`);
    }
  } catch (error: any) {
    $q.notify({
      message: 'Current Record Empty!',
      type: 'negative',
    });
  }
  isExtract.value = false;
};
</script>

<template>
  <PageWrapper>
    <PageTittle />
    <CardCntainer>
      <div class="row">
        <BranchAndCutoff
          :data="ugp"
          :branchLoading="branchLoading"
          :optionBranch="optionBranch"
        />
      </div>

      <div class="q-gutter-y-md column items-end col-xs-12 col-md-12 q-px-sm">
        <q-btn-group push>
          <q-btn
            :disable="isExtract"
            push
            label="EXTRACT"
            color="green"
            icon="system_update_alt"
            @click="extract"
            :loading="isExtract"
          >
          </q-btn>
        </q-btn-group>
      </div>
    </CardCntainer>
  </PageWrapper>
</template>
