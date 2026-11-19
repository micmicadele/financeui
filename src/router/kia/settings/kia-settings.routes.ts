export const kia_settings_routes: { routes: object[] } = {
  routes: [
    // MENU CREATOR
    {
      path: '/menu-creator',
      name: 'finance-route-kia-menu-creator-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: false,
        role: 'PLMI',
        title: 'Menu Creator',
        NavCode: '500-201',
        show: true,
        groupName: 'Settings',
        parentMenu: 'Menu Creator',
        linkLabel: 'Menu Creator',
        MenuCreatorTitle: 'Menu Creator',
        icon: 'settings',
      },
      component: () =>
        import('pages/Kia/Settings/MenuCreator/KiaMenuCreatorPage.vue'),
    },
  ],
};
