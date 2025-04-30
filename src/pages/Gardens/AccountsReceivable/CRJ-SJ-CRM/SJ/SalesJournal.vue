<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useNotify } from 'src/hooks/useNotify';
import { SessionStorage, useQuasar } from 'quasar';
import DateRangeAndBranch from 'src/components/AccountsReceivable/DateRangeAndBranch.vue';
import { useSJStore } from 'src/stores/gardens/FinancialStatement/print-store/sj-store';
import { printPopUp } from 'src/hooks/usePopUp';

const { danger, warning, pageLoading } = useNotify();
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const company = SessionStorage.getItem('company');
const loading = ref<boolean>(true);
const jsStore = useSJStore();
const $q = useQuasar();
const sjData = reactive({
  brcode: '',
  dateFrom: '',
  dateTo: '',
  contract_no: '',
  empID: currentUser.user.EmpId,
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

const print = async () => {
  loading.value = true;

  if (sjData.dateFrom && sjData.dateTo) {
    const formData = {
      date_from: sjData.dateFrom,
      date_to: sjData.dateTo,
      brcode: sjData.brcode,
      empid: sjData.empID,
    };
    const fetchPromises = [];
    try {
      // SJ print1
      fetchPromises.push(jsStore.printSJ(formData));
      // SJ diff book code - SJ 2
      fetchPromises.push(jsStore.printDBC(formData));
      // SJ 3 SJ EXPANSION
      fetchPromises.push(jsStore.printEXP(formData));

      if (
        sjData.brcode == '004' ||
        sjData.brcode == '002' ||
        sjData.brcode == '011'
      ) {
        // SJ Original lots child
        fetchPromises.push(jsStore.printOLC(formData));
        // SJ EPI mother
        fetchPromises.push(jsStore.printEPIM(formData));
      } else {
        // SJ Original lots mother
        fetchPromises.push(jsStore.printOLM(formData));
      }

      // SJ Expansion
      fetchPromises.push(jsStore.printEXPN(formData));
      // SJ EPI child
      fetchPromises.push(jsStore.printEPIC(formData));

      const results = await Promise.allSettled(fetchPromises);

      let anyWindowOpened = false;

      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          const openUrl = result.value.request.responseURL;
          const windowNames = [
            'SJ',
            'SJDBC',
            'SJEXP',
            'Original Lots',
            'EPI',
            'Original Lots',
            'Original Lots',
            '_blank',
          ];

          const win = printPopUp(windowNames[index], openUrl);

          if (win) {
            win.focus();
          } else {
            warning(
              'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
            );
          }

          anyWindowOpened = true;
        } else {
          console.error(`Error in fetch ${index + 1}:`, result.reason);
        }
      });

      if (!anyWindowOpened) {
        $q.notify({
          message: 'No data found to print.',
          type: 'negative',
        });
      }
    } catch (error) {
      console.error('Unexpected error:', error);
    } finally {
      loading.value = false;
    }
  } else {
    $q.notify({
      message: 'Please input proper date',
      type: 'negative',
    });
    loading.value = false;
  }
};

const validate = () => {
  let status = false;

  if (sjData.brcode == '' || sjData.dateFrom == '' || sjData.dateTo == '') {
    status = true;
    danger('Please complete all fields.');
  }
  return status;
};

const confirmAction = () => {
  $q.dialog({
    title: 'Print this period?',
    message: 'Would you like to proceed?',
    persistent: true,
    ok: {
      label: 'Yes',
      color: 'primary',
    },
    cancel: {
      label: 'No',
      color: 'negative',
    },
  })
    .onOk(() => {
      let is_not_valid = validate();

      if (is_not_valid) {
        return;
      }

      loading.value = true;
      print();
    })
    .onCancel(() => {
      console.log('cancelled');
    });
};
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <DateRangeAndBranch
          :data="sjData"
          :branchLoading="loading"
          :optionBranch="optionBranch"
        />
      </div>
      <div class="q-px-sm" align="right">
        <q-btn-group push>
          <q-btn
            push
            label="PRINT"
            color="cyan-7"
            icon="print"
            @click="confirmAction"
          />
        </q-btn-group>
        <!-- <div class="col-xs-12 col-md-12 q-pa-sm">
            <span class="text-negative text-caption">
              Note: Please check extracted report before posting this sales
              journal transactions!</span
            >
          </div> -->
      </div>
    </CardContainer>
  </PageWrapper>
</template>
