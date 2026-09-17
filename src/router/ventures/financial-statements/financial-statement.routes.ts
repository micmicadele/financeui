export const ventures_print_routes: { routes: object[] } = {
  routes: [
    // General Ledger
    {
      path: '/gl-balance',
      name: 'finance-route-ventures-gl-balance-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'VENTURES',
        title: 'General Ledger Balance',
        NavCode: '800-01',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Entry Forms',
        linkLabel: 'General Ledger Balance',
        MenuCreatorTitle: 'General Ledger Balance',
        icon: 'description',
      },
      component: () =>
        import(
          'pages/Ventures/FinancialStatements/GeneralLedger/GeneralLedgerBalance.vue'
        ),
    },
  ],
};
