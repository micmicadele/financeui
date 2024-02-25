<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';
import routes from 'src/router/routes';
import useAuthStore from 'src/stores/auth-user/auth-user';

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();
const menus = ref<any>();
const menus_parent = ref<Array<any>>([]);
const EmpId = ref<number | string>('');

const users_menu = ref<any>();
const user = ref<any>(); //user info

const currentRouteName = ref(route.name);
const setActiveRoute = (name: string) => {
  currentRouteName.value = name;
};

const getSessionStorage = () => authStore.getSessionStorage();

const userStore = {
  role: 'all',
};

const populateMenus = () => {
  // console.log(routes);
  // // return;
  // let targetMenu = routes.filter(
  //   (route) => route.name?.indexOf(userStore.role) > -1
  // );

  // console.log(targetMenu);
  // return;
  menus.value = routes.filter(
    (item) => item.children !== undefined
  )[0]?.children;
  // console.log(menus.value);
};

onMounted(async () => {
  populateMenus();

  user.value = await getSessionStorage();
  const id = user.value.user.EmpId;
  // console.log(id);

  // userStore.role = user.value.user.role;

  const menu_list = await authStore.getUserMenu(id);
  // console.log(menu_list);
  //get the navCode from current login and nav code menu of navigation routes
  users_menu.value = (menus.value ?? []).filter((item1: any) =>
    (menu_list ?? []).some(
      (item2: any) => item2.child_code == item1.meta.NavCode && item1.meta.show
    )
  );

  // console.log(users_menu.value);

  // return;

  menus_parent.value = users_menu.value
    ? Array.from(
        new Set(
          users_menu.value
            .map((item: any) => ({
              groupName: item.meta.groupName,
              icon: item.meta.icon,
              role: item.meta.role,
            }))
            .filter(
              (item: any, index: any, self: any) =>
                index ===
                self.findIndex(
                  (t: any) =>
                    t.groupName === item.groupName && t.icon === item.icon
                )
            )
        )
      )
    : [];

  // console.log(menus_parent.value);
});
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
        <!-- <q-item-label header v-if="menuTitle != 'Dashboard'">

        </q-item-label> -->

        <q-expansion-item
          header-class="text-black"
          :icon="menuTitle.icon"
          expand-separator
          :label="menuTitle.groupName"
        >
          <!-- {{ menuTitle.role }} -->
          <span v-for="menu in users_menu" :key="menu.index">
            <span v-if="menu.meta.groupName == menuTitle.groupName">
              <q-item
                :to="{ name: menu.name }"
                clickable
                v-ripple
                :active="currentRouteName == menu.name"
                @click="setActiveRoute(menu.name)"
                active-class="bg-indigo-1 rounded-borders"
                class="text-weight-regular"
              >
                <q-item-section avatar>
                  <div class="q-pl-xl">
                    <q-icon name="horizontal_rule" />
                    {{ menu.meta.linkLabel }}
                  </div>
                </q-item-section>
              </q-item>
            </span>
          </span>
        </q-expansion-item>
      </div>
    </q-list>

    <div style="position: absolute; bottom: 0; width: 100%">
      <q-separator width="100%" />
      <q-card>
        <q-card-section class="q-flex q-items-center">
          <q-avatar size="15px">
            <!-- <img src="../assets/copyright.png" /> -->
          </q-avatar>
          <span class="text-caption text-bold text-size-sm">
            Eternal Gardens MIS {{ new Date().getFullYear() }}
          </span>
        </q-card-section>
      </q-card>
    </div>
  </q-scroll-area>
</template>
