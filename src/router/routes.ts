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
        path: 'fbalance',
        name: 'finance-route-fbalance-page',
        meta: {
          // requiresAuth: true,
          role: 'all',
          title: 'Forwarded Balance',
          NavCode: '100-03',
          show: true,
          groupName: 'Advances To OE',
          linkLabel: 'Forwarded Balance',
          icon: 'account_balance',
        },
        component: () => import('pages/Dashbaord/DashboardPage.vue'),
      },

      {
        path: 'oblance',
        name: 'finance-route-oblance-page',
        meta: {
          // requiresAuth: true,
          role: 'all',
          title: 'Outstanding Balance',
          NavCode: '100-04',
          show: true,
          groupName: 'Advances To OE',
          linkLabel: 'Outstanding Balance',
          icon: 'account_balance',
        },
        component: () => import('pages/Dashbaord/DashboardPage.vue'),
      },

      {
        path: 'wpaper',
        name: 'finance-route-wpaper-page',
        meta: {
          // requiresAuth: true,
          role: 'all',
          title: 'Working Paper',
          NavCode: '100-05',
          show: true,
          groupName: 'Advances To OE',
          linkLabel: 'Working Paper',
          icon: 'account_balance',
        },
        component: () => import('pages/Dashbaord/DashboardPage.vue'),
      },

      {
        path: 'crj',
        name: 'finance-route-crj-page',
        meta: {
          // requiresAuth: true,
          role: 'all',
          title: 'Cash Receipts Journal',
          NavCode: '100-06',
          show: true,
          groupName: 'CRJ JS CRM',
          linkLabel: 'Cash Receipts Journal',
          icon: 'sticky_note_2',
        },
        component: () => import('pages/Dashbaord/DashboardPage.vue'),
      },

      {
        path: 'wpaper',
        name: 'finance-route-wpaper-page',
        meta: {
          // requiresAuth: true,
          role: 'all',
          title: 'Sales Journal',
          NavCode: '100-07',
          show: true,
          groupName: 'CRJ JS CRM',
          linkLabel: 'Sales Journal',
          icon: 'sticky_note_2',
        },
        component: () => import('pages/Dashbaord/DashboardPage.vue'),
      },

      {
        path: 'crm',
        name: 'finance-route-crm-page',
        meta: {
          // requiresAuth: true,
          role: 'all',
          title: 'Contract Receivable Monitoring',
          NavCode: '100-08',
          show: true,
          groupName: 'CRJ JS CRM',
          linkLabel: 'Contract Receivable Monitoring',
          icon: 'sticky_note_2',
        },
        component: () => import('pages/CRM/ContractReceiveableMonitoring.vue'),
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
