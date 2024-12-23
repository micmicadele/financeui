// /financial_position/extract/

import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
import { FinancialPositionForm } from 'src/pages/Print/constants/interface';

const storeName = 'sfp-store';

export const useSFPStore = defineStore(storeName, () => {
  const extractStatementOfIncome = async (
    brcode: string,
    cutoffdate: string
  ) => {
    try {
      const response = await api.get(
        `/fs/financial_position/extract/${brcode}/${cutoffdate}`
      );
      return response.data;
    } catch (e) {
      console.log(e);
      return [];
    }
  };

  const modifyRecord = async (formdata: FinancialPositionForm) => {
    try {
      const response = await api.post(
        '/fs/financial_position/modify/',
        formdata
      );
      return response.data;
    } catch (e) {
      console.log(e);
      return [];
    }
  };

  return { extractStatementOfIncome, modifyRecord };
});
