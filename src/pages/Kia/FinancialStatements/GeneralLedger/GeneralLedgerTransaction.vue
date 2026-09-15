<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import SelectFilter from 'src/components/SelectFilter.vue';
import useFSStore from 'src/stores/kia/FinancialStatement/print-store/gl-transaction';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { ref, onMounted, reactive, watch } from 'vue';
import { useQuasar } from 'quasar';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';

const { danger, pageLoading, warning } = useNotify();
const isLoading = ref(false);
const authStore = useAuthStore();
const fsStore = useFSStore();
const branch = ref<BranchArray[]>([]);
const $q = useQuasar();

const currentUser = <ICurrentUser>authStore.getSessionStorage();

const ledger = reactive({
  brcode: '',
  brloc: null as BranchArray | null,
  dateFrom: '',
  dateTo: '',
  account_code: '',
});

watch(
  () => [ledger.dateFrom],
  async () => {
    if (ledger.dateFrom != '') {
      const date = new Date(ledger.dateFrom);
      const eom = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      ledger.dateTo = `${eom.getFullYear()}/${(eom.getMonth() + 1)
        .toString()
        .padStart(2, '0')}/${eom.getDate().toString().padStart(2, '0')}`;
    }
  }
);

const fetchBranchAccess = async () => {
  isLoading.value = true;
  branch.value = await fsStore.getBranch(
    currentUser.user.brcode,
    currentUser.user.EmpId
  );
  optionBranch.options = optionBranch.optionClone = branch.value;

  // Pre-select the user's own branch; fall back to the first option.
  if (branch.value && branch.value.length > 0) {
    const userBranch = branch.value.find(
      (b) => String(b.brcode).trim() === String(currentUser.user.brcode).trim()
    );
    const defaultBranch = userBranch ?? branch.value[0];
    ledger.brloc = defaultBranch;
    ledger.brcode = String(defaultBranch.brcode);
  }

  isLoading.value = false;
};

onMounted(async () => {
  await fetchBranchAccess();
});

const optionBranch = reactive({
  label: 'Branch',
  options: [] as BranchArray[],
  optionClone: [] as BranchArray[],
  optionLabel: 'brloc',
  optionValue: 'brcode',
  key: 'brloc',
  model: ledger,
});

const handleBranchOnChange = (data: any) => {
  ledger.brcode = data.brcode;
};

const view = async () => {
  const formData = {
    account_code: ledger.account_code,
    date_from: ledger.dateFrom,
    date_to: ledger.dateTo,
    brcode: ledger.brcode,
  };

  const result = await fsStore.viewGeneralLedgerTrans(formData);

  if (!result.ok) {
    danger(result.error);
    isLoading.value = false;
    return;
  }

  const win = printPopUp('GL_TRANS', result.data.url);

  if (win) {
    win.focus();
  } else {
    warning(
      'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
    );
  }
  isLoading.value = false;
};

const validate = () => {
  let status = false;

  if (!ledger.brcode || !ledger.dateFrom || !ledger.dateTo) {
    danger('Please complete all fields.');
    status = true;
  }

  return status;
};

watch(
  () => isLoading.value,
  (newVal) => {
    pageLoading(newVal);
  }
);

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

      isLoading.value = true;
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
          design="col-xs-12 col-md-6 q-px-sm q-pb-md"
          :optionProps="optionBranch"
          :action="handleBranchOnChange"
          icon="location_on"
          :single="false"
          :loading="isLoading"
        />

        <div class="col-xs-12 col-md-6 q-px-sm q-pb-md">
          <q-input outlined v-model="ledger.account_code" label="Account Code">
            <template v-slot:prepend>
              <q-icon name="pin" class="cursor-pointer"> </q-icon>
            </template>
          </q-input>
        </div>
      </div>

      <div class="row">
        <div class="col-xs-12 col-md-6 q-px-sm">
          <q-input
            outlined
            readonly
            v-model="ledger.dateFrom"
            mask="date"
            :rules="['date']"
            label="Date From"
          >
            <template v-slot:prepend>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="ledger.dateFrom" minimal>
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="black" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
        </div>

        <div class="col-xs-12 col-md-6 q-px-sm">
          <q-input
            outlined
            readonly
            v-model="ledger.dateTo"
            mask="date"
            :rules="['date']"
            label="Date To"
          >
            <template v-slot:prepend>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="ledger.dateTo" minimal>
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="black" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
        </div>
      </div>
      <div class="q-gutter-y-md column items-end col-xs-12 col-md-12 q-px-sm">
        <q-btn-group push>
          <q-btn
            push
            label="View"
            color="black"
            icon="visibility"
            @click="confirmAction"
          >
          </q-btn>
        </q-btn-group>
      </div>
    </CardContainer>
  </PageWrapper>
</template>
