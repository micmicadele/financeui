import { RouteRecordRaw } from 'vue-router';
import { accounts_receivable } from './accounts-receivable.routes';
import { print_routes } from './print-financialstatement.routes';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      {
        path: '/user/:id',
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
        path: '/dashboard',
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
        component: () => import('pages/Dashboard/DashboardPage.vue'),
      },
      ...(accounts_receivable.routes ?? []),

      {
        path: '/crj',
        name: 'finance-route-crj-page',
        meta: {
          // requiresAuth: true,
          role: 'all',
          title: 'Cash Receipts Journal',
          NavCode: '100-06',
          show: true,
          groupName: 'Branch Receivable',
          linkLabel: 'Cash Receipts Journal',
          icon: 'sticky_note_2',
        },
        component: () => import('pages/CRJ/CashReceiptJournal.vue'),
      },

      {
        path: '/sj',
        name: 'finance-route-sj-page',
        meta: {
          // requiresAuth: true,
          role: 'all',
          title: 'Sales Journal',
          NavCode: '100-07',
          show: true,
          groupName: 'Branch Receivable',
          linkLabel: 'Sales Journal',
          icon: 'sticky_note_2',
        },
        component: () => import('pages/SJ/SalesJournal.vue'),
      },

      {
        path: '/crm',
        name: 'finance-route-crm-page',
        meta: {
          // requiresAuth: true,
          role: 'all',
          title: 'Contract Receivable Monitoring',
          NavCode: '100-08',
          show: true,
          groupName: 'Branch Receivable',
          linkLabel: 'Contract Receivable Monitoring',
          icon: 'sticky_note_2',
        },
        component: () => import('pages/CRM/ContractReceiveableMonitoring.vue'),
      },

      ...(print_routes.routes ?? []),

      ///General Ledger
      {
        path: '/gl-balance',
        name: ' finance-route-gl-balance-page',
        meta: {
          // requiresAuth: true,
          role: 'all',
          title: 'General Ledger Balance',
          NavCode: '100-08',
          show: true,
          groupName: ' Financial Statement',
          linkLabel: 'General Ledger Balance',
          icon: 'description',
        },
        component: () =>
          import('pages/GeneralLedger/GeneralLedgerBalancer.vue'),
      },
      {
        path: '/gl-transactions',
        name: ' finance-route-gl-transactions-page',
        meta: {
          // requiresAuth: true,
          role: 'all',
          title: 'General Ledger Transactions',
          NavCode: '100-08',
          show: true,
          groupName: ' Financial Statement',
          linkLabel: 'General Ledger Transactions',
          icon: 'description',
        },
        component: () =>
          import('pages/GeneralLedger/GeneralLedgerTransaction.vue'),
      },
      {
        path: '/gl-annual',
        name: ' finance-route-gl-annual-page',
        meta: {
          // requiresAuth: true,
          role: 'all',
          title: 'Annual General Ledger',
          NavCode: '100-08',
          show: true,
          groupName: ' Financial Statement',
          linkLabel: 'Annual General Ledger',
          icon: 'description',
        },
        component: () => import('pages/GeneralLedger/AnnualGeneralLedger.vue'),
      },
      {
        path: '/errorpage',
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
