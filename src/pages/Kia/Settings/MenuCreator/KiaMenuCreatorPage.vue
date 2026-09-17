<script setup lang="ts">
import PageWrapper from 'src/components/PageWrapper.vue';
import PageTitle from 'src/components/PageTitle.vue';
import { useQuasar, SessionStorage } from 'quasar';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { kia } from 'src/router/kia/kia.routes';
import {
  columns,
  br_col,
} from 'src/pages/Kia/Settings/MenuCreator/constants/columns';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { useLibraryStore } from 'src/stores/libraries/libraries-store';
import { ICurrentUser, MenuCreatorVal } from 'src/hooks/models';
import EmployeeSelector from 'src/components/Selector/EmployeeSelector.vue';
import LoadingComponent from 'src/components/LoadingComponent.vue';
import CardContainer from 'src/components/CardContainer.vue';

interface BranchAccessRow {
  branch_code: string;
  branch_location: string;
}

interface UserAccessRow {
  code: string;
}

interface MenuAccessRoute {
  meta: {
    NavCode?: string | null;
    MenuCreatorTitle?: string | null;
    parentMenu?: string | null;
    groupName?: string | null;
    icon?: string | null;
    menu_creator_show?: boolean | null;
  };
}

interface MenuAccessRow {
  row_key: string;
  menu_code: string;
  menu_title: string;
  parent_menu: string;
  group_name: string;
  icon: string;
  row_level: 0 | 1 | 2;
  is_selectable: boolean;
  show_icon: boolean;
}

interface MenuAccessParentGroup {
  parentKey: string;
  parentMenu: string;
  children: MenuAccessRow[];
}

interface MenuAccessGroup {
  groupKey: string;
  groupName: string;
  icon: string;
  parents: MenuAccessParentGroup[];
}

// Same program as the finance Menu Creator (EssentialLink.vue's sidebar UAC
// lookup defaults to 'finance' regardless of company) — access is scoped
// apart from Gardens grants by `company` ('PLMI' here), not by program.
const MENU_PROGRAM = 'finance';

const menu_access = ref<MenuAccessRow[]>([]);
const br_access = ref<BranchAccessRow[]>([]);
const selected_menu = ref<MenuAccessRow[]>([]);
const selected_br = ref<BranchAccessRow[]>([]);

const $q = useQuasar();
const authStore = useAuthStore();
const libraryStore = useLibraryStore();
const pendingRequests = ref(0);
const tab = ref('Menu');
const currentUser = <ICurrentUser>authStore.getSessionStorage();
const companySelected =
  (SessionStorage.getItem('company') as string | null) ?? '';

const menus = ref<MenuAccessRoute[]>([]);
const isSubmitting = computed(() => pendingRequests.value > 0);
const selectableMenuRows = computed(() =>
  menu_access.value.filter((row) => row.is_selectable)
);
const allMenuRowsSelected = computed(
  () =>
    selectableMenuRows.value.length > 0 &&
    selected_menu.value.length === selectableMenuRows.value.length
);
const menuSelectionIndeterminate = computed(
  () => selected_menu.value.length > 0 && !allMenuRowsSelected.value
);

const initialValue: MenuCreatorVal = {
  codes: '',
  Employee: '',
  company: companySelected,
  program: MENU_PROGRAM,
  branches: [],
  user_access: 0,
  modified_by: currentUser.user.EmpId,
};

const data = reactive<MenuCreatorVal>(initialValue);

const grantedByName = ref<string | null>(null);
const grantInfo = reactive({
  name: null as string | null,
  at: null as string | null,
});

const withLoading = async <T>(action: () => Promise<T>) => {
  pendingRequests.value += 1;

  try {
    return await action();
  } finally {
    pendingRequests.value -= 1;
  }
};

const notify = (type: 'negative' | 'positive', message: string) => {
  $q.notify({
    type,
    message,
  });
};

const getDetails = async () => {
  br_access.value = await withLoading(() =>
    authStore.getBranchesForCompany(companySelected)
  );
};

const hasSelectedEmployee = () =>
  data.Employee !== undefined && data.Employee !== null && data.Employee !== '';

const isSelectableMenuRow = (row: MenuAccessRow) => row.is_selectable;

