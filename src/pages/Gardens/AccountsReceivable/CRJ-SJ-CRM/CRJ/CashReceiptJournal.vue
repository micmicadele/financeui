<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardCntainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useCRJStore } from 'src/stores/gardens/AccountsReceivable/CRJ/crj-store';
import { SessionStorage } from 'quasar';
import DateRangeAndBranch from 'src/components/AccountsReceivable/DateRangeAndBranch.vue';
import { useNotify } from 'src/hooks/useNotify';

const crjStore = useCRJStore();
const { success, danger, pageLoading } = useNotify();
const authStore = useAuthStore();
const branch = ref<BranchArray[]>([]);
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const company = SessionStorage.getItem('company');
const crjData = reactive({
  brcode: '',
  dateFrom: '',
  dateTo: '',
  contract_no: '',
});

const loading = ref<boolean>(true);

const getData = async () => {
  branch.value = branch.value = await authStore.getBranch(
    currentUser.user.brcode,
    currentUser.user.EmpId
  );

  optionBranch.options = branch.value;
  optionBranch.optionClone = branch.value;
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
  optionLabel: 'brloc',
  optionValue: 'brcode',
  key: 'brloc',
  model: crjData,
});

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
</script>

<template>
  <PageWrapper>
    <PageTittle />
    <CardCntainer>
      <div class="row">
        <DateRangeAndBranch
          :data="crjData"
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
        </div>
      </div>
    </CardCntainer>
  </PageWrapper>
</template>
