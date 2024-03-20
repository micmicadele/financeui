<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardCntainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive } from 'vue';
import useCRMStore from 'src/stores/crm-store/crm-store';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser, IUseQuasar } from 'src/hooks/models';
import SelectFilter from 'src/components/SelectFilter.vue';
import ConfirmDialog from 'src/components/ConfirmDialog.vue';
import ModalDialog from 'src/components/ModalDialog.vue';
import { useQuasar } from 'quasar';
import DateRangeAndBranch from 'src/components/AccountsReceivable/DateRangeAndBranch.vue';

const $q = useQuasar();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const isExtract = ref(false);
const crmData = reactive({
  brcode: '',
  dateFrom: '',
  dateTo: '',
  contract_no: '',
});

const branch = ref<BranchArray[]>([]);
const branchLoading = ref<boolean>(false);
const crmStore = useCRMStore();

onMounted(async () => {
  console.log($q);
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
  model: crmData,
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
          :data="crmData"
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
        <div class="col-xs-12 col-md-12 q-pa-sm">
          <span class="text-negative text-caption">
            Note: Please check extracted report before posting this sales
            journal transactions!</span
          >
        </div>
      </div>
    </CardCntainer>
  </PageWrapper>
</template>
src/hooks/models
