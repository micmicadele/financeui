<script setup>
import { SessionStorage } from 'quasar';
import { onMounted, reactive } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { add_balance_columns } from './constants/columns';
import CardContainer from 'src/components/CardContainer.vue';
import { useLibraryStore } from 'src/stores/libraries/libraries-store';

const authStore = useAuthStore();
const libraryStore = useLibraryStore();
const company = SessionStorage.getItem('company');
const currentUser = authStore.getSessionStorage();

const utilities = reactive({
  branches: {
    main: [],
    dump: [],
  },
  employees: {
    main: [],
    dump: [],
  },
});

const getUtilities = async () => {
  const branches = await authStore.getBranchAccess(
    currentUser?.user?.EmpId ?? 0,
    company
  );

  utilities.branches.main = utilities.branches.dump = branches ?? [];

  const employees = await libraryStore.fetchAdvancesLedgerList();

  utilities.employees.main = utilities.employees.dump = employees ?? [];
};

const filterDetails = {
  branches: 'branch_location',
  employees: 'disname',
};

const filterFn = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    utilities[type].main = utilities[type].dump.filter(
      (v) => v[filterDetails[type]].toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(() => {
  getUtilities();
});
</script>
<template>
  <q-form @submit.prevent="null">
    <CardContainer>
      <div class="row">
        <q-select
          use-input
          outlined
          class="col-xs-12 col-md-4 q-pa-xs"
          :options="utilities.branches.main"
          hide-selected
          fill-input
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'branches')
          "
          label="Branch"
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
          use-input
          outlined
          class="col-xs-12 col-md-4 q-pa-xs"
          :options="utilities.employees.main"
          hide-selected
          fill-input
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'employees')
          "
          label="Name"
          option-label="disname"
          option-value="id"
          emit-value
          map-options
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-black"> No results </q-item-section>
            </q-item>
          </template>

          <template v-slot:prepend>
            <q-btn icon="add" flat dense color="green" />
          </template>
        </q-select>
        <q-select
          use-input
          outlined
          class="col-xs-12 col-md-4 q-pa-xs"
          :options="[
            {
              acctcode: '100 300',
              acctname: 'ADVANCES TO OFFICERS AND EMPLOYEES',
            },
            {
              acctcode: '100 1100-07',
              acctname: 'ADVANCES FROM RETIREMENT FUND',
            },
            {
              acctcode: '100 500-09',
              acctname: 'OTHER ADVANCES',
            },
          ]"
          hide-selected
          fill-input
          label="Advances Type"
          option-label="acctname"
          option-value="acctcode"
          map-options
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-black"> No results </q-item-section>
            </q-item>
          </template>
        </q-select>
      </div>
    </CardContainer>

    <CardContainer>
      <div class="q-ml-md">
        <p class="text-subtitle1">Add Balance</p>
        <p class="text-subtitle2 text-red">
          (Note: Please complete reference no. including # sign & zeros, e.g.
          DV#00000001, JV#2017-01-01)
        </p>
      </div>
      <q-table
        flat
        :dense="$q.screen.lt.md"
        :rows="[{}, {}]"
        :columns="add_balance_columns"
        row-key="refNum"
        :rows-per-page-options="[0]"
        no-data-label="No Data Encoded Yet. Start by pressing the `Add` Button"
      >
        <template v-slot:top>
          <q-btn
            dense
            flat
            class="q-ma-md"
            icon="add"
            label="Add"
            color="primary"
          />
          <q-space />
        </template>

        <template v-slot:body-cell-no>
          <q-td>
            <q-input outlined dense label="Reference #" />
          </q-td>
        </template>

        <template v-slot:body-cell-date>
          <q-td>
            <q-input outlined dense label="Date" />
          </q-td>
        </template>

        <template v-slot:body-cell-doc>
          <q-td>
            <q-input outlined dense label="Document" />
          </q-td>
        </template>

        <template v-slot:body-cell-remarks>
          <q-td>
            <q-input outlined dense label="Particulars" />
          </q-td>
        </template>

        <template v-slot:body-cell-amount>
          <q-td>
            <q-input outlined dense label="Amount" />
          </q-td>
        </template>

        <template v-slot:body-cell-action="props">
          <q-td>
            <q-btn
              dense
              round
              flat
              icon="delete"
              align="center"
              @click="
                () => {
                  console.log(props);
                }
              "
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                Delete Entry
              </q-tooltip>
            </q-btn>
          </q-td>
        </template>
      </q-table>

      <div align="right" class="q-gutted-md">
        <q-btn
          :label="'Save'"
          :icon="'save'"
          color="primary"
          @click="showDialog"
          :loading="isSubmitting"
        />
      </div>
    </CardContainer>
  </q-form>
</template>
