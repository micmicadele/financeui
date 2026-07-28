export const advances: { routes: any[] } = {
  routes: [
    {
      path: '/forwarded-balance',
      name: 'finance-route-forwarded-balance-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'Forwarded Balance',
        NavCode: '200-02-01',
        show: true,
        groupName: 'Accounts Receivable',
        parentMenu: 'Advances To Officers & Employees',
        linkLabel: 'Forwarded Balance',
        MenuCreatorTitle: 'Forwarded Balance',
        icon: 'sticky_note_2',
      },
      component: () =>
        import(
          'src/pages/Gardens/AccountsReceivable/ForwardedBalance/ForwardedBalance.vue'
        ),
    },
    {
      path: '/forwarded-balance-add',
      name: 'finance-route-forwarded-balance-add',
      meta: {
        requiresAuth: true,
        menu_creator_show: false,
        role: 'EG',
        title: 'Forwarded Balance (Add Balance)',
        NavCode: '200-02-01',
        show: false,
        groupName: 'Accounts Receivable',
        parentMenu: 'Advances To Officers & Employees',
        linkLabel: 'Outstanding Balance',
        MenuCreatorTitle: 'Outstanding Balance',
        icon: 'account_balance',
      },
      component: () =>
        import(
          'src/pages/Gardens/AccountsReceivable/ForwardedBalance/ForwardedBalanceAdd.vue'
        ),
    },

    // outstanding
    {
      path: '/outstanding-balance',
      name: 'finance-route-outstanding-balance-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'Outstanding Balance',
        NavCode: '200-02-02',
        show: true,
        groupName: 'Accounts Receivable',
        parentMenu: 'Advances To Officers & Employees',
        linkLabel: 'Outstanding Balance',
        MenuCreatorTitle: 'Outstanding Balance',
        icon: 'account_balance',
      },
      component: () =>
        import(
          'src/pages/Gardens/AccountsReceivable/OBR/OutstandingBalanceReport.vue'
        ),
    },

    {
      path: '/working-paper',
      name: 'finance-route-working-paper-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'Working Paper',
        NavCode: '200-02-03',
        show: true,
        groupName: 'Accounts Receivable',
        parentMenu: 'Advances To Officers & Employees',
        linkLabel: 'Working Paper',
        MenuCreatorTitle: 'Working Paper',
        icon: 'account_balance',
      },
      component: () =>
        import(
          'src/pages/Gardens/AccountsReceivable/WorkingPaper/WorkingPaper.vue'
        ),
    },
  ],
};
