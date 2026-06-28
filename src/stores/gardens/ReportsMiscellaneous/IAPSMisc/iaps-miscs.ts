import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
const storeName = 'iaps-misc-store';

const useIapsMiscStore = defineStore(storeName, () => {
  const getReport = async (formData: { [key: string]: any }) => {
    const response = await api.post(
      `reports-miscellaneous/iaps-reports/extract/${formData.rpType}`,
      formData
    );

    return response.data;
  };

  const getReportDataCsv = async (formData: { [key: string]: any }) => {
    const response = await api.post(
      `reports-miscellaneous/iaps-reports/csv/${formData.rpType}`,
      formData
    );

    return response.data;
  };

  const printReport = async (formData: { [key: string]: any }) => {
    const response = await api.post(
      `reports-miscellaneous/iaps-reports/print/${formData.rpType}`,
      formData,
      {
        responseType: 'blob',
        headers: {
          Accept: 'application/pdf',
        },
      }
    );

    return response;
  };

  const saveIntTax = async (formData: { [key: string]: any }) => {
    const response = await api.post(
      `reports-miscellaneous/iaps-reports/save/${formData.type}`,
      formData
    );
    return response;
  };

  const getTinInfo = async (formData: { [key: string]: any }) => {
    const response = await api.post(
      'reports-miscellaneous/iaps-reports/getinfo/prooflist',
      formData
    );
    return response.data;
  };

  return {
    getTinInfo,
    getReport,
    getReportDataCsv,
    saveIntTax,
    printReport,
  };
});
export default useIapsMiscStore;
