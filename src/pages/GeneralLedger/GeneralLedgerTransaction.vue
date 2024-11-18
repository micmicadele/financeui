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
const isViewing = ref(false);
const fssData = reactive({
  brcode: '',
  dateFrom: '',
  dateTo: '',
  contract_no: '',
  acctcode: ' ',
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
  isViewing.value = true;

  const formData = {
    account_code: fssData.acctcode,
    date_from: from,
    date_to: to,
    brcode: fssData.brcode?.trim(),
  };

  try {
    if (fssData.brcode && fssData.dateFrom && fssData.dateTo) {
      const printGLTransact = await fsStore.viewGeneralLedgerTrans(formData);
      const openFSSTransact = printGLTransact.request.responseURL;
      window.open(openFSSTransact, 'GL Transaction');
      console.log('view');
    } else {
      $q.notify({
        message: 'Please fill all required details',
        type: 'negative',
      });
    }
  } catch (error) {
    console.log(error);
  }

  isViewing.value = false;
};
</script>

<template>
  <PageWrapper>
    <PageTittle />
    <CardCntainer>
      <div class="row">
        <div class="col-xs-12 col-md-4 q-px-sm">
          <q-input filled v-model="fssData.acctcode" label="Account Code">
            <template v-slot:prepend>
              <q-icon name="event" class="">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="fssData.acctcode" minimal>
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
        </div>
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
            :loading="isViewing"
          >
          </q-btn>
        </q-btn-group>
      </div>
    </CardCntainer>
  </PageWrapper>
</template>
