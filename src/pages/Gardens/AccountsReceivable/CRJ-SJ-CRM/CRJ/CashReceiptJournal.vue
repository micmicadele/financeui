<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardCntainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive } from 'vue';
import useCRMStore from 'src/stores/gardens/AccountsReceivable/crm-store/crm-store';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useCRJStore } from 'src/stores/gardens/AccountsReceivable/CRJ/crj-store';

import DateRangeAndBranch from 'src/components/AccountsReceivable/DateRangeAndBranch.vue';

const crjStore = useCRJStore();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const isExtract = ref(false);
const crjData = reactive({
  brcode: '',
  dateFrom: '',
  dateTo: '',
  contract_no: '',
});

const branch = ref<BranchArray[]>([]);
const branchLoading = ref<boolean>(false);
const crmStore = useCRMStore();

onMounted(async () => {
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
  model: crjData,
});

const extract = () => {
  console.log('extract');
};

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
          :data="crjData"
          :branchLoading="branchLoading"
          :optionBranch="optionBranch"
        />

        <div class="col-12 q-px-sm" align="right">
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
        </div>
      </div>
    </CardCntainer>
  </PageWrapper>
</template>