const setSelectedMenus = (rows: readonly MenuAccessRow[]) => {
  selected_menu.value = rows.filter(isSelectableMenuRow);
};

const isMenuRowSelected = (row: MenuAccessRow) =>
  selected_menu.value.some(
    (selectedRow) => selectedRow.row_key === row.row_key
  );

const toggleMenuRowSelection = (
  row: MenuAccessRow,
  isSelected: boolean | null
) => {
  if (!isSelectableMenuRow(row)) {
    return;
  }

  if (isSelected) {
    selected_menu.value = [...selected_menu.value, row].filter(
      (selectedRow, index, rows) =>
        rows.findIndex((item) => item.row_key === selectedRow.row_key) === index
    );
    return;
  }

  selected_menu.value = selected_menu.value.filter(
    (selectedRow) => selectedRow.row_key !== row.row_key
  );
};

const toggleAllMenuSelection = (isSelected: boolean) => {
  setSelectedMenus(isSelected ? selectableMenuRows.value : []);
};

const deriveSharedSegments = (codes: string[]) => {
  const splitCodes = codes.map((code) => code.split('-').filter(Boolean));
  const firstCode = splitCodes[0];

  if (!firstCode) {
    return [];
  }

  const sharedSegments: string[] = [];

  for (let index = 0; index < firstCode.length; index += 1) {
    const currentSegment = firstCode[index];
    const hasSharedSegment = splitCodes.every(
      (parts) => parts[index] === currentSegment
    );

    if (!hasSharedSegment) {
      break;
    }

    sharedSegments.push(currentSegment);
  }

  return sharedSegments;
};

const deriveGroupCode = (codes: string[]) =>
  deriveSharedSegments(codes)[0] ?? '';

const deriveParentCode = (codes: string[]) => {
  const splitCodes = codes.map((code) => code.split('-').filter(Boolean));
  const sharedSegments = deriveSharedSegments(codes);

  if (splitCodes.length === 1) {
    return splitCodes[0]?.slice(0, -1).join('-') ?? '';
  }

  return sharedSegments.join('-');
};

const shouldShowGroupRow = (group: MenuAccessGroup) =>
  group.parents.length > 1 || group.groupName !== group.parents[0]?.parentMenu;

const shouldShowParentRow = (parent: MenuAccessParentGroup) =>
  parent.children.length > 1 ||
  parent.parentMenu !== parent.children[0]?.menu_title;

const buildMenuAccessRows = (availableMenus: MenuAccessRoute[]) => {
  const groupedMenus = new Map<string, MenuAccessGroup>();

  availableMenus.forEach((item) => {
    const menuCode = item.meta.NavCode?.trim();
    const menuTitle = item.meta.MenuCreatorTitle?.trim();

    if (!menuCode || !menuTitle) {
      return;
    }

    const parentMenu = item.meta.parentMenu?.trim() || menuTitle;
    const groupName = item.meta.groupName?.trim() || parentMenu;
    const icon = item.meta.icon?.trim() || 'menu';
    const groupKey = groupName;
    const parentKey = `${groupName}::${parentMenu}`;

    if (!groupedMenus.has(groupKey)) {
      groupedMenus.set(groupKey, {
        groupKey,
        groupName,
        icon,
        parents: [],
      });
    }

    const group = groupedMenus.get(groupKey);

    if (!group) {
      return;
    }

    let parentGroup = group.parents.find(
      (parent) => parent.parentKey === parentKey
    );

    if (!parentGroup) {
      parentGroup = {
        parentKey,
        parentMenu,
        children: [],
      };
      group.parents.push(parentGroup);
    }

    parentGroup.children.push({
      row_key: `child-${menuCode}`,
      menu_code: menuCode,
      menu_title: menuTitle,
      parent_menu: parentMenu,
      group_name: groupName,
      icon,
      row_level: 2,
      is_selectable: true,
      show_icon: false,
    });
  });

  return Array.from(groupedMenus.values()).flatMap((group) => {
    const groupRows: MenuAccessRow[] = [];
    const descendantCodes = group.parents.flatMap((parent) =>
      parent.children.map((childRow) => childRow.menu_code)
    );
    const groupCode = deriveGroupCode(descendantCodes);
    const showGroupRow = shouldShowGroupRow(group);

    if (showGroupRow) {
      groupRows.push({
        row_key: `group-${group.groupKey}`,
        menu_code: groupCode,
        menu_title: group.groupName,
        parent_menu: '',
        group_name: group.groupName,
        icon: group.icon,
        row_level: 0,
        is_selectable: false,
        show_icon: true,
      });
    }

    group.parents.forEach((parent) => {
      const showParentRow = shouldShowParentRow(parent);
      const parentCode = deriveParentCode(
        parent.children.map((childRow) => childRow.menu_code)
      );

      if (showParentRow) {
        groupRows.push({
          row_key: `parent-${parent.parentKey}`,
          menu_code: showGroupRow && parentCode === groupCode ? '' : parentCode,
          menu_title: parent.parentMenu,
          parent_menu: parent.parentMenu,
          group_name: group.groupName,
          icon: group.icon,
          row_level: 1,
          is_selectable: false,
          show_icon: !showGroupRow,
        });
      }

      groupRows.push(...parent.children);
    });

    return groupRows;
  });
};

