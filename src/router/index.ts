import { route } from 'quasar/wrappers';
import { ref } from 'vue';

import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory,
} from 'vue-router';

import routes from './routes';
import useAuthStore from 'src/stores/auth-user/auth-user';
/*
 * If not building with SSR mode, you can
 * directly export the Router instantiation;
 *
 * The function below can be async too; either use
 * async/await or return a Promise which resolves
 * with the Router instance.
 */

export default route(function (/* { store, ssrContext } */) {
  const createHistory = process.env.SERVER
    ? createMemoryHistory
    : process.env.VUE_ROUTER_MODE === 'history'
    ? createWebHistory
    : createWebHashHistory;

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,

    // Leave this as is and make changes in quasar.conf.js instead!
    // quasar.conf.js -> build -> vueRouterMode
    // quasar.conf.js -> build -> publicPath
    history: createHistory(process.env.VUE_ROUTER_BASE),
  });

  Router.beforeEach(async (to, from, next) => {
    const authStore = useAuthStore();
    const menu_code = ref([]);
    const user = ref();
    const EmpId = ref<number | string>('');

    if (authStore.isAuthenticated()) {
      user.value = authStore.getSessionStorage();
    }

    const path = to.path;
    console.log(path);

    if (path.includes('/eg-finance/user')) {
      EmpId.value = to.params.id?.toString();

      console.log(to.params.id);
      try {
        const test = await authStore.getUser(EmpId.value);

        next();
      } catch (error) {
        next({ name: 'eg-finance-route-error-page' });
      }
    } else {
      console.log('low');

      const current_user = <any>authStore.getSessionStorage();
      console.log(current_user.user.EmpId);
      EmpId.value = current_user.user.EmpId;
    }

    if (to.meta.requiresAuth) {
      next({ name: 'route-index' });
    } else {
      // If logged in is true
      if (menu_code.value.length == 0) {
        const getUserMenu = async () => {
          const test = await authStore.getUserMenu(EmpId.value);

          return test;
        };

        menu_code.value = await getUserMenu();
      }

      if (menu_code.value.length > 0) {
        // Assuming 'menu_code.value' is an array of objects with a 'child_code' property
        interface Menu {
          child_code: string; // Replace 'string' with the actual type of 'child_code'
        }

        // Check if the user's menu code allows access to the route
        const result = (menu_code.value as Menu[]).filter(
          (menu) => menu.child_code === to.meta.NavCode
        );
        if (result.length > 0) {
          next();
        } else if (to.fullPath === '/eg-finance') {
          next();
        } else if (to.fullPath === '/') {
        } else {
          //back to the current page if you access the route that not is assigned to current account
          // next({ name: from.name });
        }
      } else {
      }

      // if (to.fullPath === "/marketing") {
      //   next();
      // }
    }
  });

  return Router;
});
