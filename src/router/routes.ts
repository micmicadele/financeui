import { RouteRecordRaw } from 'vue-router';
import { accounts_receivable } from './accounts-receivables/accounts-receivable.routes';
import { print_routes } from './financial-statements/print/financial-statement.routes';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    meta: {
      role: 'all',
    },
    component: () => import('layouts/MainLayout.vue'),
    children: [
      {
        path: '/user/:id',
        name: 'finance-route-switch-user',
        meta: {
          requiresAuth: false,
          role: 'all',
          title: 'New Request',
          NavCode: '001-01',
        },
        component: () => import('pages/IndexPage.vue'),
      },

      {
        path: '/dashboard',
        name: 'finance-route-dashboard-page',
        meta: {
          requiresAuth: true,
          role: 'all',
          title: 'Dashboard',
          NavCode: '000-01',
          show: true,
          groupName: 'Dashboard',
          linkLabel: 'Dashboard',
          icon: 'dashboard',
        },
        component: () => import('pages/Dashboard/DashboardPage.vue'),
      },

      //financial statements
      ...(accounts_receivable.routes?.map((route: any) => ({
        ...route,
        path: `accounts-receivable${route.path}`,
      })) ?? []),

      ...(print_routes.routes?.map((route: any) => ({
        ...route,
        path: `financial-statements${route.path}`,
      })) ?? []),

      {
        path: '/settings/menu-creator',
        name: 'finance-route-menu-creator-page',

        meta: {
          requiresAuth: true,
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
