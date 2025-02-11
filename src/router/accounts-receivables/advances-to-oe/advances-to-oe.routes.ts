export const accounts_receivable: { routes: any[] } = {
  routes: [
    {
      path: '/forwarded-balance',
      name: 'finance-route-forwarded-balance-page',
      meta: {
        // requiresAuth: true,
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
        // requiresAuth: true,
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
        // requiresAuth: true,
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
