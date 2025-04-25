<script setup lang="ts">
import PageWrapper from 'src/components/PageWrapper.vue';
import PageTitle from 'src/components/PageTitle.vue';
import { useQuasar, SessionStorage } from 'quasar';
import { onMounted, ref, reactive, watch } from 'vue';
import routes from 'src/router/routes';
import {
  columns,
  br_col,
} from 'src/pages/Settings/MenuCreator/constants/columns';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { ICurrentUser, MenuCreatorVal } from 'src/hooks/models';
import EmployeeSelector from 'src/components/Selector/EmployeeSelector.vue';
import LoadingComponent from 'src/components/LoadingComponent.vue';
import CardContainer from 'src/components/CardContainer.vue';

const menu_access = ref<Array<{ menu_code: string; menu_title: string }>>([]);
const br_access = ref<Array<{ branch_code: string; branch_location: string }>>(
  []
);
const selected_menu = ref<Array<{ menu_code: string; menu_title: string }>>([]);
const selected_br = ref<
  Array<{ branch_code: string; branch_location: string }>
>([]);
const $q = useQuasar();
const authStore = useAuthStore();
const isSubmitting = ref(false);
const tab = ref('Menu');
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const company = SessionStorage.getItem('company');

const userStore = {
  role: company,
};

const menus = ref<any>();

const initialValue: MenuCreatorVal = {
  codes: '',
  Employee: '',
  branches: [],
  user_access: 0,
  modified_by: currentUser.user.EmpId,
};

const data = reactive<MenuCreatorVal>(initialValue);

const getDetails = async () => {
  isSubmitting.value = true;
  const response = await authStore.getBranchesForCompany(company);

  br_access.value = response;
  isSubmitting.value = false;
};

const saveMenu = async () => {
  isSubmitting.value = true;

  let arr = selected_menu.value.map(
    (value: { menu_code: string }) => value.menu_code
  );

  data.codes = arr.join(',');

  if (data.codes == '') {
    $q.notify({
      type: 'negative',
      message: 'Please select an item.',
    });
    return;
  }

  if (data.Employee == undefined && data?.Employee == null) {
    $q.notify({
      type: 'negative',
      message: 'Please select an employee.',
    });
    return;
  }

  data.branches = selected_br.value.map(
    (value: { branch_code: string }) => value.branch_code
  );
  console.log(data.branches);
  try {
    const response = await authStore.saveMenu(data);

    $q.notify({
      type: 'positive',
      message: `${response.data.message}`,
    });
  } catch (error: any) {
    $q.notify({
      type: 'negative',
      message: `${error.response.data.message}`,
    });
  }

  isSubmitting.value = false;
};

const getUAC = async (empid: string | number | undefined | null) => {
  return await authStore.getUAC(empid);
};

watch(
  () => data.Employee,
  async (newVal, oldVal) => {
    if (newVal !== undefined && newVal !== '') {
      isSubmitting.value = true;
      selected_menu.value = [];
      const arr = await getUAC(newVal);
      const branch = await authStore.getBranchAccess(newVal, company);

      branch.forEach((existing: { branch_code: string }) => {
        const matchingItem = br_access.value.find(
          (all: { branch_code: string; branch_location: string }) =>
            all.branch_code == existing.branch_code
        ) as { branch_code: string; branch_location: string } | undefined;

        if (matchingItem) {
          selected_br.value.push(matchingItem);
        }
      });

      arr.forEach((existing: { code: string }) => {
        const matchingItem = menu_access.value.find(
          (all: { menu_code: string; menu_title: string }) =>
            all.menu_code == existing.code
        ) as { menu_code: string; menu_title: string } | undefined;

        if (matchingItem) {
          selected_menu.value.push(matchingItem);
        }
      });
      isSubmitting.value = false;
    }
  }
);

const populateMenus = () => {
  isSubmitting.value = true;
  const role = userStore?.role as string;

  let targetMenu = routes.filter(
    (route) =>
      typeof route.meta?.role === 'string' &&
      (route.meta?.role.indexOf(role) > -1 || route.meta?.role === 'all')
  );

  menus.value = targetMenu
    .filter((item) => item.children !== undefined)
    .flatMap((item) => item.children);

  const filteredMenus = menus.value.filter(
    (item: {
      meta: { NavCode: string | null; menu_creator_show: boolean | null };
    }) =>
      item.meta.NavCode !== undefined &&
      item.meta.NavCode !== null &&
      item.meta.menu_creator_show == true
  );

  menu_access.value = filteredMenus.map(
    (
      item: {
        meta: { MenuCreatorTitle: string | null; NavCode: string | null };
      },
      index: number
    ) => ({
      no: index + 1,
      menu_title: item.meta.MenuCreatorTitle,
      menu_code: item.meta.NavCode,
    })
  );

  isSubmitting.value = false;
};

onMounted(async () => {
  await populateMenus();
  await getDetails();
  data.Employee = data.modified_by = currentUser.user.EmpId;
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <EmployeeSelector
          :data="data"
          :css="'col-xs-12 col-md-6 q-pa-md'"
          :label="'Select Employee'"
        />

        <div class="col-xs-12 col-md-1" align="right">
          <q-btn
            :disable="selected_menu.length == 0"
            class="q-ma-md q-pa-md"
            icon="save"
            color="primary"
            @click="saveMenu"
            ><q-tooltip v-if="selected_menu?.length == 0">{{
              'Please select atleast one (1) item.'
            }}</q-tooltip></q-btn
          >
        </div>
      </div>
      <div class="q-px-md">
        <q-tabs v-model="tab" dense align="justify" class="text-black">
          <q-tab
            :ripple="{ color: 'amber' }"
            icon="menu"
            name="Menu"
            label="Menu Access"
          />
          <q-tab
            :ripple="{ color: 'amber' }"
            icon="location_on"
            name="Branch"
            label="Branch Access"
          />
        </q-tabs>
      </div>
    </CardContainer>
    <!-- Menu -->
    <q-table
      v-if="tab == 'Menu'"
      :dense="$q.screen.lt.md"
      :rows="menu_access"
      selection="multiple"
      v-model:selected="selected_menu"
      :columns="columns"
      row-key="menu_code"
      :loading="isSubmitting"
      :hide-pagination="true"
      :rows-per-page-options="[0]"
      no-data-label="No Items Available."
    >
    </q-table>
    <!-- Branch -->
    <q-table
      v-if="tab == 'Branch'"
      :dense="$q.screen.lt.md"
      :rows="br_access"
      selection="multiple"
      v-model:selected="selected_br"
      :columns="br_col"
      row-key="branch_code"
      :loading="isSubmitting"
      :hide-pagination="true"
      :rows-per-page-options="[0]"
      no-data-label="No Items Available."
    >
    </q-table>
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
