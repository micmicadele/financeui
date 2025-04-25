<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { useQuasar, SessionStorage } from 'quasar';
import BranchAndCutoff from 'src/components/BranchAndCutoff.vue';
import useUGPStore from 'src/stores/gardens/FinancialStatement/print-store/ugp-store';
import { useNotify } from 'src/hooks/useNotify';

const $q = useQuasar();
const { success, danger, pageLoading } = useNotify();
const authStore = useAuthStore();
const ugpStore = useUGPStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const company = SessionStorage.getItem('company');
const loading = ref<boolean>(false);
const ugp = reactive({
  branch_code: '',
  dateFrom: '',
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
  key: 'branch_code',
  model: ugp,
});

const extract = async () => {
  loading.value = true;

  const date = new Date(ugp.dateFrom);
  const formData = {
    month: date.getMonth() + 1,
    year: date.getFullYear(),
    branch_code: ugp.branch_code,
  };

  try {
    const response = await ugpStore.extract(
      formData.branch_code,
      formData.month,
      formData.year
    );
    if (response.status === 200) {
      const openUGPPrint = response.request.responseURL;
      window.open(
        openUGPPrint,
        `ugp_analysis_${formData.branch_code}_${formData.month}_${formData.year}`,
        `UGP - Analysis ${formData.branch_code}_${formData.month}_${formData.year}`
      );
    }
  } catch (error: any) {
    console.log(error);
    $q.notify({
      message: 'Current Record Empty!',
      type: 'negative',
    });
  }
  loading.value = false;
};
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <BranchAndCutoff
          :data="ugp"
          :branchLoading="loading"
          :optionBranch="optionBranch"
        />
      </div>

      <div class="q-gutter-y-md column items-end col-xs-12 col-md-12 q-px-sm">
        <q-btn-group push>
          <q-btn
            push
            label="Print"
            color="cyan-7"
            icon="print"
            @click="extract"
          >
          </q-btn>
        </q-btn-group>
      </div>
    </CardContainer>
  </PageWrapper>
</template>
