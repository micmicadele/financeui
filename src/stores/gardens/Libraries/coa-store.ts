import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
import { useNotify } from 'src/hooks/useNotify';

export const useCOAStore = defineStore('coa-store', () => {
  const { pageLoading, success, warning } = useNotify();

  const extractCOAList = async (formData: object) => {
    try {
      pageLoading(true, 'Please wait, fetching data....');

      const { data } = await api.post(
        'utilities/libraries/chart-of-accounts/all-coa',
        formData
      );

      pageLoading(false);
      if (data?.length > 0) {
        return data.map((coa: object, index: number) => ({
          no: index + 1,
          ...coa,
        }));
      }
    } catch (e) {
      pageLoading(false);
    }

    return [];
  };

  const addNewCOA = async (formData: object) => {
    return await api.post(
      'utilities/libraries/chart-of-accounts/save-coa',
      formData
    );
  };

  const printCOAList = async (formData: object) => {
    return await api.post(
      'utilities/libraries/chart-of-accounts/print-coa-list',
      formData,
      {
        responseType: 'blob',
      }
    );
  };

  return { extractCOAList, addNewCOA, printCOAList };
});
