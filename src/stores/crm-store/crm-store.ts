import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';

const storeName = 'crm-store';

const useCRMStore = defineStore(storeName, () => {
  const getBranch = async (brcode: number | string, empid: number | string) => {
    const response = await api.get(`crm/branch/${brcode}/${empid}`);

    if (response.status === 200) {
      return response.data;
    }
    return [];
  };

  const cancelContract = async (fromData: object) => {
    const response = await api.post('crm/cancel', fromData);
    return response;
  };
  const unpostContract = async (fromData: object) => {
    const response = await api.post('crm/unpost', fromData);
    return response;
  };
  const postContract = async (fromData: object) => {
    const response = await api.post('crm/post', fromData);
    return response;
  };
  const recallContract = async (fromData: object) => {
    const response = await api.post('crm/recall', fromData);
    return response;
  };

  const extractCRM = async (fromData: object) => {
    const response = await api.post('crm/extract', fromData);
    return response;
  };

  return {
    getBranch,
    cancelContract,
    unpostContract,
    postContract,
    recallContract,
    extractCRM,
  };
});
export default useCRMStore;
