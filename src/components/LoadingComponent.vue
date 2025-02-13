<script setup>
defineProps({ isLoading: Boolean });
</script>

<template>
  <q-inner-loading
    :showing="isLoading"
    label="Please wait..."
    label-class="secondary"
    label-style="font-size: 1.1em"
    style="z-index: 100"
  >
  </q-inner-loading>
</template>
