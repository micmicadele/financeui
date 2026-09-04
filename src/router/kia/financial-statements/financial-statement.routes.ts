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
          'pages/Gardens/FinancialStatements/GeneralLedger/GeneralLedgerBalance.vue'
        ),
    },
    // End GL
  ],
};
