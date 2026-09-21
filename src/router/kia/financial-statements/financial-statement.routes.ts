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
        NavCode: '500-001',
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
    // BUDGET
    {
      path: '/budget',
      name: 'finance-route-kia-budget-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'Budget',
        NavCode: '500-002',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Entry Forms',
        linkLabel: 'Budget',
        MenuCreatorTitle: 'Budget',
        icon: 'account_balance_wallet',
      },
      component: () =>
        import('pages/Kia/FinancialStatements/Budget/BudgetPage.vue'),
    },
    // UGP ANALYSIS
    {
      path: '/ugp-analysis',
      name: 'finance-route-kia-ugp-analysis-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'UGP Analysis',
        NavCode: '500-003',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Print',
        linkLabel: 'UGP Analysis',
        MenuCreatorTitle: 'UGP Analysis',
        icon: 'description',
      },
      component: () =>
        import('pages/Kia/FinancialStatements/Print/UGPAnalysis.vue'),
    },
    // TRIAL BALANCE
    {
      path: '/trial-balance',
      name: 'finance-route-kia-trial-balance-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'Trial Balance',
        NavCode: '500-004',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Print',
        linkLabel: 'Trial Balance',
        MenuCreatorTitle: 'Trial Balance',
        icon: 'account_balance_wallet',
      },
      component: () =>
        import('pages/Kia/FinancialStatements/Print/TrialBalance.vue'),
    },
    // STATEMENT OF INCOME
    {
      path: '/statement-of-income',
      name: 'finance-route-kia-statement-of-income-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'Statement of Income',
        NavCode: '500-005',
        show: true,
        groupName: 'Financial Statement',
        parentMenu: 'Print',
        linkLabel: 'Statement of Income',
        MenuCreatorTitle: 'Statement of Income',
        icon: 'account_balance_wallet',
      },
      component: () =>
        import('pages/Kia/FinancialStatements/Print/StatementOfIncome.vue'),
    },
  ],
};
