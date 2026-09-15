<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, computed, watch } from 'vue';
import useCfsStore from 'src/stores/kia/FinancialStatement/print-store/gl-transaction';
import SelectFilter from 'src/components/SelectFilter.vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useQuasar } from 'quasar';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';

const $q = useQuasar();
const authStore = useAuthStore();
const { danger, warning, pageLoading } = useNotify();
const loading = ref(false);
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const fsData = reactive({
  branch_code: '',
  yearFrom: '',
});

const fsStore = useCfsStore();

const handleBranchOnChange = (branch: any) => {
  // kia-api branch objects carry .brcode.
  fsData.branch_code = branch.brcode;
};

if (!fsData.yearFrom) {
  fsData.yearFrom = new Date().getFullYear().toString();
}

const yearOptions = computed(() => {
  const minYear = Number(fsData.yearFrom) - 4;
  const maxYear = Math.min(Number(fsData.yearFrom) + 4, new Date().getFullYear());
  const options = [];

  for (let year = minYear; year <= maxYear; year++) {
    options.push({ label: year, value: year });
  }

  return options;
});

const getData = async () => {
  // Load branches from kia-api (returns {brcode, brloc}) so the selector
  // shows the human-readable branch location rather than a branch code.
  const response = await fsStore.getBranch(
    currentUser.user.brcode,
    currentUser.user.EmpId
  );

  optionBranch.options = optionBranch.optionClone = response;

  // Pre-select the user's own branch; fall back to the first option.
  if (response && response.length > 0) {
    const userBranch = response.find(
      (b) => String(b.brcode).trim() === String(currentUser.user.brcode).trim()
    );
    fsData.branch_code = userBranch ? userBranch.brcode : response[0].brcode;
  }

  loading.value = false;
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
  key: 'branch_code', // v-model binds to fsData['branch_code'] (matches optionValue='brcode')
  model: fsData,
});

const view = async () => {
  loading.value = true;
  const formData = {
    brcode: fsData.branch_code,
    yearFrom: fsData.yearFrom,
  };

  const result = await fsStore.viewAnnualLedger(formData);

  if (!result.ok) {
    danger(result.error);
    loading.value = false;
    return;
  }

  const win = printPopUp('annual-general-ledger', result.data.url);

  if (win) {
    win.focus();
  } else {
    warning(
      'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
    );
  }
  loading.value = false;
};
const validate = () => {
  let status = false;

  if (fsData.branch_code == '' || fsData.yearFrom == '') {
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
      color: 'black',
    },
    cancel: {
      label: 'No',
      color: 'grey-8',
    },
  })
    .onOk(() => {
      let is_not_valid = validate();

      if (is_not_valid) {
        return;
      }

      loading.value = true;
      view();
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
        <SelectFilter
          design="col-xs-12 col-md-6 q-px-sm "
          :optionProps="optionBranch"
          :action="handleBranchOnChange"
          icon="location_on"
          :single="false"
          :loading="loading"
        />

        <q-select
          outlined
          class="col-xs-12 col-md-6 q-px-sm q-pb-md"
          :options="yearOptions"
          label="Year"
          v-model="fsData.yearFrom"
          option-label="label"
          option-value="value"
          emit-value
          map-options
          lazy-rules
          :rules="[
            (val) =>
              (val !== null && val !== undefined && val !== '') ||
              'Year is Required',
          ]"
        >
          <template v-slot:prepend>
            <q-icon name="event" />
          </template>
        </q-select>
      </div>

      <div class="q-gutter-y-md column items-end col-xs-12 col-md-12 q-px-sm">
        <q-btn
          push
          label="PRINT"
          color="black"
          outline
          icon="print"
          @click="confirmAction"
        >
        </q-btn>
      </div>
    </CardContainer>
  </PageWrapper>
</template>
