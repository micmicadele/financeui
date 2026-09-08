export const kia_print_routes: { routes: object[] } = {
  routes: [
    ///General Ledger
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
      path: '/gl-transactions',
      name: 'finance-route-kia-gl-transactions-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'General Ledger Transactions',
        NavCode: '700-02',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Entry Forms',
        linkLabel: 'General Ledger Transactions',
        MenuCreatorTitle: 'General Ledger Transactions',
        icon: 'description',
      },
      component: () =>
        import(
          'pages/Kia/FinancialStatements/GeneralLedger/GeneralLedgerTransaction.vue'
        ),
    },
    {
      path: '/gl-annual',
      name: 'finance-route-kia-gl-annual-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'Annual General Ledger',
        NavCode: '700-03',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Print',
        linkLabel: 'Annual General Ledger',
        MenuCreatorTitle: 'Annual General Ledger',
        icon: 'description',
      },
      component: () =>
        import(
          'pages/Kia/FinancialStatements/GeneralLedger/AnnualGeneralLedger.vue'
        ),
    },
    // End GL
  ],
};
