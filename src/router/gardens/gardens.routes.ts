import { advances } from './accounts-receivables/advances-to-oe/advances-to-oe.routes';
import { crjsjcrm } from './accounts-receivables/crj-sj-crm/crj-sj-crm.routes';
import { print_routes } from './financial-statements/print/financial-statement.routes';
import { iaps_routes } from './reports-miscellaneous/reports-miscellaneous.routes';
import { audit } from './central-services/audit.routes';
import { bac_routes } from './budget-compliance/budget-compliance.routes';
export const gardens: { routes: any[] } = {
  routes: [
    {
      path: '/',
      meta: {
        role: 'EGMPC',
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

        // central services
        ...(audit.routes?.map((route: any) => ({
          ...route,
          path: `central-services${route.path}`,
        })) ?? []),
        // budget and compliance
        ...(bac_routes.routes?.map((route: any) => ({
          ...route,
          path: `budget-compliance${route.path}`,
        })) ?? []),
        // Reports Miscellaneous
        ...(iaps_routes.routes?.map((route: any) => ({
          ...route,
          path: `financial-statements${route.path}`,
        })) ?? []),
      ],
    },
  ],
};
