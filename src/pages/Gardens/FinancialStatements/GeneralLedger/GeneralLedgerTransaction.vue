<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardCntainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive, watch } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import SelectFilter from 'src/components/SelectFilter.vue';
import ConfirmDialog from 'src/components/ConfirmDialog.vue';
import ModalDialog from 'src/components/ModalDialog.vue';
import { useQuasar } from 'quasar';
import useFSStore from 'src/stores/gardens/FinancialStatement/print-store/gl-transaction';
import LoadingComponent from 'src/components/LoadingComponent.vue';

const isLoading = ref(false);
const authStore = useAuthStore();
const fsStore = useFSStore();
const branch = ref<BranchArray[]>([]);
const branchLoading = ref<boolean>(false);
const isViewing = ref(false);
const dateFromPopUp = ref(false);
const dateToPopUp = ref(false);
const $q = useQuasar();

const currentUser = <ICurrentUser>authStore.getSessionStorage();
type ActionsFunction = () => boolean | string | object | any | undefined;

const confirmDialogProps = reactive({
  title: '',
  show: false,
  action: null as ActionsFunction | null | any, // Specify the type explicit  ly
  icon: '',
});

const legder = reactive({
  brcode: '',
  dateFrom: '',
  dateTo: '',
  account_code: '',
});

const modalDialogProps = reactive({
  title: '',
  show: false,
  model: legder,
  key: '',
  action: null as ActionsFunction | null | any, // Specify the type explicitly
});

watch(
  () => [legder.dateFrom],
  async () => {
    if (legder.dateFrom != '') {
      const date = new Date(legder.dateFrom);
      const eom = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      legder.dateTo = `${eom.getFullYear()}/${(eom.getMonth() + 1)
        .toString()
        .padStart(2, '0')}/${eom.getDate().toString().padStart(2, '0')}`;
    }
  }
);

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
  model: legder,
});

const handleBranchOnChange = (data: any) => {
  console.log(data);
  legder.brcode = data.brcode;
};

const dateFunction = () => {
  dateFromPopUp.value = false;
  dateToPopUp.value = false;
};

const view = async () => {
  isLoading.value = true;
  try {
    if (legder.brcode && legder.dateFrom && legder.dateTo) {
      // const handleAction = async () => {
      const formData = {
        account_code: legder.account_code,
        date_from: legder.dateFrom,
        date_to: legder.dateTo,
        brcode: legder.brcode,
      };

      const response = await fsStore.viewGeneralLedgerTrans(formData);

      // console.log(response);
      // const viewGLTrans = await fsStore.viewGeneralLedgerTrans(formData);
      // const openGLransact = viewGLTrans?.request.responseURL;
      // window.open(openGLransact, 'GL Transaction');
      // };

      // console.log('extract');
      // confirmDialogProps.show = true;
      // confirmDialogProps.title =
      //   'Are you sure you want to extract the selected data?';
      // confirmDialogProps.icon = 'question_mark';
      // confirmDialogProps.action = async () => await handleAction();
      isLoading.value = false;
    } else {
      isLoading.value = false;
      $q.notify({
        message: 'Please fill all required details',
        type: 'negative',
      });
    }
  } catch (error) {
    isLoading.value = false;
    console.log(error);
    $q.notify({
      message: `${error}`,
      type: 'negative',
    });
  }
  isLoading.value = false;
};
</script>

<template>
  <PageWrapper>
    <PageTittle />
    <CardCntainer>
      <div class="row">
        <SelectFilter
          design="col-xs-12 col-md-6 q-px-sm q-pb-md"
          :optionProps="optionBranch"
          :action="handleBranchOnChange"
          icon="location_on"
          :single="false"
          :loading="branchLoading"
        />

        <div class="col-xs-12 col-md-6 q-px-sm q-pb-md">
          <q-input outlined v-model="legder.account_code" label="Account Code">
            <template v-slot:prepend>
              <q-icon name="pin" class="cursor-pointer"> </q-icon>
            </template>
          </q-input>
        </div>
      </div>

      <div class="row">
        <div class="col-xs-12 col-md-4 q-px-sm">
          <q-input
            outlined
            readonly
            v-model="legder.dateFrom"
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
                  <q-date v-model="legder.dateFrom" minimal>
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
        </div>

        <div class="col-xs-12 col-md-4 q-px-sm">
          <q-input
            outlined
            readonly
            v-model="legder.dateTo"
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
                  <q-date v-model="legder.dateTo" minimal>
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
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
            color="green"
            icon="visibility"
            @click="view"
          >
          </q-btn>
        </q-btn-group>
      </div>
    </CardCntainer>

    <!--Dialogs-->
    <ConfirmDialog :dialog="confirmDialogProps" />
    <ModalDialog :dialog="modalDialogProps"> </ModalDialog>
    <LoadingComponent :isLoading="isLoading" />
  </PageWrapper>
</template>
src/hooks/models
