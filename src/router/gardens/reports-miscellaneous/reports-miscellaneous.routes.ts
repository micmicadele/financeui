export const iaps_routes: { routes: object[] } = {
  routes: [
    ///IAPS Miscellaneous Report
    {
      path: '/iaps-report',
      name: ' finance-route-iaps-report-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'IAPS Report',
        NavCode: '400-01',
        show: true,
        groupName: 'IAPS Report',
        parentMenu: 'IAPS Report',
        linkLabel: 'IAPS Report',
        MenuCreatorTitle: 'IAPS Report',
        icon: 'discount',
      },
      component: () =>
        import(
          'src/pages/Gardens/ReportsMiscellaneous/IAPSReports/IAPSReport.vue'
        ),
    },
    {
      path: '/iaps-miscellaneous-report',
      name: ' finance-route-iaps-miscellaneous-report-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'IAPS Miscellaneous Report',
        NavCode: '400-02',
        show: true,
        groupName: 'IAPS Miscellaneous Report',
        parentMenu: 'IAPS Miscellaneous Report',
        linkLabel: 'IAPS Miscellaneous Report',
        MenuCreatorTitle: 'IAPS Miscellaneous Report',
        icon: 'discount',
      },
      component: () =>
        import(
          'src/pages/Gardens/ReportsMiscellaneous/IAPSMiscReports/IAPSMiscellaneousReport.vue'
        ),
    },
  ],
};
