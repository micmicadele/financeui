<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardCntainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive } from 'vue';
import { BranchArray, ICurrentUser, IUseQuasar } from 'src/hooks/models';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { useQuasar } from 'quasar';
import DateRangeAndBranch from 'src/components/AccountsReceivable/DateRangeAndBranch.vue';

const $q = useQuasar();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const isExtract = ref(false);
const cashflow = reactive({
  brcode: '',
  dateFrom: '',
  dateTo: '',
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
  model: cashflow,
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

const extract = () => {
  const fromData = {
    date_from: cashflow.dateFrom,
    date_to: cashflow.dateTo,
    brcode: cashflow.brcode,
  };
  console.log(fromData);
};
</script>

<template>
  <PageWrapper>
    <PageTittle />
    <CardCntainer>
      <div class="row">
        <DateRangeAndBranch
          :data="cashflow"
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
        </q-btn-group>
      </div>
    </CardCntainer>
  </PageWrapper>
</template>
