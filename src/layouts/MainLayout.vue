<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import EssentialLink from 'components/EssentialLink.vue';
import SelectRoute from 'src/components/Selector/SelectRoute.vue';
import NotifBanner from 'src/components/NotifBanner.vue';
import { SessionStorage } from 'quasar';
import { companies } from './constants/companies';

const company = SessionStorage.getItem('company');
const drawer = ref(true);
const company_details = reactive({
  color: '',
  icon: '',
});
const loadCompanyUI = () => {
  const company_info = companies.find((val) => val.value === company);
  console.log(company_info);
  if (company === null || company === undefined || company_info == null) {
    company_details.color = 'bg-green-8';
    company_details.icon = 'query_stats';
  }

  company_details.color = company_info?.color || 'bg-green-8';
  company_details.icon = company_info?.logo || 'query_stats';
};

onMounted(async () => {
  await loadCompanyUI();
});
</script>
<template>
  <q-layout view="lHh Lpr lff" class="shadow-2 rounded-borders">
    <q-header elevated :style="`background-color:${company_details.color}`">
      <q-toolbar>
        <q-btn flat round dense icon="menu" @click="() => (drawer = !drawer)">
        </q-btn>
        <q-toolbar-title>Central Finance</q-toolbar-title>
        <q-space />
        <SelectRoute v-bind:class="'mobile-hide'" /> <q-space />
        <q-space />
        <q-toolbar-title class="text-right">
          <NotifBanner />
        </q-toolbar-title>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="drawer" show-if-above :width="300" :breakpoint="400">
      <!--Make this component -->
      <div class="q-pt-md" align="center">
        <q-img :src="company_details.icon" style="width: 90px; height: auto" />
      </div>

      <EssentialLink />
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>

    <q-footer reveal class="bg-white text-black">
      <q-separator width="100%" />
      <div class="row text-center q-col-gutter-lg q-py-sm q-px-md" width="100%">
        <span class="text-caption text-bold text-size-sm">
          <q-icon size="xs" name="copyright" /> Eternal Gardens MIS
          {{ new Date().getFullYear() }}
        </span>
        <q-space />
      </div>
    </q-footer>
  </q-layout>
</template>
