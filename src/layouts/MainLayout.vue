<script setup lang="ts">
import { ref } from 'vue';
import EssentialLink from 'components/EssentialLink.vue';
import useAuthStore from 'src/stores/auth-user/auth-user';

const authStore = useAuthStore();
const current_user = authStore.getSessionStorage();
const drawer = ref(true);
</script>
<template>
  <q-layout view="lHh Lpr lff" class="shadow-2 rounded-borders">
    <q-header elevated class="bg-green-8">
      <q-toolbar>
        <q-btn flat round dense icon="menu" @click="() => (drawer = !drawer)">
        </q-btn>
        <q-toolbar-title>Finance</q-toolbar-title>
        <!-- <NotifBanner /> -->
      </q-toolbar>
    </q-header>

    <q-drawer v-model="drawer" show-if-above :width="280" :breakpoint="400">
      <!--Make this component -->
      <div class="q-pt-md" align="center">
        <q-icon name="query_stats" size="100px" color="green-8" />
        <!-- <q-img :src="logo" style="width: 90px; height: auto" /> -->
      </div>

      <EssentialLink />
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>
