<script setup lang="ts">
import PageWrapper from 'src/components/PageWrapper.vue';
import PageTitle from 'src/components/PageTitle.vue';
import { useQuasar } from 'quasar';
import { onMounted, ref, reactive, watch } from 'vue';
import routes from 'src/router/routes';
import { columns } from 'src/pages/Settings/MenuCreator/constants/columns';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { ICurrentUser, MenuCreatorVal } from 'src/hooks/models';
import EmployeeSelector from 'src/components/Selector/EmployeeSelector.vue';
import LoadingComponent from 'src/components/LoadingComponent.vue';

const rows = ref<Array<{ menu_code: string; menu_title: string }>>([]);
const $q = useQuasar();
const filter = ref('');
const authStore = useAuthStore();
const isSubmitting = ref(false);
const selected = ref<Array<{ menu_code: string; menu_title: string }>>([]);
const currentUser = <ICurrentUser>authStore.getSessionStorage();

const menus = ref<any>();

const userStore = {
  role: 'all',
};

const initialValue: MenuCreatorVal = {
  codes: '',
  Employee: '',
  user_access: 0,
  modified_by: currentUser.user.EmpId,
};

const data = reactive<MenuCreatorVal>(initialValue);

const saveMenu = async () => {
  isSubmitting.value = true;
  let arr = selected.value.map(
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
      selected.value = [];
      const arr = await getUAC(newVal);

      arr.forEach((existing: { code: string }) => {
        const matchingItem = rows.value.find(
          (all: { menu_code: string; menu_title: string }) =>
            all.menu_code == existing.code
        ) as { menu_code: string; menu_title: string } | undefined;

        if (matchingItem) {
          selected.value.push(matchingItem);
        }
      });
      isSubmitting.value = false;
    }
  }
);

const populateMenus = () => {
  isSubmitting.value = true;

  let targetMenu = routes.filter(
    (route) =>
      typeof route.meta?.role === 'string' &&
      route.meta?.role.indexOf(userStore.role) > -1
  );
  menus.value = targetMenu.filter(
    (item) => item.children !== undefined
  )[0]?.children;

  const filteredMenus = menus.value.filter(
    (item: {
      meta: { NavCode: string | null; menu_creator_show: boolean | null };
    }) =>
      item.meta.NavCode !== undefined &&
      item.meta.NavCode !== null &&
      item.meta.menu_creator_show == true
  );

  rows.value = filteredMenus.map(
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
  populateMenus();
  data.Employee = data.modified_by = currentUser.user.EmpId;
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      selection="multiple"
      v-model:selected="selected"
      :columns="columns"
      row-key="menu_code"
      :filter="filter"
      :loading="isSubmitting"
      :hide-pagination="true"
      :rows-per-page-options="[0]"
      no-data-label="No Items Available."
    >
      <template v-slot:top>
        <EmployeeSelector
          :data="data"
          :css="'col-xs-12 col-md-6 q-pa-md'"
          :label="'Select Employee'"
        />

        <div class="col-xs-12 col-md-1" align="right">
          <q-btn
            :disable="selected.length == 0"
            class="q-ma-md q-pa-md"
            icon="save"
            color="primary"
            @click="saveMenu"
            ><q-tooltip v-if="selected?.length == 0">{{
              'Please select atleast one (1) item.'
            }}</q-tooltip></q-btn
          >
        </div>
      </template>
    </q-table>
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
