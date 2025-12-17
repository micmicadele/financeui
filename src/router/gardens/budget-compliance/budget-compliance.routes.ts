export const bac_routes: { routes: object[] } = {
  routes: [
    {
      path: '/reconciliation-listing',
      name: 'finance-route-reconciliation-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EGMPC',
        title: 'Reconciliation Listing',
        NavCode: '500-01',
        show: true,
        groupName: 'Budget and Compliance',
        parentMenu: 'Reconciliation Listing',
        linkLabel: 'Reconciliation Listing',
        MenuCreatorTitle: 'Reconciliation Listing',
        icon: 'account_balance_wallet',
      },
      component: () =>
        import(
          'src/pages/Gardens/BudgetAndCompliance/ReconciliationListing/ReconciliationListing.vue'
        ),
    },
    ///Schedule of Sales and Discount of SC
    {
      path: '/schedule-sales-discount-sc',
      name: ' finance-route-schedule-sales-dsc-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EGMPC',
        title: 'Schedule of Sales and Discount of SC',
        NavCode: '500-02',
        show: true,
        groupName: 'Budget and Compliance',
        parentMenu: 'Schedule of Sales and Discount of SC',
        linkLabel: 'Schedule of Sales and Discount of SC',
        MenuCreatorTitle: 'Schedule of Sales and Discount of SC',
        icon: 'account_balance_wallet',
      },
      component: () =>
        import(
          'src/pages/Gardens/BudgetAndCompliance/ScheduleOfSalesDiscount/ScheduleOfSalesDiscount.vue'
        ),
    },
  ],
};
