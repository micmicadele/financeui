export const ventures_print_routes: { routes: object[] } = {
  routes: [
    // General Ledger Balance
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
        parentMenu: 'General Ledger Balance',
        linkLabel: 'General Ledger Balance',
        MenuCreatorTitle: 'General Ledger Balance',
        icon: 'description',
      },
      component: () =>
        import(
          'pages/Ventures/FinancialStatements/GeneralLedger/GeneralLedgerBalance.vue'
        ),
    },
    {
      path: '/budget',
      name: 'finance-route-ventures-budget-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'VENTURES',
        title: 'Budget',
        NavCode: '800-02',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Budget',
        linkLabel: 'Budget',
        MenuCreatorTitle: 'Budget',
        icon: 'account_balance_wallet',
      },
      component: () =>
        import('pages/Ventures/FinancialStatements/Budget/BudgetPage.vue'),
    },

    {
      path: '/ugp-analysis',
      name: 'finance-route-ventures-ugp-analysis-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'UGP Analysis',
        NavCode: '800-003',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Print',
        linkLabel: 'UGP Analysis',
        MenuCreatorTitle: 'UGP Analysis',
        icon: 'description',
      },
      component: () =>
        import('pages/Ventures/FinancialStatements/Print/UGPAnalysis.vue'),
    },
    {
      path: '/trial-balance',
      name: 'finance-route-ventures-trial-balance-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'Trial Balance',
        NavCode: '800-004',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Print',
        linkLabel: 'Trial Balance',
        MenuCreatorTitle: 'Trial Balance',
        icon: 'description',
      },
      component: () =>
        import('pages/Ventures/FinancialStatements/Print/TrialBalance.vue'),
    },
    {
      path: '/statement-of-income',
      name: 'finance-route-ventures-income-statement-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'Statement of  Income',
        NavCode: '800-005',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Print',
        linkLabel: 'Statement of  Income',
        MenuCreatorTitle: 'Statement of  Income',
        icon: 'description',
      },
      component: () =>
        import('pages/Ventures/FinancialStatements/Print/StatementIncome.vue'),
    },
    // STATEMENT OF FINANCIAL POSITION
    {
      path: '/statement-of-financial-position',
      name: 'finance-route-ventures-statement-of-financial-position-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'Statement of Financial Position',
        NavCode: '800-006',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Print',
        linkLabel: 'Statement of Financial Position',
        MenuCreatorTitle: 'Statement of Financial Position',
        icon: 'menu_book',
      },
      component: () =>
        import(
          'pages/Ventures/FinancialStatements/Print/FinancialPositionStatement.vue'
        ),
    },
    {
      path: '/general-ledger-transaction',
      name: 'finance-route-ventures-general-ledger-transaction-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'General Ledger Transaction',
        NavCode: '800-007',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Print',
        linkLabel: 'General Ledger Transaction',
        MenuCreatorTitle: 'General Ledger Transaction',
        icon: 'menu_book',
      },
      component: () =>
        import(
          'pages/Ventures/FinancialStatements/GeneralLedger/GeneralLedgerTransaction.vue'
        ),
    },
    {
      path: '/annual-general-ledger',
      name: 'finance-route-ventures-annual-general-ledger-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'Annual General Ledger',
        NavCode: '800-009',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Print',
        linkLabel: 'Annual General Ledger',
        MenuCreatorTitle: 'Annual General Ledger',
        icon: 'menu_book',
      },
      component: () =>
        import(
          'pages/Ventures/FinancialStatements/GeneralLedger/AnnualGeneralLedger.vue'
        ),
    },
  ],
};
