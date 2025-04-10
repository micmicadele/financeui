<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';
import routes from 'src/router/routes';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { MappedMenu, Menu, MenuData } from 'src/hooks/models';
import { SessionStorage, useQuasar } from 'quasar';

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const menus = ref<any>();
const menus_parent = ref<Array<any>>([]);
const users_menu = ref<any>();
const loading = ref(true);
const currentRouteName = ref(route.name);
const user = ref<any>(); //user info
const $q = useQuasar();
const getSessionStorage = () => authStore.getSessionStorage();
const company = SessionStorage.getItem('company');

const userStore = {
  role: company,
};

const populateMenus = () => {
  const role = userStore?.role as string;

  let targetMenu = routes.filter(
    (route) =>
      typeof route.meta?.role === 'string' &&
      (route.meta?.role.indexOf(role) > -1 || route.meta?.role === 'all')
  );

  menus.value = targetMenu
    .filter((item) => item.children !== undefined)
    .flatMap((item) => item.children);
};

onMounted(async () => {
  loading.value = true;
  populateMenus();
  user.value = await getSessionStorage();
  const id = user.value.user.EmpId;

  const getUserMenu = async () => await authStore.getUAC(id);

  const menu_list = await getUserMenu();

  //get the navCode from current login and nav code menu of navigation routes
  const filteredMenus = menus.value.filter(
    (item1: { meta: { NavCode: string; show: boolean } }) =>
      menu_list.some(
        (item2: { code: string }) =>
          item2.code === item1.meta.NavCode && item1.meta.show
      )
  );

  // console.log(filteredMenus);
  const mapMenu: MappedMenu[] = filteredMenus.map((data: MenuData) => ({
    groupName: data.meta.groupName,
    icon: data.meta.icon,
    parentMenu: data.meta.parentMenu,
    childMenu: data.meta.childMenu,
    name: data.name,
    label: data.meta.linkLabel,
  }));

  users_menu.value = Object.values(
    mapMenu.reduce(
      (
        acc: Record<string, { groupName: string; icon: string; items: any[] }>,
        item: { groupName: string; icon: string; parentMenu: string }
      ) => {
        const { groupName, icon, parentMenu } = item;

        // If the group doesn't exist, create it
        if (!acc[groupName]) {
          acc[groupName] = {
            groupName,
            icon,
            items: [],
          };
        }

        // Find or create the parent menu group
        let parentGroup = acc[groupName].items.find(
          (p) => p.parentMenu === parentMenu
        );
        if (!parentGroup) {
          parentGroup = { parentMenu, items: [] };
          acc[groupName].items.push(parentGroup);
        }

        // Add the item to the parent group
        parentGroup.items.push(item);

        return acc;
      },
      {} as Record<string, { groupName: string; icon: string; items: any[] }>
    )
  );

  menus_parent.value = users_menu.value
    ? Array.from(
        new Map<string, Menu>(
          users_menu.value.map((item: Menu) => [
            item.groupName,
            {
              groupName: item.groupName,
              icon: item.icon,
              parentMenu: item.parentMenu,
            },
          ])
        ).values()
      )
    : [];
  //then stop loading
  loading.value = false;
});

const changeCompany = () => {
  const company = SessionStorage.getItem('company');
  const userId = user.value.user.EmpId;

  if (userId && company) {
    $q.dialog({
      title: 'Change Company',
      message: 'Are you sure you want to change company?',
      cancel: true,
      persistent: true,
    }).onOk(() => {
      SessionStorage.remove('company');
      router.push({
        name: 'finance-route-switch-user',
        params: { id: userId },
      });
    });
  }
};
</script>

<template>
  <q-scroll-area
    style="
      height: calc(100% - 150px);
      margin-top: 35px;
      border-right: 1px solid #ddd;
    "
  >
    <q-list padding>
      <div
        target="_blank"
        v-for="(menuTitle, index) in menus_parent"
        :key="index"
      >
        <q-expansion-item
          header-class="text-black"
          expand-separator
          :label="menuTitle.groupName"
          :icon="menuTitle.icon"
        >
          <template v-for="menu in users_menu" :key="menu.index">
            <template v-if="menu.groupName === menuTitle.groupName">
              <template v-for="parent in menu.items" :key="parent.index">
                <template v-if="parent?.items.length == 1"
                  ><q-item :to="{ name: parent?.items[0]?.name }" clickable>
                    <q-item-section side>
                      <q-icon
                        name="remove"
                        size="24px"
                        color="black"
                        class="icon-section"
                      />
                    </q-item-section>
                    <q-item-section>
                      {{ parent?.items[0]?.label || 'Not Defined' }}
                    </q-item-section>
                  </q-item></template
                >
                <template v-else>
                  <q-expansion-item
                    expand-separator
                    :label="parent.parentMenu"
                    icon="remove"
                  >
                    <q-list>
                      <q-item
                        v-for="nav in parent.items"
                        :key="nav.index"
                        :to="{ name: nav.name }"
                        :active="currentRouteName === nav.name"
                        clickable
                      >
                        <template v-if="nav.childMenu && nav.childMenu !== ''">
                          <q-expansion-item
                            class="q-pl-md icon-section"
                            expand-separator
                            :label="nav.label"
                          >
                            <q-list>
                              <q-item
                                v-for="subNav in nav.childMenu"
                                :key="subNav.index"
                                :to="{ name: subNav.name }"
                                clickable
                              >
                                <q-item-section>
                                  {{ subNav.label }}
                                </q-item-section>
                              </q-item>
                            </q-list>
                          </q-expansion-item>
                        </template>
                        <!-- Otherwise, render it as a simple item -->
                        <template v-else>
                          <q-item :to="{ name: nav.name }" clickable>
                            <q-item-section side>
                              <q-icon name="arrow_forward_ios" size="12px" />
                            </q-item-section>
                            <q-item-section>
                              {{ nav.label }}
                            </q-item-section>
                          </q-item>
                        </template>
                      </q-item>
                    </q-list>
                  </q-expansion-item></template
                >
              </template>
            </template>
          </template>
        </q-expansion-item>
      </div>

      <!-- Change company -->
      <q-item @click="changeCompany()" clickable>
        <q-item-section side>
          <q-icon
            name="change_circle"
            size="24px"
            color="red"
            class="icon-section"
          />
        </q-item-section>
        <q-item-section>Change Company</q-item-section>
      </q-item>
    </q-list>
  </q-scroll-area>
</template>
