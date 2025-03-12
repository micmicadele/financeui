<script setup lang="ts">
import { ref } from 'vue';
import EssentialLink from 'components/EssentialLink.vue';
import SelectRoute from 'src/components/Selector/SelectRoute.vue';
import NotifBanner from 'src/components/NotifBanner.vue';

const drawer = ref(true);
</script>
<template>
  <q-layout view="lHh Lpr lff" class="shadow-2 rounded-borders">
    <q-header elevated class="bg-green-8">
      <q-toolbar>
        <q-btn flat round dense icon="menu" @click="() => (drawer = !drawer)">
        </q-btn>
        <q-toolbar-title>Finance</q-toolbar-title>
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
        <q-icon name="query_stats" size="100px" color="green-8" />
        <!-- <q-img :src="logo" style="width: 90px; height: auto" /> -->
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
