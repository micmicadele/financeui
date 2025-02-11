export const accounts_receivable: { routes: object[] } = {
  routes: [
    {
      path: '/crj',
      name: 'finance-route-crj-page',
      meta: {
        requiresAuth: true,
        role: 'all',
        title: 'Cash Receipts Journal',
        show: true,
        groupName: 'Accounts Receivable',
        parentMenu: 'Cash Receipts Journal',
        linkLabel: 'Cash Receipts Journal',
        MenuCreatorTitle: 'Cash Receipts Journal',
        NavCode: '100-06',
        icon: 'sticky_note_2',
      },
      component: () => import('pages/CRJ/CashReceiptJournal.vue'),
    },

    {
      path: '/sj',
      name: 'finance-route-sj-page',
      meta: {
        requiresAuth: true,
        role: 'all',
        title: 'Sales Journal',
        NavCode: '100-07',
        show: true,
        groupName: 'Branch Receivable',
        linkLabel: 'Sales Journal',
        icon: 'sticky_note_2',
      },
      component: () => import('pages/SJ/SalesJournal.vue'),
    },

    {
      path: '/crm',
      name: 'finance-route-crm-page',
      meta: {
        requiresAuth: true,
        role: 'all',
        title: 'Contract Receivable Monitoring',
        NavCode: '100-08',
        show: true,
        groupName: 'Branch Receivable',
        linkLabel: 'Contract Receivable Monitoring',
        icon: 'sticky_note_2',
      },
      component: () => import('pages/CRM/ContractReceiveableMonitoring.vue'),
    },
    {
      path: '/forwarded-balance',
      name: 'finance-route-forwarded-balance-page',
      meta: {
        requiresAuth: true,
        role: 'all',
        title: 'Forwarded Balance',
        NavCode: '100-03',
        show: true,
        groupName: 'Advances To OE',
        linkLabel: 'Forwarded Balance',
        icon: 'account_balance',
      },
      component: () =>
        import(
          'pages/AccountsReceivable/ForwardedBalance/ForwardedBalance.vue'
        ),
    },

    {
      path: '/outstanding-balance',
      name: 'finance-route-outstanding-balance-page',
      meta: {
        requiresAuth: true,
        role: 'all',
        title: 'Outstanding Balance',
        NavCode: '100-04',
        show: true,
        groupName: 'Advances To OE',
        linkLabel: 'Outstanding Balance',
        icon: 'account_balance',
      },
      component: () =>
        import('pages/AccountsReceivable/OBR/OutstandingBalanceReport.vue'),
    },

    {
      path: '/working-paper',
      name: 'finance-route-working-paper-page',
      meta: {
        requiresAuth: true,
        role: 'all',
        title: 'Working Paper',
        NavCode: '100-05',
        show: true,
        groupName: 'Advances To OE',
        linkLabel: 'Working Paper',
        icon: 'account_balance',
      },
      component: () =>
        import('pages/AccountsReceivable/WorkingPaper/WorkingPaper.vue'),
    },
  ],
};
