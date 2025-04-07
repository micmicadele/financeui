<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardCntainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useNotify } from 'src/hooks/useNotify';
import { SessionStorage } from 'quasar';
import DateRangeAndBranch from 'src/components/AccountsReceivable/DateRangeAndBranch.vue';

const { success, danger, pageLoading } = useNotify();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const company = SessionStorage.getItem('company');
const loading = ref<boolean>(true);

const sjData = reactive({
  brcode: '',
  dateFrom: '',
  dateTo: '',
  contract_no: '',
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

const extract = () => {
  console.log('extract');
};
const print = () => {
  console.log('print');
};
const post = () => {
  console.log('post');
};
const unpost = () => {
  console.log('unpost');
};
</script>

<template>
  <PageWrapper>
    <PageTittle />
    <CardCntainer>
      <div class="row">
        <DateRangeAndBranch
          :data="sjData"
          :branchLoading="loading"
          :optionBranch="optionBranch"
        />

        <div class="col-12 q-px-sm" align="right">
          <q-btn-group push>
            <q-btn
              push
              label="PRINT"
              color="cyan-7"
              icon="print"
              @click="print"
            />
          </q-btn-group>
          <div class="col-xs-12 col-md-12 q-pa-sm">
            <span class="text-negative text-caption">
              Note: Please check extracted report before posting this sales
              journal transactions!</span
            >
          </div>
        </div>
      </div>
    </CardCntainer>
  </PageWrapper>
</template>
