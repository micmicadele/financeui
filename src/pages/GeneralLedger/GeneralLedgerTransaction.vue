<script setup lang="ts">
import PageTittle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardCntainer from 'src/components/CardContainer.vue';
import { ref, onMounted, reactive } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import SelectFilter from 'src/components/SelectFilter.vue';
import ConfirmDialog from 'src/components/ConfirmDialog.vue';
import ModalDialog from 'src/components/ModalDialog.vue';
import { useQuasar } from 'quasar';
import useFSStore from 'src/stores/FinancialStatement/gl-transaction';
const authStore = useAuthStore();
const fsStore = useFSStore();
const branch = ref<BranchArray[]>([]);
const branchLoading = ref<boolean>(false);
const isViewing = ref(false);
const disableButton = ref(false);

const currentUser = <ICurrentUser>authStore.getSessionStorage();
type ActionsFunction = () => boolean | string | object | any | undefined;
const $q = useQuasar();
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

const view = async () => {
  isViewing.value = true;
  try {
    if (
      legder.account_code &&
      legder.brcode &&
      legder.dateFrom &&
      legder.dateTo
    ) {
      // const handleAction = async () => {
      const formData = {
        account_code: legder.account_code,
        date_from: legder.dateFrom,
        date_to: legder.dateTo,
        brcode: legder.brcode,
      };

      const response = await fsStore.viewGeneralLedgerTrans(formData);
      const popup = window.open('', 'GL Transaction', 'width=800,height=600');
      if (popup) {
        popup.document.write(response); // Inject the HTML into the popup
        popup.document.close(); // Finalize the document stream
      } else {
        console.error('Popup window could not be opened.');
        $q.notify({
          message: 'Failed to open popup window.',
          type: 'negative',
        });
      }
      // console.log(formData);
      // const viewGLTrans = await fsStore.viewGeneralLedgerTrans(formData);
      // const openGLransact = viewGLTrans?.request.responseURL;
      // window.open(openGLransact, 'GL Transaction');
      // };

      console.log('extract');
      // confirmDialogProps.show = true;
      // confirmDialogProps.title =
      //   'Are you sure you want to extract the selected data?';
      // confirmDialogProps.icon = 'question_mark';
      // confirmDialogProps.action = async () => await handleAction();
    } else {
      $q.notify({
        message: 'Please fill all required details',
        type: 'negative',
      });
    }
  } catch (error) {
    console.log(error);
    $q.notify({
      message: `${error}`,
      type: 'negative',
    });
  }
  isViewing.value = false;
};
</script>

<template>
  <PageWrapper>
    <PageTittle />
    <CardCntainer>
      <div class="row">
        <SelectFilter
          design="col-xs-12 col-md-3 q-px-sm"
          :optionProps="optionBranch"
          :action="handleBranchOnChange"
          icon="location_on"
          :single="false"
          :loading="branchLoading"
        />

        <div class="col-xs-12 col-md-3 q-px-sm">
          <q-input
            filled
            v-model="legder.account_code"
            label="Account Code"
            :rules="[
              (val) =>
                (val !== null && val !== undefined && val !== '') ||
                `Account Code is Required`,
            ]"
          >
            <template v-slot:prepend>
              <q-icon name="pin" class="cursor-pointer"> </q-icon>
            </template>
          </q-input>
        </div>

        <div class="col-xs-12 col-md-3 q-px-sm">
          <q-input
            filled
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

        <div class="col-xs-12 col-md-3 q-px-sm">
          <q-input
            filled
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

        <div
          class="q-gutter-y-md column items-start col-xs-12 col-md-12 q-px-sm"
        >
          <q-btn-group push>
            <q-btn
              push
              label="View"
              color="green"
              icon="visibility"
              @click="view"
              :loading="isViewing"
            >
            </q-btn>
          </q-btn-group>
        </div>
      </div>
    </CardCntainer>

    <!--Dialogs-->
    <ConfirmDialog :dialog="confirmDialogProps" />
    <ModalDialog :dialog="modalDialogProps"> </ModalDialog>
  </PageWrapper>
</template>
src/hooks/models
