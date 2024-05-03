import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
import { SessionStorage } from 'quasar';

const storeName = 'auth-user-finance';

const useAuthStore = defineStore(storeName, () => {
  const getUser = async (EmpId: number | string) => {
    const response = await api.get(`user/${EmpId}`);

    SessionStorage.remove(storeName); //to clear the previous value of session storage
    if (response.status === 200) {
      SessionStorage.set(storeName, response.data);
      return response;
    }
    return response;
  };

  const getUserMenu = async (EmpId: number | string) => {
    const system = 'finance';
    const response = await api.get(`user/menu/${EmpId}/${system}`);
    // console.log(response.data);
    return response.data;
  };

  const getSessionStorage = () => {
    // Retrieve the value from session storage
    if (SessionStorage.getItem(storeName)) {
      const response = SessionStorage.getItem(storeName);
      return response;
    }
  };

  const isAuthenticated = () => {
    return SessionStorage.getItem(storeName) ? true : false;
  };

  const getBranch = async (brcode: number | string, empid: number | string) => {
    const response = await api.get(`crm/branch/${brcode}/${empid}`);

    if (response.status === 200) {
      return response.data;
    }
    return [];
  };

  return {
    getUser,
    getUserMenu,
    getSessionStorage,
    isAuthenticated,
    getBranch,
  };
});

export default useAuthStore;
