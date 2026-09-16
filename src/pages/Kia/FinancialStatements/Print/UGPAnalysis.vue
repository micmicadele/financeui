<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import SelectFilter from 'src/components/SelectFilter.vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import useKiaUGPStore from 'src/stores/kia/FinancialStatement/print-store/ugp-store';
import useFSStore from 'src/stores/kia/FinancialStatement/print-store/gl-transaction';
import { ref, onMounted, reactive, watch } from 'vue';
import { months } from 'src/hooks/options';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useQuasar } from 'quasar';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';

const $q = useQuasar();
const authStore = useAuthStore();
const ugpStore = useKiaUGPStore();
const fsStore = useFSStore();
const { danger, warning, pageLoading } = useNotify();
const currentUser = <ICurrentUser>authStore.getSessionStorage();

const loading = ref<boolean>(false);

const formData = reactive({
  branch_code: '',
  month: '',
  year: new Date().getFullYear(),
});

const handleBranchOnChange = (branch: any) => {
  formData.branch_code = branch.brcode;
};

const getData = async () => {
  const response = await fsStore.getBranch(
    currentUser.user.brcode,
    currentUser.user.EmpId
  );

  optionBranch.options = optionBranch.optionClone = response;

  if (response && response.length > 0) {
    const userBranch = response.find(
      (b: BranchArray) =>
        String(b.brcode).trim() === String(currentUser.user.brcode).trim()
    );
    formData.branch_code = userBranch ? userBranch.brcode : response[0].brcode;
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
  key: 'branch_code',
  model: formData,
});

const optionMonths = reactive({
  label: 'Month',
  options: months,
  optionClone: months,
  optionLabel: 'month',
  optionValue: 'date',
  key: 'month',
  model: formData,
});

const validate = (): boolean => {
  if (!formData.branch_code || !formData.month || !formData.year) {
    danger('Please complete all fields.');
    return false;
  }
  return true;
};

const print = () => {
  if (!validate()) return;

  loading.value = true;

  const url = ugpStore.getPrintUrl(
    formData.branch_code,
    formData.month,
    formData.year
  );

  const win = printPopUp(
    `UGP-Analysis_${formData.branch_code}_${formData.month}_${formData.year}`,
    url
  );

  if (win && typeof win.focus === 'function') {
    win.focus();
  } else {
    warning(
      'Printing has failed. Please check your pop-up blocker settings to allow pop-ups from this site.'
    );
  }

  loading.value = false;
};

const confirmAction = () => {
  $q.dialog({
    title: 'Print UGP Analysis?',
    message: 'Would you like to proceed?',
    persistent: true,
    ok: { label: 'Yes', color: 'black' },
    cancel: { label: 'No', color: 'grey-8' },
  }).onOk(() => print());
};
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <SelectFilter
          design="col-xs-12 col-md-4 q-px-sm"
          :optionProps="optionBranch"
          :action="handleBranchOnChange"
          icon="location_on"
          :single="false"
          :loading="loading"
        />

        <SelectFilter
          design="col-xs-12 col-md-4 q-px-sm"
          :optionProps="optionMonths"
          icon="calendar_month"
          :single="true"
          :loading="loading"
        />

        <q-select
          outlined
          class="col-xs-12 col-md-4 q-px-sm q-pb-md"
          :options="
            Array.from(
              { length: 9 },
              (_, i) => new Date().getFullYear() - 4 + i
            )
          "
          label="Year"
          v-model="formData.year"
          lazy-rules
          :rules="[(val) => !!val || 'Year is required']"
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
        />
      </div>
    </CardContainer>
  </PageWrapper>
</template>
