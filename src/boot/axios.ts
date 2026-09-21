import { boot } from 'quasar/wrappers';
import axios, { AxiosInstance } from 'axios';
import { SessionStorage } from 'quasar';

declare module '@vue/runtime-core' {
  interface ComponentCustomProperties {
    $axios: AxiosInstance;
    $api: AxiosInstance;
  }
}

const prod_mode = false;

const gardens_host = 'http://172.28.1.16:8181/finance-rest-api/api';
const paw_host = '';
const chapels_host = '';
const crematory_host = '';
const ventures_host = '';

const dev_host = 'http://127.0.0.1:8000/api';

//gardens
const api = axios.create({
  baseURL: `${prod_mode ? gardens_host : dev_host}`,
});

const APIUrl = prod_mode ? gardens_host : dev_host;

// KIA (Prime Legacy Motors) — its own Laravel API, separate from Gardens'
const kia_prod_host = 'http://172.28.1.34:8005/api';
const kia_dev_host = 'http://127.0.0.1:8001/api';

const kiaApi = axios.create({
  baseURL: `${prod_mode ? kia_prod_host : kia_dev_host}`,
});

// Attach the logged-in user's employee id to every kia-api request so the
// backend can identify who made the call without requiring a separate login.
kiaApi.interceptors.request.use((config) => {
  const session = SessionStorage.getItem<{ user: { EmpId?: string | number } }>('auth-user-finance');
  const empId = session?.user?.EmpId;
  if (empId !== undefined && empId !== null && empId !== '') {
    config.headers.empid = String(empId);
  }
  return config;
});

const KiaAPIUrl = prod_mode ? kia_prod_host : kia_dev_host;

const ventures_prod_host = 'https://172.28.1.34:8019/api';
const ventures_dev_host = 'http://127.0.0.1:8001/api';

const venturesApi = axios.create({
  baseURL: prod_mode ? ventures_prod_host : ventures_dev_host,
});
const VenturesApiURl = prod_mode ? ventures_prod_host : ventures_dev_host;
export default boot(({ app }) => {
  // for use inside Vue files (Options API) through this.$axios and this.$api

  app.config.globalProperties.$axios = axios;
  // ^ ^ ^ this will allow you to use this.$axios (for Vue Options API form)
  //       so you won't necessarily have to import axios in each vue file

  app.config.globalProperties.$api = api;
  // ^ ^ ^ this will allow you to use this.$api (for Vue Options API form)
  //       so you can easily perform requests against your app's API
});

export { api, APIUrl, kiaApi, KiaAPIUrl, venturesApi, VenturesApiURl };
