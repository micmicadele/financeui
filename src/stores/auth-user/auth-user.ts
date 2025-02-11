import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
import { SessionStorage } from 'quasar';
import { UserSession } from 'src/hooks/models';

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

  const getSessionStorage = (): UserSession | null => {
    // Retrieve the value from session storage
    if (SessionStorage.getItem(storeName)) {
      return SessionStorage.getItem(storeName);
    }
    return null;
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

  const getUAC = async (empid: string | number | any) => {
    const response = await api.get(`/menu/user/${empid}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((uac: object) => ({
        ...uac,
      }));

      return result;
    }
    return [];
  };

  const saveMenu = async (formData: object) => {
    const response = await api.post('/api/menu/user/save', formData);
    return response;
  };
  return {
    getUser,
    getUserMenu,
    getSessionStorage,
    isAuthenticated,
    getBranch,
    getUAC,
    saveMenu,
  };
});

export default useAuthStore;
