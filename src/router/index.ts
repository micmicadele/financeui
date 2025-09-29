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
import { Dialog, SessionStorage } from 'quasar';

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
    const userid = ref<string | null>();
    const company = ref<string | null>('');
    const path = to.path;

    if (path.includes('/user')) {
      userid.value = to.params.id?.toString();

      try {
        await authStore.getUser(userid.value);
        next(true);
      } catch (err) {
        next({ name: 'finance-route-error-page-main' });
      }
    } else {
      const current_user = <any>authStore.getSessionStorage();
      company.value = SessionStorage.getItem('company');
      userid.value = current_user?.user?.EmpId;
    }

    // Check if the route requires authentication
    if (to.meta.requiresAuth) {
      if (menu_code.value.length == 0) {
        const getUserMenu = async () => await authStore.getUAC(userid.value);
        menu_code.value = await getUserMenu();
      }

      if (menu_code.value.length > 0) {
        const result = menu_code.value.filter(
          (menu: { code: string }) =>
            menu.code === to.meta.NavCode &&
            (to.meta.role === company.value || to.meta.role === 'all')
        );
        if (result.length > 0 || to.meta.NavCode == '000-01') {
          next(true); // Proceed with navigation if the user has access
        } else {
          try {
            await Dialog.create({
              dark: false,
              title: 'Oops!',
              message:
                'You do not have access to this feature. Please request access and try again.',
              persistent: true,
            });

            // If the user clicks OK, navigate back to the previous route
            next(false);
          } catch (e) {
            // If the user cancels, stop the navigation
            next(false);
          }
        }
      } else {
        try {
          await Dialog.create({
            dark: false,
            title: 'Oops!',
            message:
              'You do not have access to any feature. Please request access and try again.',
            persistent: true,
          });

          next(false);
        } catch (e) {
          // If the user cancels, stop the navigation
          next(false);
        }
      }
    } else {
      next({ name: 'finance-route-error-page-main' });
    }
  });
  return Router;
});
