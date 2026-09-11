import { kia_print_routes } from './financial-statements/financial-statement.routes';
import { kia_budget_routes } from './budget/budget.routes';

export const kia: { routes: any[] } = {
  routes: [
    {
      path: '/',
      meta: {
        role: 'PLMI',
      },
      component: () => import('layouts/MainLayout.vue'),
      children: [
        {
          path: '/kia-dashboard',
          name: 'finance-route-kia-dashboard-page',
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
        ...(kia_print_routes.routes?.map((route: any) => ({
          ...route,
          path: `kia-financial-statements${route.path}`,
        })) ?? []),
      ],
    },
  ],
};
