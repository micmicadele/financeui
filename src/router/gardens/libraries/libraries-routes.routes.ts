export const library_routes: { routes: object[] } = {
  routes: [
    // Chart of accounts
    {
      path: '/chart-of-accounts',
      name: 'finance-route-libraries-coa-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'Chart of Accounts',
        NavCode: '500-01',
        show: true,
        groupName: 'Libraries',
        parentMenu: 'Chart of Accounts',
        linkLabel: 'Chart of Accounts',
        MenuCreatorTitle: 'Chart of Accounts',
        icon: 'library_books',
      },
      component: () =>
        import('src/pages/Gardens/Libraries/ChartOfAccounts/COAPage.vue'),
    },

    {
      path: '/chart-of-accounts-add',
      name: 'finance-route-libraries-coa-add-page',
      meta: {
        requiresAuth: true,
        show: false,
        NavCode: '500-01',
        menu_creator_show: false,
        title: 'Chart of Accounts Entry',
      },
      component: () =>
        import('src/pages/Gardens/Libraries/ChartOfAccounts/COAAdd.vue'),
    },

    // GPR Dev Cost
    {
      path: '/gpr-dev-cost',
      name: 'finance-route-libraries-gpr-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'GPR | Dev Cost',
        NavCode: '500-02',
        show: true,
        groupName: 'Libraries',
        parentMenu: 'GPR | Dev Cost',
        linkLabel: 'GPR | Dev Cost',
        MenuCreatorTitle: 'GPR | Dev Cost',
        icon: 'library_books',
      },
      component: () =>
        import('src/pages/Gardens/Libraries/GPRDevCost/GPRPage.vue'),
    },
    {
      path: '/gpr-dev-cost-add',
      name: 'finance-route-libraries-gpr-add-page',
      meta: {
        requiresAuth: true,
        show: false,
        NavCode: '500-02',
        menu_creator_show: false,
        title: 'GPR | Dev Cost Entry',
      },
      component: () =>
        import('src/pages/Gardens/Libraries/GPRDevCost/GPRPage.vue'),
    },
  ],
};
