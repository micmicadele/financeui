import { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/eg-finance',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      // { path: '', component: () => import('pages/IndexPage.vue') },

      {
        path: 'dashboard',
        name: 'finance-route-dashboard-page',
        meta: {
          // requiresAuth: true,
          role: 'all',
          title: 'Dashboard',
          NavCode: '000-01',
          show: true,
          groupName: 'Dashboard',
          linkLabel: 'Dashboard',
          icon: 'dashboard',
        },
        component: () => import('pages/Dashbaord/DashboardPage.vue'),
      },

      {
        path: 'user/:id',
        name: 'finance-route-switch-user',
        meta: {
          // requiresAuth: true,
          role: 'all',
          title: 'New Request',
          NavCode: '001-01',
        },
        component: () => import('pages/IndexPage.vue'),
      },

      {
        path: 'errorpage',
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
    component: () => import('pages/ErrorNotFound.vue'),
  },
];

export default routes;
