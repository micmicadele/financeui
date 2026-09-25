export const ventures_settings_routes: { routes: object[] } = {
  routes: [
    // MENU CREATOR
    {
      path: '/menu-creator',
      name: 'finance-route-ventures-menu-creator-page',
      meta: {
        requiresAuth: true,
        menu_creator_show: false,
        role: 'PLMI',
        title: 'Menu Creator',
        NavCode: '800-201',
        show: true,
        groupName: 'Settings',
        parentMenu: 'Menu Creator',
        linkLabel: 'Menu Creator',
        MenuCreatorTitle: 'Menu Creator',
        icon: 'settings',
      },
      component: () =>
        import('pages/Ventures/Settings/MenuCreator/VenturesMenuCreator.vue'),
    },
  ],
};
