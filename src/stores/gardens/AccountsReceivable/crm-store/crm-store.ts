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

  //print routes
  const printCRMLot = async (
    brcode: string | number,
    date_from: string,
    date_to: string
  ) => {
    // const response = await api.get(`crm/lot/${brcode}/${date_from}/${date_to}`);
    // const response = await api.get(
    //   `crm/head-office/crm-print-5/${brcode}/${date_from}/${date_to}`
    // );
    const response = await api.get(
      `crm/branch/crm-print-1/${brcode}/${date_from}/${date_to}`
    );
    return response;
  };

  const printCRMSummary = async (
    brcode: string | number,
    date_from: string,
    date_to: string,
    empid: string | number
  ) => {
    const response = await api.get(
      `crm/branch/crm-print-3/${brcode}/${date_from}/${date_to}/${empid}`
    );
    return response;
  };

  const printEPI = async (
    brcode: string | number,
    date_from: string,
    date_to: string,
    empid: string | number
  ) => {
    const response = await api.get(
      `crm/branch/crm-epi/${brcode}/${date_from}/${date_to}/${empid}`
    );
    return response;
  };

  const printCRMExp = async (
    brcode: string | number,
    date_from: string,
    date_to: string
  ) => {
    const response = await api.get(
      `crm/branch/crm-expn/${brcode}/${date_from}/${date_to}`
    );
    return response;
  };

  const printCRMPlan = async (
    brcode: string | number,
    date_from: string,
    date_to: string
  ) => {
    const response = await api.get(
      `crm/branch/crm-print-2/${brcode}/${date_from}/${date_to}`
    );
    return response;
  };

  const printCRMChecker = async (
    brcode: string | number,
    date_from: string,
    date_to: string
  ) => {
    const response = await api.get(
      `crm/branch/crm-print-4/${brcode}/${date_from}/${date_to}`
    );
    return response;
  };

  return {
    getBranch,
    cancelContract,
    unpostContract,
    postContract,
    recallContract,
    extractCRM,
    printCRMLot,
    printCRMSummary,
    printCRMExp,
    printCRMChecker,
    printEPI,
    printCRMPlan,
  };
});
export default useCRMStore;
