<script setup lang="ts">
import PageTitle from 'src/components/PageTitle.vue';
import PageWrapper from 'src/components/PageWrapper.vue';
import CardContainer from 'src/components/CardContainer.vue';
import SelectFilter from 'src/components/SelectFilter.vue';
import useBudgetStore from 'src/stores/ventures/FinancialStatement/budget-store';
import { usePeriodGrid } from 'src/hooks/usePeriodGrid';
import { budget_columns } from './constants/columns';

const budgetStore = useBudgetStore();

const {
  fsData,
  filterRows,
  tableModel,
  optionBranch,
  loading,
  isExtracting,
  isExtracted,
  isPrinting,
  handleBranchOnChange,
  extract,
  updateValue,
  confirmPrint,
} = usePeriodGrid({
  api: {
    extract: budgetStore.extractBudget,
    updateValue: (row, _column, brcode) =>
      budgetStore.updateBudget(row, brcode),
    print: budgetStore.printBudget,
  },
  editableColumns: ['amount'],
  printTitle: 'BUDGET',
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <SelectFilter
          design="col-xs-12 col-md-6 q-px-sm "
          :optionProps="optionBranch"
          :action="handleBranchOnChange"
          icon="location_on"
          :single="false"
          :loading="loading"
        />
        <div class="col-xs-12 col-md-6 q-px-sm">
          <q-input
            required
            outlined
            readonly
            v-model="fsData.dateFrom"
            mask="date"
            label="Date From"
            :rules="['date']"
          >
            <template v-slot:prepend>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="fsData.dateFrom" minimal>
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="black" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
        </div>

        <div class="q-gutter-y-md column items-end col-12 q-px-sm">
          <q-btn-group push>
            <q-btn
              push
              label="EXTRACT"
              color="black"
              icon="system_update_alt"
              @click="extract"
            />
            <q-btn
              push
              label="PRINT"
              color="black"
              outline
              icon="print"
              @click="confirmPrint"
            />
          </q-btn-group>
        </div>
      </div>
    </CardContainer>

    <CardContainer v-if="isExtracted">
      <div class="q-my-md">
        <font style="padding-left: 10px; font-size: 12px" color="black">
          <b
            ><i>Note:</i> Enter the planned budget amount per account for this
            branch and cutoff month.</b
          >
        </font>
      </div>

      <q-table
        v-if="isExtracted"
        :rows="filterRows"
        :columns="budget_columns"
        row-key="uid"
        :rows-per-page-options="[10]"
      >
        <template v-slot:top>
          <q-input
            borderless
            dense
            debounce="300"
            color="black"
            v-model="tableModel.accountCode"
            class="q-ml-auto"
          >
            <template v-slot:append>
              <q-icon name="search" />
            </template>
          </q-input>
        </template>

        <template v-slot:body="props">
          <q-tr :props="props">
            <q-td v-for="col in props.cols" :key="col.name" :props="props">
              <template v-if="col.name === 'amount'">
                <q-input
                  v-model="props.row[col.name]"
                  type="number"
                  :disable="isExtracting || isPrinting"
                  outlined
                  dense
                  class="q-mt-md"
                  @blur="
                    () => {
                      updateValue(props.row, col.name);
                    }
                  "
                />
              </template>
              <template v-else>
                {{ props.row[col.field] }}
              </template>
            </q-td>
          </q-tr>
        </template>
      </q-table>
    </CardContainer>
  </PageWrapper>
</template>
