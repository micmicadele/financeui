import { RouteRecordRaw } from 'vue-router';
import { crjsjcrm } from './gardens/accounts-receivables/crj-sj-crm/crj-sj-crm.routes';
import { print_routes } from './gardens/financial-statements/print/financial-statement.routes';
import { advances } from './gardens/accounts-receivables/advances-to-oe/advances-to-oe.routes';
import { gardens } from './gardens/gardens.routes';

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
  // Add other Sisco
  // ALL
  {
    path: '/',
    meta: {
      role: 'all',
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