const syncSelectedBranches = (userBranches: Array<{ branch_code: string }>) => {
  const branchesByCode = new Map(
    br_access.value.map((branch) => [branch.branch_code, branch])
  );

  selected_br.value = userBranches
    .map((branch) => branchesByCode.get(branch.branch_code))
    .filter((branch): branch is BranchAccessRow => Boolean(branch));
};

const syncSelectedMenus = (userMenus: UserAccessRow[]) => {
  const menusByCode = new Map(
    selectableMenuRows.value.map((menu) => [menu.menu_code, menu])
  );

  setSelectedMenus(
    userMenus
      .map((menu) => menusByCode.get(menu.code))
      .filter((menu): menu is MenuAccessRow => Boolean(menu))
  );
};

const saveMenu = async () => {
  data.codes = selected_menu.value.map((value) => value.menu_code).join(',');

  if (data.codes === '') {
    notify('negative', 'Please select an item.');
    return;
  }

  if (!hasSelectedEmployee()) {
    notify('negative', 'Please select an employee.');
    return;
  }

  data.branches = selected_br.value.map((value) => value.branch_code);

  try {
    const response = await withLoading(() => authStore.saveMenu(data));
    notify('positive', `${response.data.message}`);
    await loadEmployeeAccess(data.Employee);
  } catch (error: unknown) {
    const message =
      typeof error === 'object' &&
      error !== null &&
      'response' in error &&
      typeof error.response === 'object' &&
      error.response !== null &&
      'data' in error.response &&
      typeof error.response.data === 'object' &&
      error.response.data !== null &&
      'message' in error.response.data
        ? String(error.response.data.message)
        : 'Unable to save menu access.';

    notify('negative', message);
  }
};

const getUAC = async (empid: string | number | undefined | null) => {
  return await authStore.getUAC(empid, {
    program: data.program,
    company: data.company,
  });
};

const populateMenus = async () => {
  // Kia's own route tree (Dashboard + Financial Statements + GL + Settings),
  // rather than the full finance-ui route list — same tree-builder as the
  // finance reference page, different source.
  const targetMenu = kia.routes.filter(
    (route: { children?: unknown }) => route.children !== undefined
  );

  menus.value = targetMenu.flatMap(
    (item: { children: unknown }) => item.children
  ) as MenuAccessRoute[];

  const filteredMenus = menus.value.filter(
    (item) =>
      item.meta.NavCode !== undefined &&
      item.meta.NavCode !== null &&
      item.meta.menu_creator_show === true
  );

  menu_access.value = buildMenuAccessRows(filteredMenus);
};

const loadEmployeeAccess = async (
  empid: string | number | undefined | null
) => {
  selected_menu.value = [];
  selected_br.value = [];
  grantInfo.name = null;
  grantInfo.at = null;

  if (!empid) {
    return;
  }

  const [menusForUser, branchesForUser, granted] = await withLoading(() =>
    Promise.all([
      getUAC(empid),
      authStore.getBranchAccess(empid, companySelected),
      authStore.getGrantedBy(empid, MENU_PROGRAM, companySelected),
    ])
  );

  syncSelectedMenus(menusForUser);
  syncSelectedBranches(branchesForUser);
  grantInfo.name = granted?.granted_by_name ?? null;
  grantInfo.at = granted?.granted_at ?? null;
};

