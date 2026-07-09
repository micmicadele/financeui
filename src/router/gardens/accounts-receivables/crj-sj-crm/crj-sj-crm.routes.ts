export const crjsjcrm: { routes: any[] } = {
  routes: [
    {
      path: '/sj',
      name: 'finance-route-sj-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'Sales Journal',
        NavCode: '200-01-01',
        show: true,
        groupName: 'Accounts Receivable',
        parentMenu: 'SJ | CRJ | CRM',
        linkLabel: 'Sales Journal',
        MenuCreatorTitle: 'Sales Journal',
        icon: 'sticky_note_2',
      },
      component: () =>
        import(
          'pages/Gardens/AccountsReceivable/CRJ-SJ-CRM/SJ/SalesJournal.vue'
        ),
    },
    {
      path: '/crj',
      name: 'finance-route-crj-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'Cash Receipts Journal',
        NavCode: '200-01-02',
        show: true,
        groupName: 'Accounts Receivable',
        parentMenu: 'SJ | CRJ | CRM',
        linkLabel: 'Cash Receipts Journal',
        MenuCreatorTitle: 'Cash Receipts Journal',
        icon: 'sticky_note_2',
      },
      component: () =>
        import(
          'pages/Gardens/AccountsReceivable/CRJ-SJ-CRM/CRJ/CashReceiptsJournal.vue'
        ),
    },

    {
      path: '/crm',
      name: 'finance-route-crm-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'Contract Receivable Monitoring',
        NavCode: '200-01-03',
        show: true,
        groupName: 'Accounts Receivable',
        parentMenu: 'SJ | CRJ | CRM',
        linkLabel: 'Contract Receivable Monitoring',
        MenuCreatorTitle: 'Contract Receivable Monitoring',
        icon: 'sticky_note_2',
      },
      component: () =>
        import(
          'pages/Gardens/AccountsReceivable/CRJ-SJ-CRM/CRM/ContractReceiveableMonitoring.vue'
        ),
    },
  ],
};
