export const print_routes: { routes: object[] } = {
  routes: [
    {
      path: '/ugp-analysis',
      name: 'finance-route-ugp-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'UGP Analysis',
        NavCode: '300-01',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'UGP Analysis',
        linkLabel: 'UGP Analysis',
        MenuCreatorTitle: 'UGP Analysis',
        icon: 'description',
      },
      component: () =>
        import('src/pages/Gardens/FinancialStatements/Print/UGPAnalysis.vue'),
    },
    ///General Ledger
    {
      path: '/gl-balance',
      name: ' finance-route-gl-balance-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'General Ledger Balance',
        NavCode: '300-02',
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
    {
      path: '/gl-transactions',
      name: ' finance-route-gl-transactions-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'General Ledger Transactions',
        NavCode: '300-03',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Entry Forms',
        linkLabel: 'General Ledger Transactions',
        MenuCreatorTitle: 'General Ledger Transactions',
        icon: 'description',
      },
      component: () =>
        import(
          'pages/Gardens/FinancialStatements/GeneralLedger/GeneralLedgerTransaction.vue'
        ),
    },
    {
      path: '/gl-annual',
      name: ' finance-route-gl-annual-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'Annual General Ledger',
        NavCode: '300-04',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Print',
        linkLabel: 'Annual General Ledger',
        MenuCreatorTitle: 'Annual General Ledger',
        icon: 'description',
      },
      component: () =>
        import(
          'pages/Gardens/FinancialStatements/GeneralLedger/AnnualGeneralLedger.vue'
        ),
    },
    // End GL
    // TB
    {
      path: '/trial-balance',
      name: 'finance-route-trialbalance-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'Trial Balance',
        NavCode: '300-05',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Print',
        linkLabel: 'Trial Balance',
        MenuCreatorTitle: 'Trial Balance',
        icon: 'description',
      },
      component: () =>
        import('src/pages/Gardens/FinancialStatements/Print/TrialBalance.vue'),
    },
    {
      path: '/statement-of-income',
      name: 'finance-route-statement-of-income-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'Statement of Income',
        NavCode: '300-06',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Print',
        linkLabel: 'Statement of Income',
        MenuCreatorTitle: 'Statement of Income',
        icon: 'description',
      },
      component: () =>
        import(
          'src/pages/Gardens/FinancialStatements/Print/StatementOfIncome.vue'
        ),
    },
    // {
    //   path: '/general-ledger',
    //   name: 'finance-route-general-ledger-page',
    //   meta: {
    //     requiresAuth: true,
    //     menu_creator_show: true,
    //     role: 'EG',
    //     title: 'General Ledger Transactions',
    //     NavCode: '300-07',
    //     show: true,
    //     groupName: 'Financial Statement',
    //     parentMenu: 'Print',
    //     linkLabel: 'General Ledger Transactions',
    //     MenuCreatorTitle: 'General Ledger Transactions',
    //     icon: 'description',
    //   },
    //   component: () =>
    //     import(
    //       'pages/Gardens/FinancialStatements/GeneralLedger/GeneralLedgerTransaction.vue'
    //     ),
    // },
    {
      path: '/statement-of-cashflow',
      name: 'finance-route-statement-of-cashflow-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'Statement of Cashflow',
        NavCode: '300-08',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Print',
        linkLabel: 'Statement of Cashflow',
        MenuCreatorTitle: 'Statement of Cashflow',
        icon: 'description',
      },
      component: () =>
        import(
          'src/pages/Gardens/FinancialStatements/Print/StatementCashFlow.vue'
        ),
    },
    {
      path: '/statement-of-financial-position',
      name: 'finance-route-statement-of-financial-position-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'Statement of Financial Position',
        NavCode: '300-09',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Print',
        linkLabel: 'Statement of Financial Position',
        MenuCreatorTitle: 'Statement of Financial Position',
        icon: 'description',
      },
      component: () =>
        import(
          'src/pages/Gardens/FinancialStatements/Print/StatementFinancialPosition.vue'
        ),
    },
  ],
};
