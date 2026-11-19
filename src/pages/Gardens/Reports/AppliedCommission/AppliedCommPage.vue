<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import CardContainer from 'src/components/CardContainer.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import { onMounted, reactive, watch } from 'vue';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { ICurrentUser } from 'src/hooks/models';
import { SessionStorage, useQuasar } from 'quasar';
import { useNotify } from 'src/hooks/useNotify';
import { useAppliedCommStore } from 'src/stores/gardens/Reports/applied-comm-store';
import { AxiosResponse } from 'axios';
import { applied_comm_columns } from './constants/columns';

const $q = useQuasar();
const { success, danger, pageLoading } = useNotify();
const authStore = useAuthStore();
const appliedCommStore = useAppliedCommStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const company = SessionStorage.getItem('company');

interface options {
  branch_code: string;
  branch_location: string;
}

const formatNumber = (num) => {
  if (
    num === undefined ||
    num === NaN ||
    num === '' ||
    num === undefined ||
    typeof num === NaN
  )
    return '0.00';

  //convert to 2 decimals
  return parseFloat(num).toFixed(2);
};

const params = reactive({
  branch_code: '',
  start_period: '',
  end_period: '',
  UserID: currentUser?.user?.EmpId,
});

const agentMap: object = {
  3: { label: 'SC', color: 'red' },
  2: { label: 'UM', color: 'orange' },
  1: { label: 'AM', color: 'green' },
};

const utilities = reactive({
  loading: false,
  rows: [],
  date: '',
  dateView: '',
  branches: {
    main: [] as options[],
    dump: [] as options[],
  },
});

//
const getUtilities = async () => {
  const response: AxiosResponse<options[]> = await authStore.getBranchAccess(
    currentUser.user.EmpId,
    company
  );

  const data = (response ?? []) as options[];

  utilities.branches.main = data;
  utilities.branches.dump = data;
};

