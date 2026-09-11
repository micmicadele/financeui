export const kia_budget_routes: { routes: object[] } = {
  routes: [
    {
      path: '/budget',
      name: 'finance-route-kia-budget-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'Budget',
        NavCode: '700-04',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Entry Forms',
        linkLabel: 'Budget',
        MenuCreatorTitle: 'Budget',
        icon: 'account_balance_wallet',
      },
      component: () => import('pages/Kia/Budget/BudgetPage.vue'),
    },
  ],
};
