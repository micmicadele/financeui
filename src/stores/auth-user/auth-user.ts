import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
import { SessionStorage } from 'quasar';
import { ICurrentUser, UserSession } from 'src/hooks/models';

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

  const setCompany = (Company: string | null) => {
    SessionStorage.set('company', Company);
  };

  const getUserMenu = async (EmpId: number | string) => {
    const system = 'finance';
    const response = await api.get(`user/menu/${EmpId}/${system}`);

    return response.data;
  };

  const getSessionStorage = (): UserSession | null => {
    // Retrieve the value from session storage
    const storedData = SessionStorage.getItem(storeName);
    if (storedData) {
      return storedData as ICurrentUser;
    }

    return {
      user: {
        EmpId: '',
        brcode: '',
        Department: '',
      },
    } as ICurrentUser;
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

  const getUAC = async (
    empid: string | number | null | undefined,
    options: {
      program?: string | null | undefined;
      company?: string | null | undefined;
    } = {}
  ) => {
    const program = options.program ?? 'finance';
    const company =
      options.company ?? SessionStorage.getItem('company') ?? 'EGMPC';

    const response = await api.post('/menu/user', {
      empid: empid,
      program,
      company,
    });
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
    const response = await api.post('/menu/user/save', formData);
    return response;
  };

  const getBranchAccess = async (
    empid: string | number | null | undefined,
    company: string | null | undefined
  ) => {
    const response = await api.get(`/menu/branch-access/${empid}/${company}`);
    const { data } = response;
    if (data.length > 0) {
      const result = data.map((br: object) => ({
        ...br,
      }));
      return result;
    }
    return [];
  };

  const getGrantedBy = async (
    empid: string | number | null | undefined,
    program: string,
    company: string | null | undefined
  ): Promise<{
    granted_by: string | number | null;
    granted_by_name: string | null;
    granted_at: string | null;
  }> => {
    const response = await api.get(
      `menu/user/granted-by/${empid}/${program}/${company}`
    );
    return response.data;
  };

  const getBranchesForCompany = async (company: string | null | undefined) => {
    const response = await api.get(`/utilities/libraries/branches/${company}`);
    const { data } = response;
    if (data.length > 0) {
      const result = data.map((br: object) => ({
        ...br,
      }));
      return result;
    }
    return [];
  };

  return {
    getUser,
    getUserMenu,
    getSessionStorage,
    isAuthenticated,
    getBranch,
    getUAC,
    saveMenu,
    setCompany,
    getBranchAccess,
    getBranchesForCompany,
    getGrantedBy,
  };
});

export default useAuthStore;
