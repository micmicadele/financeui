import { ventures_print_routes } from './financial-statements/financial-statement.routes';
import { ventures_settings_routes } from './settings/ventures-settings.routes';
export const ventures: { routes: any[] } = {
  routes: [
    {
      path: '/',
      meta: {
        role: 'VENTURES',
      },
      component: () => import('layouts/MainLayout.vue'),
      children: [
        {
          path: '/ventures-dashboard',
          name: 'finance-route-ventures-dashboard-page',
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
        ...(ventures_print_routes.routes?.map((route: any) => ({
          ...route,
          path: `ventures-financial-statements${route.path}`,
        })) ?? []),

        ...(ventures_settings_routes.routes?.map((route: any) => ({
          ...route,
          path: `ventures-settings${route.path}`,
        })) ?? []),
      ],
    },
  ],
};
