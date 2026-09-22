import { RouteRecordRaw } from 'vue-router';
import { gardens } from './gardens/gardens.routes';
import { kia } from './kia/kia.routes';
import { ventures } from './ventures/ventures.routes';
import { route } from 'quasar/wrappers';
const routes: RouteRecordRaw[] = [
  // AUTH
  {
    path: '/user/:id',
    name: 'finance-route-switch-user',
    meta: {
      show: false,
      requiresAuth: false,
      role: 'all',
      title: 'New Request',
    },
    component: () => import('pages/Settings/Auth/AuthPage.vue'),
  },
  //  GARDENS
  ...(gardens.routes?.map((route: any) => ({
    ...route,
  })) ?? []),

  //  KIA (Prime Legacy Motors)
  ...(kia.routes?.map((route: any) => ({
    ...route,
  })) ?? []),

  // VENTURES
  ...(ventures.routes?.map((route: any) => ({
    ...route,
  })) ?? []),
  // Add other Sisco

  // ALL
  {
    path: '/',
    meta: {
      role: 'EGMPC',
    },
    component: () => import('layouts/MainLayout.vue'),
    children: [
      {
        path: '/settings/menu-creator',
        name: 'finance-route-menu-creator-page',
        meta: {
          requiresAuth: true,
          menu_creator_show: false,
          groupName: 'Settings',
          parentMenu: 'Menu Creator',
          show: true,
          linkLabel: 'Menu Creator',
          role: 'all',
          icon: 'settings',
          title: 'Menu Creator',
          MenuCreatorTitle: 'Menu Creator',
          NavCode: '999-01',
        },
        component: () =>
          import('pages/Settings/MenuCreator/MenuCreatorPage.vue'),
      },

      // all errors go here
      {
        path: '/error-page',
        name: 'finance-route-error-page',
        meta: {
          // requiresAuth: true,
          menu_creator_show: false,
          role: 'all',
          title: 'Error Page',
          NavCode: '000-01',
        },
        component: () => import('pages/ErrorNotFound.vue'),
      },
    ],
  },
  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    name: 'finance-route-error-page-main',
    component: () => import('pages/ErrorNotFound.vue'),
  },
];

export default routes;
