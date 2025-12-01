export const bac_routes: { routes: object[] } = {
  routes: [
    {
      path: '/reconciliation-listing',
      name: 'finance-route-reconciliation-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EGMPC',
        title: 'Reconciliation Listing',
        NavCode: '500-01',
        show: true,
        groupName: 'Budget and Compliance',
        parentMenu: 'Reconciliation Listing',
        linkLabel: 'Reconciliation Listing',
        MenuCreatorTitle: 'Reconciliation Listing',
        icon: 'account_balance_wallet',
      },
      component: () =>
        import(
          'src/pages/Gardens/BudgetAndCompliance/ReconciliationListing/ReconciliationListing.vue'
        ),
    },
    ///General Ledger
    // {
    //   path: '/gl-balance',
    //   name: ' finance-route-gl-balance-page',
    //   meta: {
    //     requiresAuth: true,
    //     menu_creator_show: true,
    //     role: 'EG',
    //     title: 'General Ledger Balance',
    //     NavCode: '300-02',
    //     show: true,
    //     groupName: 'Financial Statement',
    //     parentMenu: 'Entry Forms',
    //     linkLabel: 'General Ledger Balance',
    //     MenuCreatorTitle: 'General Ledger Balance',
    //     icon: 'description',
    //   },
    //   component: () =>
    //     import(
    //       'pages/Gardens/FinancialStatements/GeneralLedger/GeneralLedgerBalance.vue'
    //     ),
    // },
  ],
};
