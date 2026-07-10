import { useRouter } from 'vue-router';

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: 'finance-route-libraries-coa-page' });
  };

  const new_page = () => {
    return router.push({
      name: 'finance-route-libraries-coa-add-page',
    });
  };

  return { dashboard_page, new_page };
};
