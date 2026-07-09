<script setup>
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import { reactive } from 'vue';
import COAForm from './COAForm.vue';
import { useCOAStore } from 'src/stores/gardens/Libraries/coa-store';
import { useNotify } from 'src/hooks/useNotify';
import { redirect } from './constants/route-names.js';
import { useQuasar } from 'quasar';
import useAuthStore from 'src/stores/auth-user/auth-user';

const { success, danger, pageLoading } = useNotify();
const authStore = useAuthStore();
const currentUser = authStore.getSessionStorage();
const coaStore = useCOAStore();
const link = redirect();
const $q = useQuasar();

const accountInitialValue = {
  acctcode: '',
  acctname: '',
  mydb: '',
  UserID: currentUser?.user?.EmpId,
};

const account = reactive(accountInitialValue);

const store = async () => {
  $q.dialog({
    dark: false,
    title: 'Confirm',
    message: 'Save this account?',
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    pageLoading(true);

    const formData = {
      ...account,
    };

    try {
      const response = await coaStore.addNewCOA(formData);

      success(`${response.data.message}`);

      // link.dashboard_page();
    } catch (error) {
      console.log(error);
      danger(`${error?.response.data.message}`);
    }

    pageLoading(false);
    return;
  });
};
</script>

<template>
  <PageWrapper>
    <div class="flex">
      <q-btn
        dense
        flat
        round
        color="primary"
        icon="arrow_back"
        class="q-pa-sm q-mr-sm self-center"
        @click="link.dashboard_page"
      />
      <PageTitle />
    </div>
    <COAForm :details="account" :action="store" />
  </PageWrapper>
</template>
