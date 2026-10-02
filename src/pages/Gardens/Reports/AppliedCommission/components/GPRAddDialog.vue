<script setup>
import moment from 'moment';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { onMounted, reactive, toRefs } from 'vue';
import { SessionStorage, useQuasar } from 'quasar';

const props = defineProps({
  dialog: Object,
  models: Object,
  areas: Array,
  save: Function,
});

const { dialog, models, areas, save } = toRefs(props);

const $q = useQuasar();
const year = moment().format('YYYY');
const authStore = useAuthStore();
const company = SessionStorage.getItem('company');
const currentUser = authStore.getSessionStorage();

const utilities = reactive({
  branches: {
    main: [],
    dump: [],
  },
  areas: {
    main: areas,
    dump: areas,
  },
});

const filterDetails = {
  branches: 'branch_location',
  areas: 'areaname',
};

//
const getUtilities = async () => {
  const response = await authStore.getBranchAccess(
    currentUser.user.EmpId,
    company
  );

  const data = response ?? [];

  utilities.branches.main = data;
  utilities.branches.dump = data;
};

onMounted(() => {
  getUtilities();
});

const filterFn = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    utilities[type].main = utilities[type].dump.filter(
      (v) => v[filterDetails[type]].toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const confirmAction = (param, type) => {
  $q.dialog({
    title: 'Confirm',
    message: 'Are you sure?',
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    switch (type) {
      case 'save':
        await save.value();
        break;
    }
  });
};
</script>

<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <q-card style="width: 700px; max-width: 80vw">
      <q-card-section class="row items-center">
        <span class="text-subtitle1 text-weight-bold">{{ dialog.title }}</span>
      </q-card-section>
      <q-card-section>
        <p class="text-subtitle2">Area Details</p>
        <div class="row">
          <q-select
            use-input
            outlined
            class="col-xs-12 col-md-4 q-pa-xs"
            :options="utilities.branches.main"
            hide-selected
            fill-input
            label="Book"
            @filter="
              (val, update, abort) => filterFn(val, update, abort, 'branches')
            "
            v-model="models.bookcode"
            option-label="branch_location"
            option-value="branch_code"
            emit-value
            map-options
          >
            <template v-slot:no-option>
              <q-item>
                <q-item-section class="text-black"> No results </q-item-section>
              </q-item>
            </template>
          </q-select>
          <q-select
            :readonly="utilities.areas.main?.length == 0"
            use-input
            outlined
            class="col-xs-12 col-md-4 q-pa-xs"
            :options="utilities.areas.main"
            hide-selected
            fill-input
            label="Area"
            @filter="
              (val, update, abort) => filterFn(val, update, abort, 'areas')
            "
            v-model="models.areaid"
            option-label="areaname"
            option-value="areaid"
            map-options
          >
            <template v-slot:no-option>
              <q-item>
                <q-item-section class="text-black"> No results </q-item-section>
              </q-item>
            </template>
          </q-select>
          <q-select
            outlined
            class="col-xs-12 col-md-4 q-pa-xs"
            label="Expansion"
            v-model="models.expansion"
            :options="[
              { value: 1, label: 'Yes' },
              { value: 0, label: 'No' },
            ]"
            option-label="label"
            option-value="value"
            emit-value
            map-options
          />
        </div>
        <p class="text-subtitle2 q-mt-md">Other Details</p>
        <div class="row">
          <q-input
            outlined
            class="col-xs-12 col-md-4 q-pa-xs"
            placeholder="Gross Profit"
            label="Gross Profit"
            v-model="models.gpr"
          />
          <q-input
            outlined
            class="col-xs-12 col-md-4 q-pa-xs"
            placeholder="Development Cost"
            label="Development Cost"
            v-model="models.devcost"
          />
          <q-select
            outlined
            class="col-xs-12 col-md-4 q-pa-xs"
            label="Year"
            v-model="models.nyear"
            :options="[
              { value: +year - 1 },
              { value: +year },
              { value: +year + 1 },
            ]"
            option-label="value"
            option-value="value"
            emit-value
            map-options
          >
            <template v-slot:no-option>
              <q-item>
                <q-item-section class="text-black"> No results </q-item-section>
              </q-item>
            </template>
          </q-select>
        </div>
      </q-card-section>
      <q-card-actions align="right">
        <q-btn
          dense
          flat
          label="Close"
          color="red"
          v-close-popup
          @click="() => (dialog.show = !dialog.show)"
        />
        <q-btn
          dense
          flat
          label="Ok"
          color="green"
          @click="confirmAction('', 'save')"
          v-close-popup
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
