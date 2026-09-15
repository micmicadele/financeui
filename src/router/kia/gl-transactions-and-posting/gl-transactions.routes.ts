export const kia_gl_transactions_routes: { routes: object[] } = {
  routes: [
    // STATEMENT OF INCOME
    {
      path: '/statement-of-income',
      name: 'finance-route-kia-statement-of-income-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'Statement of Income',
        NavCode: '500-101',
        show: true,
        groupName: 'General Ledger Transactions and Posting',
        parentMenu: 'Statement of Income',
        linkLabel: 'Statement of Income',
        MenuCreatorTitle: 'Statement of Income',
        icon: 'menu_book',
      },
      component: () =>
        import(
          'pages/Kia/FinancialStatements/GeneralLedger/GeneralLedgerTransaction.vue'
        ),
    },
    // STATEMENT OF FINANCIAL POSITION
    {
      path: '/statement-of-financial-position',
      name: 'finance-route-kia-statement-of-financial-position-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'Statement of Financial Position',
        NavCode: '500-102',
        show: true,
        groupName: 'General Ledger Transactions and Posting',
        parentMenu: 'Statement of Financial Position',
        linkLabel: 'Statement of Financial Position',
        MenuCreatorTitle: 'Statement of Financial Position',
        icon: 'menu_book',
      },
      component: () =>
        import(
          'pages/Kia/FinancialStatements/GeneralLedger/GeneralLedgerTransaction.vue'
        ),
    },
    // GENERAL LEDGER TRANSACTIONS
    {
      path: '/gl-transactions',
      name: 'finance-route-kia-gl-transaction-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'General Ledger Transaction',
        NavCode: '500-103',
        show: true,
        groupName: 'General Ledger Transactions and Posting',
        parentMenu: 'General Ledger Transaction',
        linkLabel: 'General Ledger Transaction',
        MenuCreatorTitle: 'General Ledger Transaction',
        icon: 'menu_book',
      },
      component: () =>
        import(
          'pages/Kia/FinancialStatements/GeneralLedger/GeneralLedgerTransaction.vue'
        ),
    },
    // ANNUAL GENERAL LEDGER
    {
      path: '/gl-annual',
      name: 'finance-route-kia-gl-annual-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'Annual General Ledger',
        NavCode: '500-104',
        show: true,
        groupName: 'General Ledger Transactions and Posting',
        parentMenu: 'Annual General Ledger',
        linkLabel: 'Annual General Ledger',
        MenuCreatorTitle: 'Annual General Ledger',
        icon: 'menu_book',
      },
      component: () =>
        import(
          'pages/Kia/FinancialStatements/GeneralLedger/AnnualGeneralLedger.vue'
        ),
    },
    // STATEMENT OF CASH FLOW
    {
      path: '/statement-of-cash-flow',
      name: 'finance-route-kia-statement-of-cash-flow-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'PLMI',
        title: 'Statement of Cash Flow',
        NavCode: '500-105',
        show: true,
        groupName: 'General Ledger Transactions and Posting',
        parentMenu: 'Statement of Cash Flow',
        linkLabel: 'Statement of Cash Flow',
        MenuCreatorTitle: 'Statement of Cash Flow',
        icon: 'menu_book',
      },
      component: () =>
        import(
          'pages/Kia/FinancialStatements/GeneralLedger/GeneralLedgerTransaction.vue'
        ),
    },
  ],
};
