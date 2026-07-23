<script setup>
import PageWrapper from 'src/components/PageWrapper.vue';
import { redirect } from './constants/route-names.js';
import ForwardedBalanceForm from './ForwardedBalanceForm.vue';
import PageContainer from 'src/components/PageContainer.vue';

const link = redirect();
</script>
<template>
  <PageWrapper>
    <PageContainer>
      <div class="flex">
        <q-btn
          dense
          flat
          color="primary"
          icon="arrow_back"
          class="q-pa-sm q-mr-sm q-mb-md self-center"
          @click="link.dashboard_page"
          label="Go Back"
        />
        <PageTitle />
      </div>

      <ForwardedBalanceForm
    /></PageContainer>
  </PageWrapper>
</template>
