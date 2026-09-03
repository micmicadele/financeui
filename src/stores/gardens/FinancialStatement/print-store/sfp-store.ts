import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
import { FinancialPositionForm } from 'src/pages/Gardens/FinancialStatements/Print/constants/interface';

const storeName = 'sfp-store';

export const useSFPStore = defineStore(storeName, () => {
  const extractStatementOfFinancialPosition = async (
    brcode: string,
    cutoffdate: string
  ) => {
    try {
      const response = await api.get(
        `/fs/financial_position/extract/${brcode}/${cutoffdate}`
      );

      return response.data;
    } catch (e) {
      console.error(e);
      return { message: 'Failed to load financial position data.', list: [] };
    }
  };

  const printAssetFinancialPosition = async (
    brcode: string,
    cutoffdate: string
  ) => {
    const response = await api.post(
      `/fs/financial_position/asset/${brcode}/${cutoffdate}`,
      {},
      {
        responseType: 'blob',
      }
    );

    return response;
  };

  const modifyRecord = async (formdata: FinancialPositionForm) => {
    try {
      const response = await api.post(
        '/fs/financial_position/modify/',
        formdata
      );
      return response.data;
    } catch (e) {
      console.error(e);
      return [];
    }
  };

  const printLialibitiesFinancialPosition = async (url: string) => {
    const response = await api.post(
      url,
      {},
      {
        responseType: 'blob',
      }
    );

    return response;
  };

  const printBalSheetScheduled = async (url: string) => {
    const response = await api.post(
      url,
      {},
      {
        responseType: 'blob',
      }
    );

    return response;
  };

  return {
    extractStatementOfFinancialPosition,
    printAssetFinancialPosition,
    printLialibitiesFinancialPosition,
    printBalSheetScheduled,
    modifyRecord,
  };
});