watch(
  () => data.Employee,
  async (newVal) => {
    await loadEmployeeAccess(newVal);
  }
);

onMounted(async () => {
  await populateMenus();
  await getDetails();
  data.modified_by = currentUser.user.EmpId;

  const granter = await withLoading(() =>
    libraryStore.getEmployeeById(currentUser.user.EmpId)
  );
  grantedByName.value = granter?.wname || null;
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row items-center q-px-md q-pt-sm" v-if="grantedByName">
        <div class="text-caption text-grey-8">
          Granting access as: <b>{{ grantedByName }}</b>
        </div>
      </div>
      <div class="row">
        <EmployeeSelector
          :data="data"
          :type="'kia-employees'"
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

      <div
        class="q-px-md q-pb-sm text-caption text-grey-8"
        v-if="grantInfo.name"
      >
        Last granted by <b>{{ grantInfo.name }}</b>
        <span v-if="grantInfo.at"> on {{ grantInfo.at }}</span>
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
      :selected="selected_menu"
      @update:selected="setSelectedMenus"
      :columns="columns"
      row-key="row_key"
      :loading="isSubmitting"
      :hide-pagination="true"
      :rows-per-page-options="[0]"
      no-data-label="No Items Available."
      class="menu-access-table"
    >
      <template #header-selection>
        <q-checkbox
          color="positive"
          checked-icon="task_alt"
          unchecked-icon="check_box_outline_blank"
          indeterminate-icon="indeterminate_check_box"
          :model-value="allMenuRowsSelected"
          :indeterminate="menuSelectionIndeterminate"
          @update:model-value="toggleAllMenuSelection"
        />
      </template>

      <template #body="props">
        <q-tr :props="props">
          <q-td auto-width class="menu-access-table__selection-cell">
            <q-checkbox
              v-if="isSelectableMenuRow(props.row)"
              :model-value="isMenuRowSelected(props.row)"
              color="positive"
              checked-icon="task_alt"
              unchecked-icon="check_box_outline_blank"
              @update:model-value="toggleMenuRowSelection(props.row, $event)"
            />
          </q-td>

          <q-td key="menu_title" :props="props">
            <div class="menu-title-cell">
              <span
                :class="[
                  'menu-title-cell__indent',
                  `menu-title-cell__indent--level-${props.row.row_level}`,
                ]"
              />
              <q-icon
                v-if="props.row.show_icon"
                :name="props.row.icon"
                size="22px"
                class="menu-title-cell__leading"
              />
              <span
                v-else
                class="menu-title-cell__leading menu-title-cell__leading--spacer"
              />
              <span :class="props.row.row_level < 2 ? 'text-weight-bold' : ''">
                {{ props.row.menu_title }}
              </span>
            </div>
          </q-td>

          <q-td
            key="menu_code"
            :props="props"
            class="text-right"
            :class="props.row.row_level < 2 ? 'text-weight-bold' : ''"
          >
            {{ props.row.menu_code }}
          </q-td>
        </q-tr>
      </template>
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

<style scoped>
.menu-access-table :deep(.q-table th:last-child),
.menu-access-table :deep(.q-table td:last-child) {
  text-align: right;
}

.menu-access-table :deep(.q-table th:first-child),
.menu-access-table :deep(.q-table td:first-child) {
  width: 72px;
}

.menu-access-table__selection-cell {
  width: 72px;
}

.menu-title-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.menu-title-cell__indent {
  flex: 0 0 auto;
}

.menu-title-cell__indent--level-0 {
  width: 0;
}

.menu-title-cell__indent--level-1 {
  width: 18px;
}

.menu-title-cell__indent--level-2 {
  width: 36px;
}

.menu-title-cell__leading {
  flex: 0 0 24px;
  display: inline-flex;
  justify-content: center;
}

.menu-title-cell__leading--spacer {
  visibility: hidden;
}
</style>