const filterFn = (val: string, update) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    utilities.branches.main = utilities.branches.dump.filter(
      (v) => v['branch_location'].toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

//get data
const getDetails = async () => {
  const response = await appliedCommStore.extractAppliedComm(params);

  utilities.rows = response;
};

const saveEntry = async () => {
  pageLoading(true);
  try {
    const response: AxiosResponse<string> = await appliedCommStore.saveData({
      ...params,
      details: utilities.rows,
    });

    success(response?.data?.message);
  } catch (error) {
    danger(error?.response?.data?.message || 'Something Went Wrong');
  }

  pageLoading(false);
};

const confirmAction = (type) => {
  $q.dialog({
    title: 'Confirm',
    message: 'Are you sure?',
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    switch (type) {
      case 'extract':
        await getDetails();
        break;
      case 'save':
        await saveEntry();
        break;
    }
  });
};

watch(
  () => utilities.date,
  async (newVal) => {
    if (!newVal) return;

    if (typeof newVal === 'object') {
      utilities.dateView = newVal?.from + ' - ' + newVal?.to;
      params.start_period = newVal?.from;
      params.end_period = newVal?.to;

      return;
    }

    utilities.dateView = newVal;
    params.start_period = newVal;
    params.end_period = newVal;
    return;
  }
);

onMounted(async () => {
  await getUtilities();
});

const calculateNet = (row) => {
  const gross = parseFloat(row.gross) || 0;
  const wtax = parseFloat(row.wtax) || 0;

  row.net = (gross - wtax).toFixed(2);
};
</script>
<template>
  <PageWrapper>
    <PageTitle />

    <!-- form -->
    <CardContainer>
      <p>Extraction of Applied Commission</p>
      <div class="row">
        <q-select
          use-input
          outlined
          class="col-xs-12 col-md-6 q-pa-sm"
          :options="utilities.branches.main"
          hide-selected
          fill-input
          @filter="filterFn"
          label="Branch"
          v-model="params.branch_code"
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

        <q-input
          class="col-xs-12 col-md-6 q-pa-sm"
          outlined
          readonly
          v-model="utilities.dateView"
          label="Date Period"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="utilities.date" range>
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>

      <div align="right" class="q-pa-sm">
        <q-btn
          color="green"
          push
          label="Extract"
          @click="confirmAction('extract')"
        />
      </div>
    </CardContainer>

    <q-table
      v-if="utilities.rows?.length > 0"
      :dense="$q.screen.lt.md"
      :rows="utilities.rows"
      :columns="applied_comm_columns"
      row-key="contractnumber"
      virtual-scroll
      :pagination="{ rowsPerPage: 0 }"
      no-data-label="No Records Available."
    >
      <template v-slot:body-cell-contractnumber="props">
        <q-td style="font-weight: bold">
          {{ props.row?.contractnumber ?? 'No Contract Number' }}
        </q-td>
      </template>

      <template v-slot:body-cell-agentname="props">
        <q-td style="font-weight: bold">
          {{ props.row?.agentname ?? 'Not Defined' }}
        </q-td>
      </template>

      <template v-slot:body-cell-tin="props">
        <q-td style="font-weight: bold">
          <q-input outlined dense label="TIN" v-model="props.row.tin" />
        </q-td>
      </template>

      <template v-slot:body-cell-gross="props">
        <q-td style="font-weight: bold">
          <q-input
            outlined
            dense
            label="Gross"
            type="number"
            input-class="text-right"
            v-model="props.row.gross"
            @update:model-value="calculateNet(props.row)"
          />
        </q-td>
      </template>

      <template v-slot:body-cell-wtax="props">
        <q-td style="font-weight: bold">
          <q-input
            outlined
            dense
            label="W/Tax"
            type="number"
            input-class="text-right"
            v-model="props.row.wtax"
            @update:model-value="calculateNet(props.row)"
          />
        </q-td>
      </template>

      <template v-slot:body-cell-net="props">
        <q-td style="font-weight: bold">
          <q-input
            readonly
            outlined
            dense
            label="Net"
            type="number"
            input-class="text-right"
            v-model="props.row.net"
          />
        </q-td>
      </template>

      <template v-slot:body-cell-taxcode="props">
        <q-td style="font-weight: bold">
          <q-input
            outlined
            dense
            list="taxlib"
            label="Tax Code"
            input-class="text-center"
            v-model="props.row.taxcode"
          />
        </q-td>

        <datalist id="taxlib">
          <option value="WI140">WI140</option>
          <option value="WI120">WI120</option>
        </datalist>
      </template>

      <template v-slot:body-cell-taxrate="props">
        <q-td style="font-weight: bold">
          <q-input
            outlined
            dense
            label="Tax Rate"
            type="number"
            input-class="text-right"
            v-model="props.row.taxrate"
          />
        </q-td>
      </template>

      <template v-slot:body-cell-ordinal="props">
        <q-td>
          <q-chip
            size="sm"
            rounded
            :color="agentMap[+props?.row?.ordinal]?.color || 'grey'"
            :label="agentMap[+props?.row?.ordinal]?.label || 'No Agent'"
            text-color="white"
          />
        </q-td>
      </template>

      <template v-slot:bottom-row>
        <q-tr style="border-top: 2px solid #000 !important">
          <q-td colspan="4" class="text-bold text-right">TOTAL:</q-td>

          <q-td class="text-right text-bold">
            {{
              formatNumber(
                utilities.rows?.reduce(
                  (total, item) => total + (Number(item.gross) || 0),
                  0
                ) || 0
              )
            }}
          </q-td>

          <q-td class="text-right text-bold">
            {{
              formatNumber(
                utilities.rows?.reduce(
                  (total, item) => total + (Number(item.wtax) || 0),
                  0
                ) || 0
              )
            }}
          </q-td>

          <q-td class="text-right text-bold">
            {{
              formatNumber(
                utilities.rows?.reduce(
                  (total, item) => total + (Number(item.net) || 0),
                  0
                ) || 0
              )
            }}
          </q-td>
          <q-td colspan="2" width="20%" align="right">
            <q-btn
              class="q-pa-sm"
              color="green"
              icon="save"
              push
              @click="confirmAction('save')"
              label="Save"
            />
          </q-td>
        </q-tr>
      </template>
    </q-table>
  </PageWrapper>
</template>
