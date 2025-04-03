import { RouteRecordRaw } from 'vue-router';
import { crjsjcrm } from './gardens/accounts-receivables/crj-sj-crm/crj-sj-crm.routes';
import { print_routes } from './gardens/financial-statements/print/financial-statement.routes';
import { advances } from './gardens/accounts-receivables/advances-to-oe/advances-to-oe.routes';

const routes: RouteRecordRaw[] = [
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
  {
    path: '/',
    meta: {
      role: 'EG',
    },
    component: () => import('layouts/MainLayout.vue'),
    children: [
      {
        path: '/dashboard',
        name: 'finance-route-dashboard-page',
        meta: {
          requiresAuth: true,
          role: 'all',
          title: 'Dashboard',
          NavCode: '000-01',
          menu_creator_show: false,
          groupName: 'Dashboard',
          linkLabel: 'Dashboard',
          icon: 'dashboard',
        },
        component: () => import('pages/Dashboard/DashboardPage.vue'),
      },

      //financial statements
      ...(advances.routes?.map((route: any) => ({
        ...route,
        path: `accounts-receivable${route.path}`,
      })) ?? []),

      ...(crjsjcrm.routes?.map((route: any) => ({
        ...route,
        path: `accounts-receivable${route.path}`,
      })) ?? []),

      ...(print_routes.routes?.map((route: any) => ({
        ...route,
        path: `financial-statements${route.path}`,
      })) ?? []),
    ],
  },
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
