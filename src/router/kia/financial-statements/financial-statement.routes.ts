export const kia_print_routes: { routes: object[] } = {
  routes: [
    // General Ledger
    {
      path: '/gl-balance',
      name: 'finance-route-kia-gl-balance-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'General Ledger Balance',
        NavCode: '700-01',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Entry Forms',
        linkLabel: 'General Ledger Balance',
        MenuCreatorTitle: 'General Ledger Balance',
        icon: 'description',
      },
      component: () =>
        import(
          'pages/Kia/FinancialStatements/GeneralLedger/GeneralLedgerBalance.vue'
        ),
    },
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
    // End GL
  ],
};
