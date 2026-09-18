<script setup>
import CardContainer from 'src/components/CardContainer.vue';
import { useLibraryStore } from 'src/stores/libraries/libraries-store';
import { onMounted, reactive, toRefs } from 'vue';

const props = defineProps({
  details: Object,
  action: Function,
});

const { details } = toRefs(props);
const libraryStore = useLibraryStore();

const utilities = reactive({
  companies: {
    main: [],
    dump: [],
  },
});

const getUtilities = async () => {
  const response = await libraryStore.fetchAll('companies');

  const data = response?.data ?? [];

  utilities.companies.main = data;
  utilities.companies.dump = data;
};

onMounted(async () => {
  await getUtilities();
});
</script>
<template>
  <CardContainer title="Account Information">
    <div class="row">
      <q-select
        use-input
        outlined
        class="q-pa-md col-xs-12 col-md-4"
        :options="utilities.companies.main"
        hide-selected
        fill-input
        label="Company"
        v-model="details.mydb"
        option-label="company"
        option-value="company"
        emit-value
        map-options
      >
        <template v-slot:no-option>
          <q-item>
            <q-item-section class="text-black"> No results </q-item-section>
          </q-item>
        </template>
      </q-select>

      <q-input
        outlined
        class="q-pa-md col-xs-12 col-md-4"
        label="Account Code"
        v-model="details.acctcode"
        placeholder="Account Code"
      >
      </q-input>

      <q-input
        outlined
        class="q-pa-md col-xs-12 col-md-4"
        v-model="details.acctname"
        placeholder="Account Name"
        label="Account Name"
      >
      </q-input>
    </div>

    <div class="q-pt-md" align="right">
      <q-btn push color="primary" icon="save" label="save" @click="action" />
    </div>
  </CardContainer>
</template>
