<script setup>
import { ref } from 'vue';

const rows = ref([]);

const counter = ref(0);
</script>

<template>
  <div class="q-py-sm q-px-sm">
    <!-- Notif -->
    <q-btn
      title="Notifications"
      icon="notifications"
      dense
      disable
      round
      flat
      class="self-end bg-amber"
    >
      <q-badge color="red" floating rounded>{{ counter }}</q-badge>
      <!-- <q-menu transition-show="flip-right" transition-hide="flip-left">
        <q-list
          v-if="counter > 0"
          bordered
          style="min-width: 300px; max-height: 500px"
        >
          <q-item
            clickable
            v-ripple
            v-for="data in rows"
            :key="data.id"
            @click="() => handleRedirect(data.transaction_type)"
          >
            <q-item-section side class="text-weight-bolder">
              <div>
                <q-icon color="primary" name="info" />
                {{ data.count + ' ' + type[data.transaction_type] }}
              </div>
            </q-item-section>
            <q-item-section class="absolute-right">
              <q-icon color="primary" name="more_vert" />
            </q-item-section>
          </q-item>
          <q-item clickable v-ripple @click="markAllAsRead()">
            <q-item-section side class="text-weight-bolder text-black">
              <div>Mark All as read.</div>
            </q-item-section>
          </q-item>
        </q-list>
        <q-list
          v-if="counter == 0"
          bordered
          style="min-width: 300px; max-height: 500px"
        >
          <q-item clickable v-ripple>
            <q-item-section side class="text-weight-bolder">
              <div>No notifications.</div>
            </q-item-section>
          </q-item>
        </q-list>
      </q-menu> -->
    </q-btn>
  </div>
</template>
