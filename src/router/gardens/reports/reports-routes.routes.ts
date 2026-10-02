export const report_routes: { routes: object[] } = {
  routes: [
    // Applied Commission
    {
      path: '/applied-commission',
      name: 'finance-route-reports-applied-commission-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'Applied Commission',
        NavCode: '600-01',
        show: true,
        groupName: 'Reports',
        parentMenu: 'Reports',
        linkLabel: 'Applied Commission',
        MenuCreatorTitle: 'Applied Commission',
        icon: 'folder',
      },
      component: () =>
        import(
          'src/pages/Gardens/Reports/AppliedCommission/AppliedCommPage.vue'
        ),
    },
  ],
};
