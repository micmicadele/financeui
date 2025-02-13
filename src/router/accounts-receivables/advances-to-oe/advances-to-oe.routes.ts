export const advances: { routes: any[] } = {
  routes: [
    {
      path: '/forwarded-balance',
      name: 'finance-route-forwarded-balance-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'all',
        title: 'Forwarded Balance',
        NavCode: '200-02-01',
        show: true,
        groupName: 'Accounts Receivable',
        parentMenu: 'Advances To OE',
        linkLabel: 'Forwarded Balance',
        MenuCreatorTitle: 'Forwarded Balance',
        icon: 'sticky_note_2',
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
        menu_creator_show: true,
        role: 'all',
        title: 'Outstanding Balance',
        NavCode: '200-02-02',
        show: true,
        groupName: 'Accounts Receivable',
        parentMenu: 'Advances To OE',
        linkLabel: 'Outstanding Balance',
        MenuCreatorTitle: 'Outstanding Balance',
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
        menu_creator_show: true,
        role: 'all',
        title: 'Working Paper',
        NavCode: '200-02-03',
        show: true,
        groupName: 'Accounts Receivable',
        parentMenu: 'Advances To OE',
        linkLabel: 'Working Paper',
        MenuCreatorTitle: 'Working Paper',
        icon: 'account_balance',
      },
      component: () =>
        import('pages/AccountsReceivable/WorkingPaper/WorkingPaper.vue'),
    },
  ],
};
