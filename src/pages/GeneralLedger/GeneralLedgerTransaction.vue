<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardCntainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import useFSStore from 'src/stores/FinancialStatement/gl-transaction';
import { useQuasar } from 'quasar';
import DateRangeAndBranch from 'src/components/AccountsReceivable/DateRangeAndBranch.vue';

const fsStore = useFSStore();
const $q = useQuasar();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const isPrinting = ref(false);
const fssData = reactive({
  brcode: '',
  dateFrom: '',
  dateTo: '',
  contract_no: '',
});

const branch = ref<BranchArray[]>([]);
const branchLoading = ref<boolean>(false);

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
  const from = fssData.dateFrom.replace(/\//g, '-');
  const to = fssData.dateTo.replace(/\//g, '-');
  isPrinting.value = true;

  try {
    const printGLTransact = await fsStore.printGeneralLedger(
      fssData.brcode?.trim(),
      from,
      to
    );
    const openFSSTransact = printGLTransact.request.responseURL;
    window.open(openFSSTransact, 'GL Transaction');
    console.log('view');
  } catch (error) {
    console.log(error);
  }

  isPrinting.value = false;
};
</script>

<template>
  <PageWrapper>
    <PageTittle />
    <CardCntainer>
      <div class="row">
        <DateRangeAndBranch
          :data="fssData"
          :branchLoading="branchLoading"
          :optionBranch="optionBranch"
        />
      </div>

      <div class="q-gutter-y-md column items-start col-xs-12 col-md-12 q-px-sm">
        <q-btn-group push>
          <q-btn
            push
            label="VIEW"
            color="green"
            icon="visibility"
            @click="view"
            :loading="isPrinting"
          >
          </q-btn>
        </q-btn-group>
      </div>
    </CardCntainer>
  </PageWrapper>
</template>
