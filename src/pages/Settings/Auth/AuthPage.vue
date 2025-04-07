<script setup>
import { ref } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import GROUP from 'src/assets/eg_group_new.png';
import { useQuasar } from 'quasar';
import { Dialog } from 'quasar';
import LoadingComponent from 'src/components/LoadingComponent.vue';
import { companies } from 'src/layouts/constants/companies';
import { redirect } from './constants/route-names';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const $q = useQuasar();
const router = useRouter();
const link = redirect();
const userid = ref(router?.currentRoute?.value?.params?.id);
const selectedCompany = ref('');
const loading = ref(false);

const loginUser = async () => {
  if (userid.value === undefined && userid.value === null) {
    await Dialog.create({
      dark: false,
      title: 'Oops!',
      message: 'Invalid authentication token, please try again.',
      persistent: true,
    });
    loading.value = false;
    return;
  }

  try {
    await authStore.setCompany(selectedCompany.value);

    link.dashboard_page();
  } catch (error) {
    await Dialog.create({
      dark: false,
      title: 'Oops!',
      message:
        'You do not have access to any feature. Please request access and try again.',
      persistent: true,
    });
  }

  loading.value = false;
  return;
};

const selectCompany = (name) => {
  if (selectedCompany.value == name) {
    selectedCompany.value = '';
    return;
  }

  selectedCompany.value = name;

  $q.dialog({
    dark: false,
    title: 'Confirm',
    message: 'Would you like to continue?',
    cancel: true,
    persistent: true,
  })
    .onOk(async () => {
      loading.value = true;
      await loginUser();
    })
    .onCancel(() => {
      selectedCompany.value = '';
      return;
    });
};
</script>
<template>
  <q-layout>
    <q-page-container>
      <q-page class="flex flex-center column">
        <div class="q-ma-sm">
          <img :src="GROUP" style="max-width: 1080px; max-height: 1080px" />
        </div>

        <q-card
          class="bg-white shadow-5 rounded-borders q-pa-lg flex flex-center column"
        >
          <div class="text-h5 text-weight-bold text-primary">
            Select a Company
          </div>
          <div class="text-subtitle2 text-grey-7">
            Click on a company to proceed
          </div>

          <div class="row wrap justify-center q-gutter-md q-mt-md">
            <q-btn
              v-for="company in companies"
              :key="company.name"
              :style="
                selectedCompany === company.value
                  ? `border: 2px solid ${company.color}`
                  : ''
              "
              :class="`q-pa-md q-hoverable q-focusable cursor-pointer transition-all ${
                company.disabled ? 'grayed-out-avatar' : ''
              }`"
              :disabled="company.disabled"
              @click="selectCompany(company.value)"
              flat
              round
            >
              <q-avatar size="125px">
                <img :src="company.logo" class="logo-img" /> </q-avatar
              ><q-tooltip>{{ company.name }}</q-tooltip></q-btn
            >
          </div>
        </q-card>
      </q-page>
    </q-page-container>
    <LoadingComponent :isLoading="loading" />
  </q-layout>
</template>
<style scoped>
.grayed-out-avatar img {
  filter: grayscale(100%) opacity(60%);
}

.logo-img {
  object-fit: contain; /* or 'cover' if you want it to fill completely */
}
</style>
