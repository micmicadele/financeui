export const iaps_routes: { routes: object[] } = {
  routes: [
    ///IAPS Miscellaneous Report
    {
      path: '/iaps-miscellaneous-report',
      name: ' finance-route-iaps-miscellaneous-report-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: true,
        role: 'EG',
        title: 'IAPS Miscellaneous Report',
        NavCode: '400-01',
        show: true,
        groupName: 'IAPS Miscellaneous Report',
        parentMenu: 'IAPS Miscellaneous Report',
        linkLabel: 'IAPS Miscellaneous Report',
        MenuCreatorTitle: 'IAPS Miscellaneous Report',
        icon: 'discount',
      },
      component: () =>
        import(
          'src/pages/Gardens/ReportsMiscellaneous/IAPSReports/IAPSMiscellaneousReport.vue'
        ),
    },
  ],
};
