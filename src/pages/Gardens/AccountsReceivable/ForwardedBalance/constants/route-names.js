import { useRouter } from 'vue-router';

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: 'finance-route-forwarded-balance-page' });
  };

  const add_page = () => {
    return router.push({ name: 'finance-route-forwarded-balance-add' });
  };

  return {
    dashboard_page,
    add_page,
  };
};
