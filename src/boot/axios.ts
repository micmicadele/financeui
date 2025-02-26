import { boot } from 'quasar/wrappers';
import axios, { AxiosInstance } from 'axios';

declare module '@vue/runtime-core' {
  interface ComponentCustomProperties {
    $axios: AxiosInstance;
    $api: AxiosInstance;
  }
}

const prod_mode = false;

const prod_host = 'http://172.28.1.16:8181/finance-rest-api/api';
const dev_host = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: `${prod_mode ? prod_host : dev_host}`,
});

const APIUrl = prod_mode ? prod_host : dev_host;

export default boot(({ app }) => {
  // for use inside Vue files (Options API) through this.$axios and this.$api

  app.config.globalProperties.$axios = axios;
  // ^ ^ ^ this will allow you to use this.$axios (for Vue Options API form)
  //       so you won't necessarily have to import axios in each vue file

  app.config.globalProperties.$api = api;
  // ^ ^ ^ this will allow you to use this.$api (for Vue Options API form)
  //       so you can easily perform requests against your app's API
});

export { api, APIUrl };
