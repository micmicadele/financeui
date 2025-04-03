import { useRouter } from 'vue-router';

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({
      name: 'finance-route-dashboard-page',
    });
  };

  return { dashboard_page };
};
