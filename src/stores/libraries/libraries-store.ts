import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';

const storeName = 'library-store';

export const useLibraryStore = defineStore(storeName, () => {
  const fetchAll = async (type: string) => {
    const response = await api.get('utilities/libraries/all-employees');
    return response;
  };

  const findData = async (id: string | number, type: string) => {
    const response = await api.get(`utilities/libraries/find-${type}/${id}`);
    return response;
  };

  const getEmployeeById = async (empid: string | number) => {
    const response = await api.get(`utilities/libraries/employee/${empid}`);
    return response.data;
  };

  const fetchBranchAccess = async (
    empid: string | number,
    company: string | any
  ) => {
    const response = await api.get(`menu/branch-access/${empid}/${company}`);

    return response;
  };

  const fetchAdvancesLedgerList = async () => {
    const response = await api.get(
      '/accounts-receivable/advances-to-oe/advances-ledger-names'
    );

    const { data } = response;
    if (data.length > 0) {
      const result = data.map((ee: object) => ({
        ...ee,
      }));
      return result;
    }
    return [];
  };

  return {
    fetchAll,
    findData,
    fetchBranchAccess,
    fetchAdvancesLedgerList,
    getEmployeeById,
  };
});
